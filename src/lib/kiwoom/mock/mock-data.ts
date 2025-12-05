export type MockStock = {
  code: string;
  name: string;
  marketCode: "0" | "10";
  marketName: string;
  basePrice: number;
};

export const MOCK_STOCKS: MockStock[] = [
  {
    code: "005930",
    name: "삼성전자",
    marketCode: "0",
    marketName: "KOSPI",
    basePrice: 72000,
  },
  {
    code: "000660",
    name: "SK하이닉스",
    marketCode: "0",
    marketName: "KOSPI",
    basePrice: 132000,
  },
  {
    code: "035420",
    name: "NAVER",
    marketCode: "0",
    marketName: "KOSPI",
    basePrice: 210000,
  },
];

export type MockIndustry = {
  code: string;
  name: string;
  stocks: string[];
};

export const MOCK_INDUSTRIES: MockIndustry[] = [
  {
    code: "101",
    name: "반도체",
    stocks: ["005930", "000660"],
  },
  {
    code: "201",
    name: "인터넷서비스",
    stocks: ["035420"],
  },
];

export const findMockStock = (code?: string): MockStock => {
  if (!code) {
    return MOCK_STOCKS[0];
  }
  return (
    MOCK_STOCKS.find((stock) => stock.code === code) ?? {
      code,
      name: `MOCK-${code}`,
      marketCode: "0",
      marketName: "KOSPI",
      basePrice: 50000,
    }
  );
};

export const listMockStocks = () => [...MOCK_STOCKS];

export const findMockIndustry = (code?: string) => {
  if (!code) {
    return MOCK_INDUSTRIES[0];
  }
  return MOCK_INDUSTRIES.find((industry) => industry.code === code) ?? null;
};
