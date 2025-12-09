export type InvestorFlowPoint = {
  date: string;
  individual: number;
  foreign: number;
  institution: number;
};

export type ProgramTradingPoint = {
  date: string;
  arbitrage: number;
  nonArbitrage: number;
};

export type ShortSalePoint = {
  date: string;
  volume: number;
  balance: number;
};

export type FinancialSeriesPoint = {
  period: string;
  revenue: number;
  operatingIncome: number;
  netIncome: number;
  operatingMargin: number;
  netMargin: number;
  debtRatio: number;
  ebitda: number;
  capex: number;
  freeCashFlow: number;
};

export type ConsensusEntry = {
  broker: string;
  rating: string;
  targetPrice: number;
  updatedAt: string;
  summary: string;
};

export type StockNewsItem = {
  id: string;
  title: string;
  summary: string;
  source: string;
  publishedAt: string;
  category: "news" | "filing" | "report";
  url: string;
};

export type StockInsightsPayload = {
  code: string;
  name: string;
  updatedAt: string;
  investors: {
    netFlows: InvestorFlowPoint[];
    programTrading: ProgramTradingPoint[];
    shortSale: ShortSalePoint[];
  };
  financials: {
    annual: FinancialSeriesPoint[];
    quarterly: FinancialSeriesPoint[];
    consensus: ConsensusEntry[];
  };
  news: StockNewsItem[];
};
