import type {
  ComparePeriod,
  CompareStockResponse,
  CompareHistoryPoint,
} from "@/types";
import { ensureStockUniverse } from "@/lib/kiwoom/api/stock-info";
import { getCachedCandles, getCachedSnapshot } from "@/lib/cache/marketDataCache";
import type { Candle, ChartTimeframe } from "@/types";

export const VALID_PERIODS: ComparePeriod[] = ["1W", "1M", "3M", "6M"];

const PERIOD_CONFIG: Record<
  ComparePeriod,
  { timeframe: ChartTimeframe; limit: number }
> = {
  "1W": { timeframe: "DAY", limit: 7 },
  "1M": { timeframe: "DAY", limit: 30 },
  "3M": { timeframe: "DAY", limit: 90 },
  "6M": { timeframe: "DAY", limit: 180 },
};

const parseInteger = (value?: string | null) => {
  if (!value) {
    return 0;
  }
  const parsed = Number(value.replace(/[^\d]/g, ""));
  return Number.isNaN(parsed) ? 0 : parsed;
};

const buildHistory = (
  candles: Candle[],
  limit: number
): CompareHistoryPoint[] => {
  if (!candles.length) {
    return [];
  }
  const sliced = candles.slice(-limit);
  const base = sliced[0]?.close || 1;
  if (!base) {
    return [];
  }
  return sliced.map((candle) => ({
    date: candle.date,
    percent: Number((((candle.close - base) / base) * 100).toFixed(2)),
    close: candle.close,
  }));
};

export function resolvePeriod(input?: string | null): ComparePeriod {
  const normalized = (input ?? "1M").toUpperCase();
  return (VALID_PERIODS.includes(normalized as ComparePeriod)
    ? normalized
    : "1M") as ComparePeriod;
}

export async function fetchCompareStocksData(
  codes: string[],
  period: ComparePeriod
): Promise<CompareStockResponse[]> {
  if (!codes.length) {
    return [];
  }

  const universe = await ensureStockUniverse();
  const universeMap = new Map(universe.map((item) => [item.code, item]));
  const config = PERIOD_CONFIG[period];

  const results = await Promise.all(
    codes.map(async (code) => {
      try {
        const [snapshot, candles] = await Promise.all([
          getCachedSnapshot(code),
          getCachedCandles(code, config.timeframe, config.limit),
        ]);
        if (!candles.length) {
          return null;
        }
        const info = universeMap.get(code);
        const listCount = parseInteger(info?.listCount);
        const marketCap = listCount
          ? listCount * snapshot.currentPrice
          : snapshot.currentPrice;

        // DEBUG: compare service에서 snapshot 값 확인
        console.log('[compare service] snapshot metrics', code, {
          per: snapshot.per,
          pbr: snapshot.pbr,
          roe: snapshot.roe,
          eps: snapshot.eps,
        });

        const payload: CompareStockResponse = {
          code,
          name: snapshot.name || info?.name || code,
          market: info?.marketName ?? info?.marketCode ?? "UNKNOWN",
          metrics: {
            price: snapshot.currentPrice,
            changeRate: snapshot.changeRate,
            marketCap: snapshot.marketCap ?? marketCap,
            // 밸류에이션 지표 (null/undefined면 null로 유지)
            per: snapshot.per ?? null,
            pbr: snapshot.pbr ?? null,
            roe: snapshot.roe ?? null,
            volume: snapshot.volume,
          },
          history: buildHistory(candles, config.limit),
        };

        // DEBUG: compare API response metrics 확인
        console.log('[compare response] metrics', code, payload.metrics);

        return payload;
      } catch (error) {
        console.error("[compare] failed to fetch stock data", code, error);
        return null;
      }
    })
  );

  return results.filter(
    (item): item is NonNullable<typeof item> => Boolean(item)
  );
}
