import { requestKiwoom } from "@/lib/util/kiwoom-fetcher";
import {
  Candle,
  KiwoomDailyCandleRaw,
  mapCandle,
} from "@/lib/type/candle";
import { StockItem, Timeframe } from "@/lib/type/stock";

type ChartResponse = {
  return_code: number | string;
  return_msg: string;
  output?: {
    chart_data?: KiwoomDailyCandleRaw[];
    result?: KiwoomDailyCandleRaw[];
  };
  output1?: {
    chart_data?: KiwoomDailyCandleRaw[];
    result?: KiwoomDailyCandleRaw[];
  };
  data?: KiwoomDailyCandleRaw[];
  chart_data?: KiwoomDailyCandleRaw[];
};

type StockListResponse = {
  return_code: number | string;
  return_msg: string;
  output?: Array<{
    stk_cd: string;
    stk_nm: string;
    mrkt_tp_cd: string;
  }>;
};

type SnapshotResponse = {
  return_code: number | string;
  return_msg: string;
  output?: {
    stk_cd: string;
    stk_nm: string;
    cur_prc: string;
    prdy_clpr: string;
    prdy_vrss: string;
    prdy_vrss_sign: string;
    prdy_ctrt: string;
    acc_trdvol: string;
  };
};

const CHART_PATH = "/api/dostk/chart";
const STOCK_INFO_PATH = "/api/dostk/stkinfo";
const SNAPSHOT_PATH = "/api/dostk/quot";

const chartConfig: Record<
  Timeframe,
  { apiId: string; timeTp: string; extra?: Record<string, unknown> }
> = {
  DAY: { apiId: "ka10081", timeTp: "D" },
  WEEK: { apiId: "ka10082", timeTp: "W" },
  MONTH: { apiId: "ka10083", timeTp: "M" },
  YEAR: { apiId: "ka10094", timeTp: "Y" },
  MINUTE: {
    apiId: "ka10080",
    timeTp: "m",
    extra: {
      tic_scope: "1", // 1분봉
    },
  },
};

const formatDate = (date: Date) =>
  date.toISOString().slice(0, 10).replace(/-/g, "");

const pickChartRows = (payload: ChartResponse) =>
  payload.output1?.chart_data ??
  payload.output?.chart_data ??
  payload.chart_data ??
  payload.output1?.result ??
  payload.output?.result ??
  payload.data ??
  [];

export async function fetchCandleSeries(
  code: string,
  timeframe: Timeframe,
  limit = 120
): Promise<Candle[]> {
  const config = chartConfig[timeframe];
  const today = new Date();
  const endDate = formatDate(today);
  const start = new Date();
  start.setDate(today.getDate() - limit * 2);
  const startDate = formatDate(start);

  const body = {
    stk_cd: code,
    inq_strt_dt: startDate,
    inq_end_dt: endDate,
    adj_prc: "1",
    req_cnt: String(limit),
    time_tp: config.timeTp,
    ...(config.extra || {}),
  };

  const data = await requestKiwoom<ChartResponse>(
    config.apiId,
    CHART_PATH,
    body
  );

  const rows = pickChartRows(data);
  return rows.map(mapCandle);
}

export async function getStockList(): Promise<StockItem[]> {
  const data = await requestKiwoom<StockListResponse>(
    "ka10099",
    STOCK_INFO_PATH,
    {}
  );

  const list = data.output ?? [];
  return list.map((item) => ({
    code: item.stk_cd,
    name: item.stk_nm,
    market: item.mrkt_tp_cd,
  }));
}

export interface StockSnapshot {
  code: string;
  name: string;
  currentPrice: number;
  previousClose: number;
  change: number;
  changeRate: number;
  volume: number;
}

const parseNumber = (value?: string) => {
  if (!value) {
    return 0;
  }
  const sanitized = value.replace(/[+,]/g, "");
  const parsed = Number(sanitized);
  return Number.isNaN(parsed) ? 0 : parsed;
};

export async function getStockSnapshot(code: string): Promise<StockSnapshot> {
  const data = await requestKiwoom<SnapshotResponse>("ka20001", SNAPSHOT_PATH, {
    stk_cd: code,
  });

  const output = data.output;
  if (!output) {
    throw new Error("No snapshot data");
  }

  const currentPrice = parseNumber(output.cur_prc);
  const previousClose = parseNumber(output.prdy_clpr);
  const change = parseNumber(output.prdy_vrss);
  const changeRate = Number(output.prdy_ctrt ?? 0);
  const volume = parseNumber(output.acc_trdvol);

  return {
    code: output.stk_cd,
    name: output.stk_nm,
    currentPrice,
    previousClose,
    change: output.prdy_vrss_sign === "5" ? -change : change,
    changeRate,
    volume,
  };
}
