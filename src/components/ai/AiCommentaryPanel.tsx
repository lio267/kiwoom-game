"use client";

import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface AICommentaryResponse {
  prompt: string;
  mockResponse: string;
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
          <div className="prose prose-sm max-w-none text-zinc-700 dark:prose-invert dark:text-zinc-300">
            <p className="whitespace-pre-wrap leading-relaxed">
              {data?.mockResponse}
            </p>
            <div className="mt-4 rounded-lg bg-zinc-100 p-3 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
              <p className="mb-1 font-medium">💡 분석에 사용된 프롬프트 (개발자용)</p>
              <pre className="whitespace-pre-wrap break-all font-mono text-[10px] leading-tight opacity-70">
                {data?.prompt}
              </pre>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
