import type {
  Industry,
  KiwoomIndustryListItemDTO,
  KiwoomIndustryStockItemDTO,
  KiwoomSnapshotDTO,
  KiwoomStockInfoListRowDTO,
  KiwoomStockListEntryDTO,
  StockInfoItem,
  StockItem,
  StockSnapshot,
} from "@/types";

const toNumber = (value?: string | number): number => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }
  if (!value) {
    return 0;
  }
  const sanitized = value.replace(/[^\d.-]/g, "");
  const parsed = Number(sanitized);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const toPositive = (value?: string | number): number => Math.abs(toNumber(value));

/**
 * 밸류에이션 지표용 파서 (null 반환 가능)
 * - 빈 문자열, "-", null, undefined → null
 * - 유효한 숫자 → number
 */
const toNullableNumber = (value?: string | number | null): number | null => {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  const trimmed = value.trim();
  // 빈 문자열, "-", "N/A" 등은 null로 처리
  if (!trimmed || trimmed === "-" || trimmed.toLowerCase() === "n/a") {
    return null;
  }
  // 콤마 제거 후 숫자 파싱
  const sanitized = trimmed.replace(/,/g, "");
  const parsed = parseFloat(sanitized);
  return Number.isNaN(parsed) ? null : parsed;
};

export const mapStockListEntry = (entry: KiwoomStockListEntryDTO): StockItem => ({
  code: entry.stk_cd,
  name: entry.stk_nm,
  market: entry.mrkt_tp_cd,
});

export const mapSnapshot = (dto: KiwoomSnapshotDTO): StockSnapshot => {
  const currentPrice = toPositive(dto.cur_prc);
  const previousClose = toPositive(dto.base_pric);
  const change = toNumber(dto.pred_pre);
  const changeRate = Number(dto.flu_rt ?? 0);
  const volume = toPositive(dto.trde_qty);

  // 밸류에이션 지표 파싱 (ka10001) - null 허용
  const per = toNullableNumber(dto.per);
  const eps = toNullableNumber(dto.eps);
  const pbr = toNullableNumber(dto.pbr);
  const roe = toNullableNumber(dto.roe);
  const bps = toNullableNumber(dto.bps);
  const marketCap = toPositive(dto.siga_totl);

  return {
    code: dto.stk_cd,
    name: dto.stk_nm,
    currentPrice,
    previousClose,
    change,
    changeRate,
    volume,
    // 밸류에이션 지표 (null이면 속성 자체를 포함하지 않음)
    ...(per !== null && { per }),
    ...(eps !== null && { eps }),
    ...(pbr !== null && { pbr }),
    ...(roe !== null && { roe }),
    ...(bps !== null && { bps }),
    ...(marketCap !== 0 && { marketCap }),
  };
};

export const mapStockInfoRows = (
  rows?: KiwoomStockInfoListRowDTO[]
): StockInfoItem[] =>
  (rows ?? []).map((row) => ({
    code: row.code ?? "",
    name: row.name ?? "",
    marketName: row.marketName ?? "",
    marketCode: row.marketCode ?? "",
    lastPrice: row.lastPrice ?? "",
    regDay: row.regDay ?? "",
    listCount: row.listCount ?? "",
    auditInfo: row.auditInfo ?? "",
    state: row.state ?? "",
    nxtEnable: row.nxtEnable ?? "",
    orderWarning: row.orderWarning ?? "",
  }));

export const mapIndustryList = (
  rows?: KiwoomIndustryListItemDTO[]
): Industry[] =>
  (rows ?? []).map((row) => ({
    id: row.upj_cd,
    name: row.upj_nm,
  }));

export const mapIndustryStocks = (
  rows?: KiwoomIndustryStockItemDTO[]
): string[] => (rows ?? []).map((row) => row.stk_cd);
