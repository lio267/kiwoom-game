"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface AICommentaryResponse {
  prompt: string;
  mockResponse: string;
}

/**
 * 하이라이트할 키워드와 설명
 * 다크모드: 선명한 배경 + 밝은 텍스트로 대비 강화
 */
const HIGHLIGHT_KEYWORDS: Record<string, { color: string; description: string }> = {
  // 상승 관련 - 선명한 빨간/분홍 계열
  "상승": { color: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300", description: "가격이 오르는 추세" },
  "강세": { color: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300", description: "시장 또는 종목이 상승하는 상태" },
  "매수": { color: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300", description: "주식을 사는 행위" },
  "순매수": { color: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300", description: "매수량이 매도량보다 많은 상태" },
  "돌파": { color: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300", description: "저항선이나 특정 가격대를 넘어서는 것" },
  // 하락 관련 - 선명한 파란 계열
  "하락": { color: "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300", description: "가격이 떨어지는 추세" },
  "약세": { color: "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300", description: "시장 또는 종목이 하락하는 상태" },
  "매도": { color: "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300", description: "주식을 파는 행위" },
  "순매도": { color: "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300", description: "매도량이 매수량보다 많은 상태" },
  "이탈": { color: "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300", description: "지지선이나 특정 가격대를 아래로 뚫는 것" },
  // 지표 관련 - 보라 계열
  "RSI": { color: "bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300", description: "상대강도지수: 70 이상 과매수, 30 이하 과매도" },
  "MACD": { color: "bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300", description: "이동평균수렴확산: 추세 전환 신호" },
  "이동평균": { color: "bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300", description: "일정 기간 주가의 평균값" },
  "골든크로스": { color: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300", description: "단기 이평선이 장기 이평선을 상향 돌파 (상승 신호)" },
  "데드크로스": { color: "bg-slate-200 text-slate-800 dark:bg-slate-500/20 dark:text-slate-300", description: "단기 이평선이 장기 이평선을 하향 돌파 (하락 신호)" },
  "지지선": { color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300", description: "하락을 막아주는 가격대" },
  "저항선": { color: "bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300", description: "상승을 막는 가격대" },
  // 수급 관련
  "외국인": { color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300", description: "해외 투자자" },
  "기관": { color: "bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-300", description: "금융기관, 연기금, 투신 등" },
  "개인": { color: "bg-zinc-200 text-zinc-800 dark:bg-zinc-500/20 dark:text-zinc-300", description: "개인 투자자" },
  // 일반
  "과매수": { color: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300", description: "매수가 과도하게 몰린 상태 (조정 가능성)" },
  "과매도": { color: "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300", description: "매도가 과도하게 몰린 상태 (반등 가능성)" },
  "거래량": { color: "bg-cyan-100 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300", description: "일정 기간 거래된 주식 수" },
};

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
 * 텍스트에서 키워드를 찾아 하이라이트 처리
 */
function HighlightedText({ text }: { text: string }) {
  const parts = useMemo(() => {
    if (!text) return [];

    // 키워드 패턴 생성 (긴 키워드부터 매칭)
    const keywords = Object.keys(HIGHLIGHT_KEYWORDS).sort((a, b) => b.length - a.length);
    const pattern = new RegExp(`(${keywords.join("|")})`, "g");

    const result: { text: string; keyword?: string }[] = [];
    let lastIndex = 0;
    let match;

    // 복사본으로 작업
    const regex = new RegExp(pattern.source, "g");

    while ((match = regex.exec(text)) !== null) {
      // 매칭 전 텍스트
      if (match.index > lastIndex) {
        result.push({ text: text.slice(lastIndex, match.index) });
      }
      // 매칭된 키워드
      result.push({ text: match[0], keyword: match[0] });
      lastIndex = regex.lastIndex;
    }

    // 남은 텍스트
    if (lastIndex < text.length) {
      result.push({ text: text.slice(lastIndex) });
    }

    return result;
  }, [text]);

  return (
    <>
      {parts.map((part, idx) => {
        if (part.keyword && HIGHLIGHT_KEYWORDS[part.keyword]) {
          const info = HIGHLIGHT_KEYWORDS[part.keyword];
          return (
            <Tooltip key={idx} content={info.description} side="bottom" align="start">
              <span
                className={cn(
                  "cursor-help rounded px-1 py-0.5 font-medium",
                  info.color
                )}
              >
                {part.text}
              </span>
            </Tooltip>
          );
        }
        return <span key={idx}>{part.text}</span>;
      })}
    </>
  );
}

/**
 * AI 분석 결과를 요약/상세로 분리
 */
function parseAIResponse(response: string) {
  // 첫 문장을 요약으로 추출
  const sentences = response.split(/(?<=[.!?])\s+/);
  const summary = sentences.slice(0, 2).join(" ");
  const detail = sentences.slice(2).join(" ");

  return { summary, detail, hasDetail: detail.trim().length > 0 };
}

/**
 * 개선된 로딩 스켈레톤
 */
function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      {/* 요약 영역 스켈레톤 */}
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
        <div className="mb-2 flex items-center gap-2">
          <Skeleton className="h-5 w-5 rounded" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-3/4" />
        </div>
      </div>

      {/* 상세 분석 스켈레톤 */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="space-y-2 pl-6">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[95%]" />
          <Skeleton className="h-4 w-[90%]" />
          <Skeleton className="h-4 w-[85%]" />
        </div>
      </div>

      {/* 분석 중 메시지 */}
      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        AI가 차트와 지표를 분석하고 있습니다...
      </div>
    </div>
  );
}

/**
 * 프롬프트 시각화 컴포넌트
 */
function PromptDisplay({ prompt }: { prompt?: string }) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!prompt) return null;

  const sections = parsePrompt(prompt);

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-border bg-secondary">
      {/* 헤더 */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted"
      >
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-100 text-sm dark:bg-amber-900">
            💡
          </span>
          <span className="text-sm font-semibold text-foreground">
            분석에 사용된 프롬프트
          </span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            개발자용
          </span>
        </div>
        <svg
          className={cn(
            "h-4 w-4 text-muted-foreground transition-transform",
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
        <div className="border-t border-border p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {sections.map((section, idx) => (
              <div
                key={idx}
                className={cn(
                  "rounded-lg border border-border bg-card p-3",
                  section.label === "뉴스/공시" && "sm:col-span-2"
                )}
              >
                <div className="mb-2 flex items-center gap-1.5">
                  <span className="text-sm">{section.icon}</span>
                  <span className="text-xs font-semibold text-foreground">
                    {section.label}
                  </span>
                </div>
                <div className="space-y-1 overflow-x-auto text-[11px] leading-relaxed text-muted-foreground">
                  {section.content.split("\n").map((line, lineIdx) => (
                    <div key={lineIdx} className="flex items-start gap-1.5 whitespace-nowrap">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-muted-foreground/50" />
                      <span className="inline">{line}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* 원본 프롬프트 토글 */}
          <details className="mt-3">
            <summary className="cursor-pointer text-[10px] font-medium text-muted-foreground hover:text-foreground">
              원본 프롬프트 보기
            </summary>
            <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-md bg-neutral-900 p-3 font-mono text-[10px] leading-tight text-neutral-300 dark:bg-black/50">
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
    <Card className="w-full overflow-hidden border-border bg-card shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border bg-secondary px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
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
            <CardTitle className="text-base font-bold text-foreground">
              {title}
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              기술적 지표와 수급, 뉴스를 종합적으로 분석합니다
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => refetch()}
          disabled={isLoading || isRefetching}
          className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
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
          <LoadingSkeleton />
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-destructive"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" x2="12" y1="8" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
              </svg>
            </div>
            <p className="text-sm font-medium text-foreground">
              분석을 불러오는데 실패했습니다
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              네트워크 연결을 확인하고 다시 시도해주세요
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="mt-4"
            >
              <svg className="mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              다시 시도
            </Button>
          </div>
        ) : (
          <AICommentaryContent
            response={data?.mockResponse ?? ""}
            prompt={data?.prompt}
          />
        )}
      </CardContent>
    </Card>
  );
}

/**
 * AI 코멘터리 컨텐츠 (요약 + 상세)
 */
function AICommentaryContent({
  response,
  prompt,
}: {
  response: string;
  prompt?: string;
}) {
  const [showDetail, setShowDetail] = useState(true);
  const { summary, detail, hasDetail } = useMemo(
    () => parseAIResponse(response),
    [response]
  );

  return (
    <div className="space-y-5">
      {/* 핵심 요약 - 솔리드 배경, 높은 대비 */}
      <div className="rounded-xl border border-primary/30 bg-primary/10 p-4">
        <div className="mb-2 flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary/20 text-sm">
            ⚡
          </span>
          <span className="text-sm font-semibold text-primary">
            핵심 요약
          </span>
        </div>
        <p className="text-base font-medium leading-relaxed text-foreground">
          <HighlightedText text={summary} />
        </p>
      </div>

      {/* 상세 분석 토글 */}
      {hasDetail && (
        <div>
          <button
            type="button"
            onClick={() => setShowDetail(!showDetail)}
            className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <svg
              className={cn(
                "h-4 w-4 transition-transform",
                showDetail && "rotate-90"
              )}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
            상세 분석
            {!showDetail && (
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                펼치기
              </span>
            )}
          </button>

          {showDetail && (
            <div className="rounded-xl border border-border bg-secondary p-4">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-secondary-foreground">
                <HighlightedText text={detail} />
              </p>
            </div>
          )}
        </div>
      )}

      {/* 키워드 범례 - 다크모드에서 선명하게 */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-secondary p-3">
        <span className="text-xs font-medium text-foreground">
          키워드 범례:
        </span>
        <span className="rounded bg-rose-100 px-1.5 py-0.5 text-xs text-rose-800 dark:bg-rose-500/20 dark:text-rose-300">
          상승 관련
        </span>
        <span className="rounded bg-blue-100 px-1.5 py-0.5 text-xs text-blue-800 dark:bg-blue-500/20 dark:text-blue-300">
          하락 관련
        </span>
        <span className="rounded bg-purple-100 px-1.5 py-0.5 text-xs text-purple-800 dark:bg-purple-500/20 dark:text-purple-300">
          기술 지표
        </span>
        <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-xs text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300">
          수급 주체
        </span>
        <span className="ml-auto text-[10px] text-muted-foreground">
          키워드에 마우스를 올리면 설명을 볼 수 있어요
        </span>
      </div>

      {/* 개발자용 프롬프트 */}
      <PromptDisplay prompt={prompt} />
    </div>
  );
}
