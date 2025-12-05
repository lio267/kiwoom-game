import { DEFAULT_STOCK_CODE } from "@/lib/constants/kiwoom";
import {
  findMockIndustry,
  findMockStock,
  listMockStocks,
  MOCK_INDUSTRIES,
} from "@/lib/kiwoom/mock/mock-data";
import { KiwoomTR, TR } from "./endpoint-map";

type CandleSample = {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;

const toDateString = (timestamp: number) => {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
};

const toMinuteString = (timestamp: number) => {
  const date = new Date(timestamp);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${toDateString(timestamp)}${hours}${minutes}`;
};

const formatNumber = (value: number) => Math.max(0, Math.round(value)).toString();

const createSeeder = (code: string) => {
  let seed = 0;
  for (const char of code) {
    seed = (seed * 31 + char.charCodeAt(0)) & 0xffffffff;
  }
  return () => {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return (seed >>> 0) / 0xffffffff;
  };
};

const generateSeries = (
  code: string,
  count: number,
  intervalMs: number,
  basePrice: number
): CandleSample[] => {
  const random = createSeeder(code);
  const series: CandleSample[] = [];
  let price = basePrice;
  for (let i = count - 1; i >= 0; i -= 1) {
    const timestamp = Date.now() - i * intervalMs;
    const drift = (random() - 0.5) * (intervalMs / DAY_MS) * 1200;
    const open = price;
    const close = Math.max(1000, open + drift);
    const high = Math.max(open, close) + random() * 400;
    const low = Math.min(open, close) - random() * 400;
    const volume = 80_000 + random() * 120_000;
    price = close;
    series.push({
      timestamp,
      open,
      high,
      low,
      close,
      volume,
    });
  }
  return series;
};

const extractCode = (body?: Record<string, unknown>) => {
  const input = body?.stk_cd;
  return typeof input === "string" && input.trim().length > 0
    ? input
    : DEFAULT_STOCK_CODE;
};

const buildChartPayload = (
  series: CandleSample[],
  formatter: (sample: CandleSample, accVolume: number) => Record<string, string>
) => {
  let accVolume = 0;
  return series.map((sample) => {
    accVolume += sample.volume;
    return formatter(sample, accVolume);
  });
};

const buildSnapshot = (code: string) => {
  const stock = findMockStock(code);
  const basePrice = stock.basePrice;
  const drift =
    (Math.sin(Date.now() / DAY_MS + Number(code)) + 1) * (basePrice * 0.01);
  const currentPrice = basePrice + drift;
  const change = currentPrice - basePrice;
  const changeRate = (change / basePrice) * 100;
  return {
    stk_cd: stock.code,
    stk_nm: stock.name,
    cur_prc: formatNumber(currentPrice),
    base_pric: formatNumber(basePrice),
    pred_pre: formatNumber(change),
    flu_rt: changeRate.toFixed(2),
    trde_qty: formatNumber(150_000 + changeRate * 100),
  };
};

const buildAccountEval = () => {
  const holdings = listMockStocks().map((stock, index) => {
    const quantity = 10 + index * 5;
    const purchasePrice = stock.basePrice * (0.95 + index * 0.02);
    const currentPrice = stock.basePrice * (1 + index * 0.01);
    const evalAmount = currentPrice * quantity;
    const purchaseAmount = purchasePrice * quantity;
    const profit = evalAmount - purchaseAmount;
    const profitRate = (profit / purchaseAmount) * 100;
    return {
      stk_cd: stock.code,
      stk_nm: stock.name,
      evlt_prft: formatNumber(profit),
      prft_rt: profitRate.toFixed(2),
      pur_pric: formatNumber(purchasePrice),
      pred_close_pric: formatNumber(purchasePrice * 0.98),
      rmnd_qty: formatNumber(quantity),
      trde_able_qty: formatNumber(quantity),
      cur_prc: formatNumber(currentPrice),
      pred_buyq: "0",
      pred_sellq: "0",
      tdy_buyq: "0",
      tdy_sellq: "0",
      pur_amt: formatNumber(purchaseAmount),
      pur_cmsn: "0",
      evlt_amt: formatNumber(evalAmount),
      sell_cmsn: "0",
      tax: "0",
      sum_cmsn: "0",
      poss_rt: (100 / listMockStocks().length).toFixed(2),
      crd_tp: "00",
      crd_tp_nm: "현금",
      crd_loan_dt: "",
    };
  });

  const totPurAmt = holdings.reduce(
    (sum, item) => sum + Number(item.pur_amt),
    0
  );
  const totEvalAmt = holdings.reduce(
    (sum, item) => sum + Number(item.evlt_amt),
    0
  );
  const totProfit = totEvalAmt - totPurAmt;
  const totRate = (totProfit / totPurAmt) * 100;

  return {
    tot_pur_amt: formatNumber(totPurAmt),
    tot_evlt_amt: formatNumber(totEvalAmt),
    tot_evlt_pl: formatNumber(totProfit),
    tot_prft_rt: totRate.toFixed(2),
    prsm_dpst_aset_amt: formatNumber(5_000_000),
    tot_loan_amt: "0",
    tot_crd_loan_amt: "0",
    tot_crd_ls_amt: "0",
    acnt_evlt_remn_indv_tot: holdings,
    return_code: 0,
    return_msg: "mock",
  };
};

const formatIndustryList = () =>
  MOCK_INDUSTRIES.map((industry) => ({
    upj_cd: industry.code,
    upj_nm: industry.name,
  }));

const formatIndustryStocks = (code?: string) => {
  const industry = findMockIndustry(code);
  if (!industry) {
    return [];
  }
  return industry.stocks.map((stk) => ({ stk_cd: stk }));
};

export async function mockKiwoomFetch<T>(
  tr: KiwoomTR,
  body?: Record<string, unknown>
): Promise<T> {
  const code = extractCode(body);
  const stock = findMockStock(code);
  switch (tr) {
    case TR.CHART_MINUTE: {
      const series = generateSeries(stock.code, 180, MINUTE_MS, stock.basePrice);
      const rows = buildChartPayload(series, (sample, accVolume) => ({
        cur_prc: formatNumber(sample.close),
        open_pric: formatNumber(sample.open),
        high_pric: formatNumber(sample.high),
        low_pric: formatNumber(sample.low),
        trde_qty: formatNumber(sample.volume),
        acc_trde_qty: formatNumber(accVolume),
        cntr_tm: toMinuteString(sample.timestamp),
      }));
      return {
        return_code: 0,
        return_msg: "mock",
        stk_min_pole_chart_qry: rows,
      } as T;
    }
    case TR.CHART_DAY: {
      const series = generateSeries(stock.code, 200, DAY_MS, stock.basePrice);
      const rows = buildChartPayload(series, (sample, accVolume) => ({
        cur_prc: formatNumber(sample.close),
        open_pric: formatNumber(sample.open),
        high_pric: formatNumber(sample.high),
        low_pric: formatNumber(sample.low),
        trde_qty: formatNumber(sample.volume),
        acc_trde_qty: formatNumber(accVolume),
        dt: toDateString(sample.timestamp),
      }));
      return {
        return_code: 0,
        return_msg: "mock",
        stk_dt_pole_chart_qry: rows,
      } as T;
    }
    case TR.CHART_WEEK: {
      const series = generateSeries(
        stock.code,
        160,
        DAY_MS * 7,
        stock.basePrice
      );
      const rows = buildChartPayload(series, (sample, accVolume) => ({
        cur_prc: formatNumber(sample.close),
        open_pric: formatNumber(sample.open),
        high_pric: formatNumber(sample.high),
        low_pric: formatNumber(sample.low),
        trde_qty: formatNumber(sample.volume),
        acc_trde_qty: formatNumber(accVolume),
        dt: toDateString(sample.timestamp),
      }));
      return {
        return_code: 0,
        return_msg: "mock",
        stk_stk_pole_chart_qry: rows,
      } as T;
    }
    case TR.CHART_MONTH: {
      const series = generateSeries(
        stock.code,
        160,
        DAY_MS * 30,
        stock.basePrice
      );
      const rows = buildChartPayload(series, (sample, accVolume) => ({
        cur_prc: formatNumber(sample.close),
        open_pric: formatNumber(sample.open),
        high_pric: formatNumber(sample.high),
        low_pric: formatNumber(sample.low),
        trde_qty: formatNumber(sample.volume),
        acc_trde_qty: formatNumber(accVolume),
        dt: toDateString(sample.timestamp),
      }));
      return {
        return_code: 0,
        return_msg: "mock",
        stk_mth_pole_chart_qry: rows,
      } as T;
    }
    case TR.CHART_YEAR: {
      const series = generateSeries(
        stock.code,
        40,
        DAY_MS * 365,
        stock.basePrice
      );
      const rows = buildChartPayload(series, (sample, accVolume) => ({
        cur_prc: formatNumber(sample.close),
        open_pric: formatNumber(sample.open),
        high_pric: formatNumber(sample.high),
        low_pric: formatNumber(sample.low),
        trde_qty: formatNumber(sample.volume),
        acc_trde_qty: formatNumber(accVolume),
        dt: toDateString(sample.timestamp),
      }));
      return {
        return_code: 0,
        return_msg: "mock",
        stk_yr_pole_chart_qry: rows,
      } as T;
    }
    case TR.STOCK_SNAPSHOT: {
      return {
        ...buildSnapshot(code),
        return_code: 0,
        return_msg: "mock",
      } as T;
    }
    case TR.STOCK_LIST: {
      return {
        return_code: 0,
        return_msg: "mock",
        list: listMockStocks().map((item) => ({
          code: item.code,
          name: item.name,
          listCount: "0000001000000000",
          auditInfo: "정상",
          regDay: "20200101",
          lastPrice: formatNumber(item.basePrice),
          state: "정상",
          marketCode: item.marketCode,
          marketName: item.marketName,
          upName: "",
          upSizeName: "",
          companyClassName: "",
          orderWarning: "0",
          nxtEnable: "Y",
        })),
      } as T;
    }
    case TR.ACCOUNT_EVAL: {
      return buildAccountEval() as T;
    }
    case TR.INDUSTRY_LIST: {
      return {
        return_code: 0,
        return_msg: "mock",
        output: formatIndustryList(),
      } as T;
    }
    case TR.INDUSTRY_STOCKS: {
      return {
        return_code: 0,
        return_msg: "mock",
        output: formatIndustryStocks(
          typeof body?.fid_input_upj_code === "string"
            ? body?.fid_input_upj_code
            : undefined
        ),
      } as T;
    }
    default: {
      throw new Error(`[mockKiwoomFetch] Unsupported TR: ${tr}`);
    }
  }
}
