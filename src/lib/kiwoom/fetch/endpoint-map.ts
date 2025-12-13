export const TR = {
  CHART_MINUTE: "CHART_MINUTE",
  CHART_DAY: "CHART_DAY",
  CHART_WEEK: "CHART_WEEK",
  CHART_MONTH: "CHART_MONTH",
  CHART_YEAR: "CHART_YEAR",
  STOCK_LIST: "STOCK_LIST",
  STOCK_SNAPSHOT: "STOCK_SNAPSHOT",
  ACCOUNT_EVAL: "ACCOUNT_EVAL",
  INDUSTRY_LIST: "INDUSTRY_LIST",
  INDUSTRY_STOCKS: "INDUSTRY_STOCKS",
  INVESTOR_BY_STOCK: "INVESTOR_BY_STOCK",
} as const;

export type KiwoomTR = (typeof TR)[keyof typeof TR];

type EndpointConfig = {
  id: string;
  path: string;
};

const endpointMap: Record<KiwoomTR, EndpointConfig> = {
  [TR.CHART_MINUTE]: { id: "ka10080", path: "/api/dostk/chart" },
  [TR.CHART_DAY]: { id: "ka10081", path: "/api/dostk/chart" },
  [TR.CHART_WEEK]: { id: "ka10082", path: "/api/dostk/chart" },
  [TR.CHART_MONTH]: { id: "ka10083", path: "/api/dostk/chart" },
  [TR.CHART_YEAR]: { id: "ka10094", path: "/api/dostk/chart" },
  [TR.STOCK_LIST]: { id: "ka10099", path: "/api/dostk/stkinfo" },
  // ka10001 주식기본정보요청 (키움 REST 스펙 p.14)
  [TR.STOCK_SNAPSHOT]: { id: "ka10001", path: "/api/dostk/stkinfo" },
  [TR.ACCOUNT_EVAL]: { id: "kt00018", path: "/api/dostk/acnt" },
  // Industry TR endpoints
  [TR.INDUSTRY_LIST]: { id: "MK010101", path: "/uapi/domestic-stock/v1/market/industry" },
  [TR.INDUSTRY_STOCKS]: { id: "MK010102", path: "/uapi/domestic-stock/v1/market/industry-stock" },
  // ka10059 종목별투자자기관별요청 (투자자별 매매현황)
  [TR.INVESTOR_BY_STOCK]: { id: "ka10059", path: "/api/dostk/stkinfo" },
};

export const getKiwoomEndpoint = (tr: KiwoomTR): EndpointConfig => {
  const endpoint = endpointMap[tr];
  if (!endpoint) {
    throw new Error(`Unknown Kiwoom TR: ${tr}`);
  }
  return endpoint;
};
