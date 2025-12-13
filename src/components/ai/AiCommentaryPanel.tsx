"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface InvestorFlowData {
  cumulative5Days: {
    individual: number;
    foreign: number;
    institution: number;
  };
  latestDay?: {
    individualNet: number;
    foreignNet: number;
    institutionNet: number;
  };
  insight?: {
    summary: string;
    interpretation: string;
    signal: "positive" | "negative" | "neutral" | "caution";
    trendSummary: string;
  };
}

interface AICommentaryResponse {
  prompt: string;
  mockResponse: string;
  investorFlow?: InvestorFlowData | null;
}

/**
 * 숫자를 부호 포함 문자열로 포맷팅
 */
function formatSignedFlow(value: number): string {
  if (value === 0) return "0";
  const formatted = Math.abs(value).toLocaleString();
  return value > 0 ? `+${formatted}` : `-${formatted}`;
}

/**
 * 수급 정보 카드 컴포넌트
 */
function InvestorFlowCard({ data }: { data: InvestorFlowData | null | undefined }) {
  if (!data) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
        <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
          <span className="text-lg">📊</span>
          <span className="text-sm">수급 데이터 집계 중</span>
        </div>
      </div>
    );
  }

  const { cumulative5Days, insight } = data;

  // 시그널에 따른 스타일
  const signalStyles = {
    positive: {
      bg: "from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/20",
      border: "border-emerald-200 dark:border-emerald-800",
      badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
      label: "긍정적",
    },
    negative: {
      bg: "from-rose-50 to-red-50 dark:from-rose-950/30 dark:to-red-950/20",
      border: "border-rose-200 dark:border-rose-800",
      badge: "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300",
      label: "주의",
    },
    caution: {
      bg: "from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/20",
      border: "border-amber-200 dark:border-amber-800",
      badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
      label: "신중",
    },
    neutral: {
      bg: "from-zinc-50 to-slate-50 dark:from-zinc-900/50 dark:to-slate-900/30",
      border: "border-zinc-200 dark:border-zinc-700",
      badge: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
      label: "중립",
    },
  };

  const style = signalStyles[insight?.signal ?? "neutral"];

  // 값에 따른 색상
  const getValueClass = (value: number) => {
    if (value > 0) return "text-rose-600 dark:text-rose-400";
    if (value < 0) return "text-sky-600 dark:text-sky-400";
    return "text-zinc-600 dark:text-zinc-400";
  };

  return (
    <div className={cn(
      "rounded-xl border bg-gradient-to-br p-4",
      style.bg,
      style.border
    )}>
      {/* 헤더 */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/80 text-sm shadow-sm dark:bg-zinc-800/80">
            💰
          </span>
          <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
            수급 정보
          </span>
        </div>
        {insight && (
          <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium", style.badge)}>
            {style.label}
          </span>
        )}
      </div>

      {/* 5일 누적 수치 */}
      <div className="mb-3 grid grid-cols-3 gap-2">
        <div className="rounded-lg bg-white/60 p-2 text-center dark:bg-zinc-800/40">
          <div className="text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            개인
          </div>
          <div className={cn("text-sm font-bold", getValueClass(cumulative5Days.individual))}>
            {formatSignedFlow(cumulative5Days.individual)}
          </div>
        </div>
        <div className="rounded-lg bg-white/60 p-2 text-center dark:bg-zinc-800/40">
          <div className="text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            외국인
          </div>
          <div className={cn("text-sm font-bold", getValueClass(cumulative5Days.foreign))}>
            {formatSignedFlow(cumulative5Days.foreign)}
          </div>
        </div>
        <div className="rounded-lg bg-white/60 p-2 text-center dark:bg-zinc-800/40">
          <div className="text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            기관
          </div>
          <div className={cn("text-sm font-bold", getValueClass(cumulative5Days.institution))}>
            {formatSignedFlow(cumulative5Days.institution)}
          </div>
        </div>
      </div>

      {/* 트렌드 요약 */}
      {insight && (
        <div className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {insight.trendSummary}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * 프롬프트를 파싱하여 구조화된 형태로 반환
 */
function parsePrompt(prompt: string) {
  const sections: { label: string; content: string; icon: string }[] = [];

  // 종목 정보
  const stockNameMatch = prompt.match(/\[종목명\]\s*(.+)/);
  const stockCodeMatch = prompt.match(/\[종목코드\]\s*(.+)/);
  const chartPeriodMatch = prompt.match(/\[차트구간\]\s*(.+)/);

  if (stockNameMatch || stockCodeMatch) {
    sections.push({
      label: "종목 정보",
      icon: "📊",
      content: [
        stockNameMatch ? `종목명: ${stockNameMatch[1].trim()}` : "",
        stockCodeMatch ? `종목코드: ${stockCodeMatch[1].trim()}` : "",
        chartPeriodMatch ? `차트구간: ${chartPeriodMatch[1].trim()}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    });
  }

  // 가격 지표
  const priceMatch = prompt.match(/\[가격지표\]([\s\S]*?)(?=\[수급정보\]|\[뉴스|$)/);
  if (priceMatch) {
    const priceContent = priceMatch[1]
      .split("\n")
      .map((line) => line.replace(/^\s*-\s*/, "").trim())
      .filter(Boolean)
      .join("\n");
    sections.push({
      label: "가격 지표",
      icon: "📈",
      content: priceContent,
    });
  }

  // 수급 정보
  const supplyMatch = prompt.match(/\[수급정보\][\s\S]*?\n([\s\S]*?)(?=\[뉴스|$)/);
  if (supplyMatch) {
    const supplyContent = supplyMatch[1]
      .split("\n")
      .map((line) => line.replace(/^\s*-\s*/, "").trim())
      .filter(Boolean)
      .join("\n");
    sections.push({
      label: "수급 정보",
      icon: "💰",
      content: supplyContent,
    });
  }

  // 뉴스/공시
  const newsMatch = prompt.match(/\[뉴스\/공시 요약\]([\s\S]*?)(?=위 정보를|$)/);
  if (newsMatch) {
    const newsContent = newsMatch[1]
      .split("\n")
      .map((line) =>
        line
          .replace(/^\s*\$?\s*-\s*/, "")
          .replace(/^[""]|[""]$/g, "")
          .trim()
      )
      .filter(Boolean)
      .join("\n");
    sections.push({
      label: "뉴스/공시",
      icon: "📰",
      content: newsContent,
    });
  }

  return sections;
}

/**
 * 프롬프트 시각화 컴포넌트
 */
function PromptDisplay({ prompt }: { prompt?: string }) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!prompt) return null;

  const sections = parsePrompt(prompt);

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200 bg-gradient-to-b from-zinc-50 to-zinc-100/50 dark:border-zinc-700 dark:from-zinc-800/80 dark:to-zinc-800/50">
      {/* 헤더 */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-700/50"
      >
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-100 text-sm dark:bg-amber-900/30">
            💡
          </span>
          <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
            분석에 사용된 프롬프트
          </span>
          <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-[10px] font-medium text-zinc-500 dark:bg-zinc-700 dark:text-zinc-400">
            개발자용
          </span>
        </div>
        <svg
          className={cn(
            "h-4 w-4 text-zinc-400 transition-transform",
            isExpanded && "rotate-180"
          )}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* 콘텐츠 */}
      {isExpanded && (
        <div className="border-t border-zinc-200 p-4 dark:border-zinc-700">
          <div className="grid gap-3 sm:grid-cols-2">
            {sections.map((section, idx) => (
              <div
                key={idx}
                className={cn(
                  "rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-600 dark:bg-zinc-800/50",
                  section.label === "뉴스/공시" && "sm:col-span-2"
                )}
              >
                <div className="mb-2 flex items-center gap-1.5">
                  <span className="text-sm">{section.icon}</span>
                  <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                    {section.label}
                  </span>
                </div>
                <div className="space-y-1 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {section.content.split("\n").map((line, lineIdx) => (
                    <div key={lineIdx} className="flex items-start gap-1.5">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                      <span>{line}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* 원본 프롬프트 토글 */}
          <details className="mt-3">
            <summary className="cursor-pointer text-[10px] font-medium text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
              원본 프롬프트 보기
            </summary>
            <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-all rounded-md bg-zinc-900 p-3 font-mono text-[10px] leading-tight text-zinc-300">
              {prompt}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
}

type AiCommentaryPanelProps = {
  code: string;
  name?: string;
};

export function AiCommentaryPanel({ code, name }: AiCommentaryPanelProps) {
  const { data, isLoading, isError, refetch, isRefetching } =
    useQuery<AICommentaryResponse>({
      queryKey: ["ai-commentary", code],
      queryFn: async () => {
        const res = await fetch(`/api/stocks/${code}/ai-commentary`);
        if (!res.ok) throw new Error("Failed to fetch AI commentary");
        return res.json();
      },
      staleTime: 1000 * 60 * 5,
      retry: false,
    });

  const title = name ? `${name} (${code}) AI 분석` : "AI 차트 코멘터리";

  return (
    <Card className="w-full overflow-hidden border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-100 bg-zinc-50/50 px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
            </svg>
          </div>
          <div>
            <CardTitle className="text-base font-bold text-zinc-900 dark:text-zinc-50">
              {title}
            </CardTitle>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              기술적 지표와 수급, 뉴스를 종합적으로 분석합니다
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => refetch()}
          disabled={isLoading || isRefetching}
          className="h-8 w-8 p-0 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={isLoading || isRefetching ? "animate-spin" : ""}
          >
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
            <path d="M8 21h-5v-5" />
          </svg>
          <span className="sr-only">새로고침</span>
        </Button>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-[90%]" />
            <Skeleton className="h-4 w-[95%]" />
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-6 text-center text-zinc-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mb-2 text-red-400"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" x2="12" y1="8" y2="12" />
              <line x1="12" x2="12.01" y1="16" y2="16" />
            </svg>
            <p className="text-sm">분석을 불러오는데 실패했습니다.</p>
            <Button variant="ghost" onClick={() => refetch()} className="mt-2 text-xs">
              다시 시도하기
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* 수급 정보 카드 */}
            <InvestorFlowCard data={data?.investorFlow} />

            {/* AI 코멘터리 */}
            <div className="prose prose-sm max-w-none text-zinc-700 dark:prose-invert dark:text-zinc-300">
              <p className="whitespace-pre-wrap leading-relaxed">
                {data?.mockResponse}
              </p>
            </div>

            {/* 개발자용 프롬프트 */}
            <PromptDisplay prompt={data?.prompt} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
