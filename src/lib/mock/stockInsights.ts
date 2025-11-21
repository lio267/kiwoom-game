import rawDataset from "../../../mocks/stock-insights.json";
import { DEFAULT_STOCK_CODE, DEFAULT_STOCK_NAME } from "@/lib/constants/kiwoom";
import type { StockInsightsPayload } from "@/types/insights";

type StockInsightsMap = Record<string, StockInsightsPayload>;

const dataset = rawDataset as StockInsightsMap;

const clonePayload = (payload: StockInsightsPayload): StockInsightsPayload =>
  JSON.parse(JSON.stringify(payload));

export function getMockStockInsights(
  code?: string
): StockInsightsPayload | null {
  const normalized = code?.trim();
  if (normalized && dataset[normalized]) {
    return clonePayload(dataset[normalized]);
  }

  const fallback = dataset[DEFAULT_STOCK_CODE];
  if (!fallback) {
    return null;
  }

  const cloned = clonePayload(fallback);
  if (normalized) {
    cloned.code = normalized;
  }
  if (!cloned.name) {
    cloned.name = DEFAULT_STOCK_NAME;
  }
  return cloned;
}

export function listMockInsightCodes(): string[] {
  return Object.keys(dataset);
}

export function getMockNewsArticleById(id?: string) {
  if (!id) {
    return null;
  }

  for (const payload of Object.values(dataset)) {
    const found = payload.news.find((article) => article.id === id);
    if (found) {
      return {
        stock: {
          code: payload.code,
          name: payload.name,
        },
        article: JSON.parse(JSON.stringify(found)),
      };
    }
  }

  return null;
}
