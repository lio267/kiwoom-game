"use client";

import { useCallback, useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface MarketSummaryResponse {
  summary?: {
    headline?: string;
    domestic_issues?: string[];
    global_issues?: string[];
  };
  news_sentiment?: Array<{ title: string; score: number; reason: string }>;
  sector_sentiment?: Array<{ sector: string; score: number; reason: string }>;
  stock_sentiment?: Array<{ stock: string; score: number; reason: string }>;
  meta?: {
    note?: string;
    input_health?: string;
  };
}

interface MarketSummaryPayload {
  news: string[];
  sectors: Array<{ name: string; change: string; info?: string }>;
  stocks: Array<{ name: string; change: number; issue?: string }>;
  indices: Record<string, string>;
}

const SAMPLE_PAYLOAD: MarketSummaryPayload = {
  news: ["삼성전자, 반도체 업황 회복 기대", "미국 CPI 예상치 상회"],
  sectors: [
    { name: "반도체", change: "1.2%", info: "수출 회복 기대" },
    { name: "2차전지", change: "-0.8%", info: "수요 둔화 우려" },
  ],
  stocks: [
    { name: "삼성전자", change: 2.1, issue: "메모리 가격 상승 기대" },
    { name: "LG에너지솔루션", change: -1.3, issue: "IRA 관련 불확실성" },
  ],
  indices: {
    KOSPI: "0.8%",
    KOSDAQ: "-0.4%",
    USD_KRW: "1358",
  },
};

export function MarketSummaryCard() {
  const [data, setData] = useState<MarketSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const lastUpdatedLabel = useMemo(() => {
    if (!lastUpdated) return null;
    return new Intl.DateTimeFormat("ko-KR", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(lastUpdated);
  }, [lastUpdated]);

  const handleGenerate = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/market-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(SAMPLE_PAYLOAD),
      });

      const payload = (await response.json()) as MarketSummaryResponse & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload?.error ?? "AI 시장 요약을 생성하지 못했습니다.");
      }

      setData(payload);
      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const renderIssueList = (label: string, issues?: string[]) => (
    <div key={label} className="rounded-xl border border-zinc-100 bg-zinc-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
        {label}
      </p>
      {issues && issues.length > 0 ? (
        <ul className="mt-2 space-y-2 text-sm text-zinc-800">
          {issues.map((issue, index) => (
            <li key={`${label}-${index}`} className="flex gap-2">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-zinc-400" />
              <span className="leading-relaxed">{issue}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-zinc-400">입력 없음</p>
      )}
    </div>
  );

  const sentimentColor = (score: number) => {
    if (score > 0) return "text-emerald-600";
    if (score < 0) return "text-rose-600";
    return "text-zinc-500";
  };

  const sentimentBg = (score: number) => {
    if (score > 0) return "bg-emerald-50";
    if (score < 0) return "bg-rose-50";
    return "bg-zinc-50";
  };

  const renderSentimentCards = (
    title: string,
    items: Array<{ label: string; score: number; reason: string }>
  ) => (
    <div className="space-y-3 rounded-2xl border border-zinc-100 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-zinc-600">{title}</p>
        <Badge variant="outline">{items.length}건</Badge>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-zinc-400">입력 없음</p>
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => (
            <div
              key={`${title}-${index}`}
              className={cn(
                "rounded-xl border border-transparent p-3 text-sm",
                sentimentBg(item.score)
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold text-zinc-800">{item.label}</p>
                <span
                  className={cn(
                    "text-sm font-semibold",
                    sentimentColor(item.score)
                  )}
                >
                  {item.score > 0 ? `+${item.score}` : item.score}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                {item.reason}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const hasData = Boolean(data);

  return (
    <Card className="border-zinc-100 shadow-lg shadow-zinc-100/60">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge>AI 인사이트</Badge>
            {lastUpdatedLabel && (
              <span className="text-xs text-zinc-500">
                업데이트: {lastUpdatedLabel}
              </span>
            )}
          </div>
          <CardTitle className="mt-2 text-2xl">AI 시장 요약 & 감성 분석</CardTitle>
          <CardDescription>
            compare 데이터를 건드리지 않고 새로운 AI 요약 API에서 가져온 결과를 카드 형태로
            확인합니다.
          </CardDescription>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <Button
            className="flex-1 sm:flex-none"
            onClick={handleGenerate}
            disabled={isLoading}
          >
            {isLoading ? "요약 생성 중..." : "요약 새로 고침"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {isLoading && (
          <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        )}

        {!isLoading && !hasData && !error && (
          <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 p-6 text-sm text-zinc-600">
            <p className="font-semibold text-zinc-800">
              아직 AI 시장 요약을 불러오지 않았습니다.
            </p>
            <p className="mt-2 leading-relaxed">
              버튼을 눌러 샘플 데이터로 /api/market-summary 라우트를 호출하면, 결과가 아래 카드에
              표시됩니다. compare 페이지의 기존 데이터는 변경되지 않습니다.
            </p>
          </div>
        )}

        {hasData && !isLoading && (
          <div className="space-y-6">
            <section className="space-y-4 rounded-2xl border border-zinc-100 bg-white/60 p-6">
              <p className="text-sm font-semibold text-zinc-500">오늘의 헤드라인</p>
              <p className="text-xl font-semibold text-zinc-900">
                {data?.summary?.headline ?? "입력 없음"}
              </p>
              <div className="grid gap-4 lg:grid-cols-2">
                {renderIssueList("국내 이슈", data?.summary?.domestic_issues)}
                {renderIssueList("글로벌 이슈", data?.summary?.global_issues)}
              </div>
              {data?.meta && (
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/80 p-4 text-sm text-zinc-600">
                  <span>{data.meta.note ?? "투자 권유 아님"}</span>
                  <span className="text-zinc-400">·</span>
                  <span>{data.meta.input_health ?? "입력 상태 미확인"}</span>
                </div>
              )}
            </section>

            <section className="grid gap-4 lg:grid-cols-3">
              {renderSentimentCards(
                "뉴스 감성",
                (data?.news_sentiment ?? []).map((item) => ({
                  label: item.title,
                  score: item.score,
                  reason: item.reason,
                }))
              )}
              {renderSentimentCards(
                "업종 감성",
                (data?.sector_sentiment ?? []).map((item) => ({
                  label: item.sector,
                  score: item.score,
                  reason: item.reason,
                }))
              )}
              {renderSentimentCards(
                "종목 감성",
                (data?.stock_sentiment ?? []).map((item) => ({
                  label: item.stock,
                  score: item.score,
                  reason: item.reason,
                }))
              )}
            </section>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
