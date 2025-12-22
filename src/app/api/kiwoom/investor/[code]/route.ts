import { NextResponse } from "next/server";
import { kiwoomFetch } from "@/lib/kiwoom/fetch/kiwoom-fetch";
import { TR } from "@/lib/kiwoom/fetch/endpoint-map";

// Node.js runtime 강제 (Edge runtime 사용 금지 - 키움 API는 서버에서만)
export const runtime = "nodejs";
import type {
  KiwoomInvestorByStockResponseDTO,
  KiwoomInvestorByStockItemDTO,
} from "@/types";

type RouteContext = {
  params: Promise<{ code: string }>;
};

/**
 * 날짜 문자열 생성 (YYYYMMDD 형식)
 */
function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

/**
 * 오늘 날짜 기준 YYYYMMDD 형식 반환
 */
function getToday(): string {
  return formatDate(new Date());
}

/**
 * 문자열을 숫자로 변환 (NaN이면 0)
 * 부호가 포함된 문자열(+, -)도 처리
 */
function toNumber(value?: string | number): number {
  if (typeof value === "number") return value;
  if (!value) return 0;
  // 부호 유지하며 숫자만 추출
  const sanitized = String(value).replace(/[^\d.+-]/g, "");
  const parsed = Number(sanitized);
  return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * DTO를 도메인 모델로 변환
 * ka10059 응답 필드명 기준
 */
function mapToInvestorData(item: KiwoomInvestorByStockItemDTO) {
  return {
    date: item.dt ?? "",
    currentPrice: toNumber(item.cur_prc),
    change: toNumber(item.pred_pre),
    changeRate: toNumber(item.flu_rt) / 100, // 우측 2자리 소수점
    volume: toNumber(item.acc_trde_qty),
    // 투자자별 순매수 (금액 또는 수량)
    individualNet: toNumber(item.ind_invsr),
    foreignNet: toNumber(item.frgnr_invsr),
    institutionNet: toNumber(item.orgn),
    // 기관 세부
    financialInvestment: toNumber(item.fnnc_invt),
    insurance: toNumber(item.insrnc),
    trust: toNumber(item.invtrt),
    etcFinancial: toNumber(item.etc_fnnc),
    bank: toNumber(item.bank),
    pension: toNumber(item.penfnd_etc),
    privateFund: toNumber(item.samo_fund),
    nation: toNumber(item.natn),
    etcCorp: toNumber(item.etc_corp),
  };
}

/**
 * GET /api/kiwoom/investor/[code]
 *
 * 종목별 투자자 수급 데이터 조회 (ka10059)
 *
 * Query params:
 * - date: 조회 기준일 (YYYYMMDD, 기본값: 오늘)
 * - amtQty: 금액/수량 구분 (1: 금액, 2: 수량, 기본값: 2)
 * - tradeType: 매매구분 (0: 순매수, 1: 매수, 2: 매도, 기본값: 0)
 * - unit: 단위구분 (1000: 천주, 1: 단주, 기본값: 1)
 */
export async function GET(request: Request, context: RouteContext) {
  const { code } = await context.params;

  if (!code || !/^\d{6}$/.test(code)) {
    return NextResponse.json(
      { message: "Invalid stock code" },
      { status: 400 }
    );
  }

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") || getToday();
  const amtQty = searchParams.get("amtQty") || "2"; // 기본: 수량
  const tradeType = searchParams.get("tradeType") || "0"; // 기본: 순매수
  const unit = searchParams.get("unit") || "1"; // 기본: 단주

  // ka10059 요청 파라미터 (키움 API 스펙 기준)
  const requestBody = {
    dt: date,
    stk_cd: code,
    amt_qty_tp: amtQty,
    trde_tp: tradeType,
    unit_tp: unit,
  };

  try {
    const response = await kiwoomFetch<KiwoomInvestorByStockResponseDTO>(
      TR.INVESTOR_BY_STOCK,
      requestBody,
      { retryOnRateLimit: true }
    );

    // 실제 응답 필드명: stk_invsr_orgn
    const items = response.stk_invsr_orgn ?? [];

    if (items.length === 0) {
      return NextResponse.json({
        code,
        data: [],
        cumulative5Days: {
          individual: 0,
          foreign: 0,
          institution: 0,
        },
        updatedAt: new Date().toISOString(),
      });
    }

    // DTO를 도메인 모델로 매핑
    const rawData = items.map(mapToInvestorData);

    // 새벽 시간대(0시~9시)에 당일 데이터가 모두 0이면 제외
    // (거래 시작 전이므로 의미 없는 데이터)
    const currentHour = new Date().getHours();
    const today = getToday();
    const isEarlyMorning = currentHour < 9;

    const data = rawData.filter((item) => {
      // 당일 데이터이고 새벽이면서 모든 값이 0인 경우 제외
      if (item.date === today && isEarlyMorning) {
        const allZero =
          item.individualNet === 0 &&
          item.foreignNet === 0 &&
          item.institutionNet === 0 &&
          item.volume === 0;
        if (allZero) {
          return false;
        }
      }
      return true;
    });

    // 최근 5일 누적 계산 (0이 아닌 데이터 기준)
    const last5Days = data.slice(0, 5);
    const cumulative5Days = {
      individual: last5Days.reduce((sum, d) => sum + d.individualNet, 0),
      foreign: last5Days.reduce((sum, d) => sum + d.foreignNet, 0),
      institution: last5Days.reduce((sum, d) => sum + d.institutionNet, 0),
    };

    return NextResponse.json({
      code,
      data,
      cumulative5Days,
      updatedAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch investor data";

    console.error(`[api/kiwoom/investor/${code}]`, message);

    // axios 에러인 경우 response 정보 추출
    const axiosError = error as { response?: { status?: number; data?: unknown } };
    const status = axiosError?.response?.status;

    // 에러 분류
    if (status === 401 || message.includes("8005") || message.includes("token")) {
      return NextResponse.json(
        { message: "인증이 만료되었습니다. 페이지를 새로고침해주세요.", errorType: "auth" },
        { status: 401 }
      );
    }

    if (status === 429) {
      return NextResponse.json(
        { message: "요청이 많아 잠시 후 다시 시도해주세요.", errorType: "rateLimit" },
        { status: 429 }
      );
    }

    // 키움 API 에러 코드 체크
    if (message.includes("return_code") || message.includes("Kiwoom")) {
      return NextResponse.json(
        { message: `키움 API 오류: ${message}`, errorType: "kiwoom" },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { message: `서버 오류: ${message}`, errorType: "server" },
      { status: 500 }
    );
  }
}
