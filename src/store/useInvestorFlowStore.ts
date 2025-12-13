import { create } from "zustand";
import type { InvestorFlowPoint } from "@/types";

/**
 * 투자자별 일별 매매 데이터
 * ka10059 응답 기준
 */
export interface InvestorDailyData {
  date: string;
  currentPrice?: number;
  change?: number;
  changeRate?: number;
  volume?: number;
  // 투자자별 순매수 (금액 또는 수량)
  individualNet: number;
  foreignNet: number;
  institutionNet: number;
  // 기관 세부 (optional)
  financialInvestment?: number;
  insurance?: number;
  trust?: number;
  etcFinancial?: number;
  bank?: number;
  pension?: number;
  privateFund?: number;
  nation?: number;
  etcCorp?: number;
}

/**
 * 투자자 수급 상태
 */
interface InvestorFlowState {
  // 현재 조회 중인 종목코드
  stockCode: string | null;
  // 일별 매매 데이터 배열 (최근 N일)
  dailyData: InvestorDailyData[];
  // 누적 순매수 (최근 5일 합계)
  cumulative5Days: {
    individual: number;
    foreign: number;
    institution: number;
  };
  // 로딩 상태
  isLoading: boolean;
  // 에러 메시지
  error: string | null;
  // 마지막 업데이트 시간
  updatedAt: string | null;

  // 액션
  setStockCode: (code: string | null) => void;
  setDailyData: (data: InvestorDailyData[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  stockCode: null,
  dailyData: [],
  cumulative5Days: {
    individual: 0,
    foreign: 0,
    institution: 0,
  },
  isLoading: false,
  error: null,
  updatedAt: null,
};

/**
 * 최근 5일 누적 순매수 계산
 */
const calculateCumulative5Days = (
  data: InvestorDailyData[]
): InvestorFlowState["cumulative5Days"] => {
  const last5Days = data.slice(0, 5);
  return {
    individual: last5Days.reduce((sum, d) => sum + d.individualNet, 0),
    foreign: last5Days.reduce((sum, d) => sum + d.foreignNet, 0),
    institution: last5Days.reduce((sum, d) => sum + d.institutionNet, 0),
  };
};

export const useInvestorFlowStore = create<InvestorFlowState>((set) => ({
  ...initialState,

  setStockCode: (code) =>
    set({
      stockCode: code,
      dailyData: [],
      cumulative5Days: initialState.cumulative5Days,
      error: null,
    }),

  setDailyData: (data) =>
    set({
      dailyData: data,
      cumulative5Days: calculateCumulative5Days(data),
      updatedAt: new Date().toISOString(),
      isLoading: false,
      error: null,
    }),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error, isLoading: false }),

  reset: () => set(initialState),
}));

/**
 * InvestorDailyData를 InvestorFlowPoint로 변환 (차트용)
 */
export const toFlowPoints = (data: InvestorDailyData[]): InvestorFlowPoint[] =>
  data.map((d) => ({
    date: d.date,
    individual: d.individualNet,
    foreign: d.foreignNet,
    institution: d.institutionNet,
  }));
