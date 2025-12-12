"use client";

import { memo, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useInsightStore } from "@/store/insightStore";
import { useCompareStore } from "@/store/useCompareStore";
import { useHydrated } from "@/hooks/useHydrated";
import { cn, buildAiInsightsUrl } from "@/lib/utils";
import { getStockName } from "@/data/insightFeed";
import type { Insight, InsightType } from "@/types";

interface InsightCardProps {
  insight: Insight;
  /** 컴팩트 모드 (축소 버전) */
  compact?: boolean;
  /** 카드 클릭 시 콜백 */
  onClick?: () => void;
}

/** 인사이트 타입별 아이콘 */
const TYPE_ICONS: Record<InsightType, string> = {
  "my-summary": "⭐",
  "theme-news": "📰",
  "top-mover": "📊",
  guide: "📚",
};

/** 인사이트 타입별 배경색 (토스 스타일 - 미묘한 색상) */
const TYPE_COLORS: Record<InsightType, string> = {
  "my-summary": "bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800",
  "theme-news": "bg-blue-50/80 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800",
  "top-mover": "bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-700",
  guide: "bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800",
};

/** 아이콘 배지 스타일 (토스 스타일 - 단순한 배경) */
const TYPE_ICON_BADGE: Record<InsightType, string> = {
  "my-summary": "bg-amber-100 dark:bg-amber-900/60",
  "theme-news": "bg-blue-100 dark:bg-blue-900/60",
  "top-mover": "bg-slate-100 dark:bg-zinc-800",
  guide: "bg-emerald-100 dark:bg-emerald-900/60",
};

/** 중요도별 강조 스타일 (토스 스타일 - 미묘한 강조) */
const IMPORTANCE_STYLES: Record<string, string> = {
  high: "ring-1 ring-slate-300 shadow-md dark:ring-zinc-600",
  normal: "",
  low: "opacity-95",
};

export const InsightCard = memo(function InsightCard({
  insight,
  compact = false,
  onClick,
}: InsightCardProps) {
  const router = useRouter();
  const hydrated = useHydrated();
  const { isLiked, isSaved, toggleLike, toggleSave, addRecentViewed, getLikeCount } =
    useInsightStore();
  const addSelection = useCompareStore((state) => state.addSelection);
  const resetSelections = useCompareStore((state) => state.resetSelections);

  // Hydration 이후에만 실제 상태 반영 (SSR 불일치 방지)
  const liked = hydrated ? isLiked(insight.id) : false;
  const saved = hydrated ? isSaved(insight.id) : false;
  // store에서 likeCount 가져오기 (기본값 + delta 포함)
  const likeCount = hydrated ? getLikeCount(insight.id) : 0;

  // 액션 버튼 클릭 핸들러
  const handleAction = useCallback(() => {
    addRecentViewed(insight.id);

    if (insight.action?.compareCodes?.length) {
      // 비교 페이지로 이동하면서 종목 추가
      resetSelections();
      insight.action.compareCodes.forEach((code) => {
        // 종목 코드를 회사명으로 변환
        const stockName = getStockName(code);
        addSelection({ code, name: stockName, market: "거래소" });
      });
      router.push("/compare");
    } else if (insight.action?.href) {
      router.push(insight.action.href);
    }
  }, [insight, addRecentViewed, resetSelections, addSelection, router]);

  // 좋아요 클릭
  const handleLike = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      toggleLike(insight.id);
    },
    [insight.id, toggleLike]
  );

  // 저장 클릭
  const handleSave = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      toggleSave(insight.id);
    },
    [insight.id, toggleSave]
  );

  // 카드 클릭
  const handleCardClick = useCallback(() => {
    addRecentViewed(insight.id);
    onClick?.();
  }, [insight.id, addRecentViewed, onClick]);

  // 컴팩트 모드
  if (compact) {
    return (
      <div
        onClick={handleCardClick}
        className={cn(
          "cursor-pointer rounded-xl border p-4 transition-all duration-200",
          "hover:shadow-md hover:-translate-y-0.5",
          TYPE_COLORS[insight.type]
        )}
      >
        <div className="flex items-start gap-3">
          <span className={cn(
            "flex h-9 w-9 items-center justify-center rounded-lg text-lg shrink-0",
            TYPE_ICON_BADGE[insight.type]
          )}>
            {TYPE_ICONS[insight.type]}
          </span>
          <div className="min-w-0 flex-1">
            <h4 className="truncate text-base font-semibold text-slate-800 dark:text-zinc-100">
              {insight.title}
            </h4>
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
              {insight.body}
            </p>
          </div>
        </div>
        {insight.action && (
          <div className="mt-3 flex justify-end">
            <Button
              size="sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                handleAction();
              }}
              className="h-8 text-sm font-medium text-[#3182F6] hover:text-[#1B64DA] hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/30"
            >
              {insight.action.label} →
            </Button>
          </div>
        )}
      </div>
    );
  }

  // 풀 사이즈 카드
  return (
    <article
      onClick={handleCardClick}
      className={cn(
        "cursor-pointer rounded-2xl border p-5 md:p-6",
        "transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5",
        TYPE_COLORS[insight.type],
        IMPORTANCE_STYLES[insight.importance ?? "normal"]
      )}
    >
      {/* 헤더 */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className={cn(
            "flex h-11 w-11 items-center justify-center rounded-xl text-xl shrink-0 shadow-sm",
            TYPE_ICON_BADGE[insight.type]
          )}>
            {TYPE_ICONS[insight.type]}
          </span>
          <div>
            <h3 className="text-lg font-semibold text-slate-800 dark:text-zinc-50 md:text-xl leading-snug">
              {insight.title}
            </h3>
            {/* 태그 */}
            {insight.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {insight.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant={getTagVariant(tag)}
                    className="text-xs"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
        {/* 동적 인사이트 표시 */}
        {insight.isDynamic && (
          <Badge className="shrink-0 bg-[#3182F6] text-xs text-white">
            실시간
          </Badge>
        )}
      </div>

      {/* 본문 */}
      <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-slate-700 dark:text-zinc-300 max-w-prose">
        {insight.body}
      </p>

      {/* 관련 종목 - 토스 스타일 */}
      <RelatedStocksSection codes={insight.relatedStockCodes} />

      {/* 하단 액션 영역 */}
      <div className="mt-5 flex items-center justify-between border-t border-slate-200/60 pt-4 dark:border-zinc-700/50">
        {/* 좋아요 / 저장 버튼 */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleLike}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all",
              liked
                ? "bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400"
                : "text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            )}
          >
            <span>{liked ? "❤️" : "🤍"}</span>
            <span>{likeCount}</span>
          </button>
          <button
            onClick={handleSave}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all",
              saved
                ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400"
                : "text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            )}
          >
            <span>{saved ? "📌" : "🔖"}</span>
            <span>{saved ? "저장됨" : "저장"}</span>
          </button>
        </div>

        {/* 액션 버튼 */}
        <div className="flex items-center gap-2">
          {/* AI 해설 보기 버튼 - 관련 종목이 있을 때 표시 */}
          {insight.relatedStockCodes && insight.relatedStockCodes.length > 0 && (() => {
            const firstCode = insight.relatedStockCodes[0];
            const firstName = getStockName(firstCode);
            // 숫자만 있는 코드가 아닌 경우에만 표시
            if (firstName !== firstCode || !/^\d+$/.test(firstCode)) {
              return (
                <Button
                  asChild
                  size="sm"
                  variant="ghost"
                  className="text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800"
                >
                  <Link
                    href={buildAiInsightsUrl({ code: firstCode, name: firstName })}
                    onClick={(e) => e.stopPropagation()}
                  >
                    AI 해설 보기
                  </Link>
                </Button>
              );
            }
            return null;
          })()}
          {insight.action && (
            <Button
              size="sm"
              variant="primary"
              onClick={(e) => {
                e.stopPropagation();
                handleAction();
              }}
              className="text-sm shadow-sm"
            >
              {insight.action.label}
            </Button>
          )}
        </div>
      </div>

      {/* 생성 시간 */}
      <p className="mt-3 text-right text-sm text-slate-400 dark:text-zinc-500">
        🕒 {formatRelativeTime(insight.createdAt)}
      </p>
    </article>
  );
});

/** 태그에 맞는 Badge variant 반환 */
function getTagVariant(tag: string): "purple" | "blue" | "amber" | "green" | "outline" {
  const tagLower = tag.toLowerCase();
  if (tagLower.includes("my") || tagLower.includes("관심") || tagLower.includes("보유")) return "purple";
  if (tagLower.includes("뉴스") || tagLower.includes("이슈") || tagLower.includes("시장")) return "blue";
  if (tagLower.includes("방산") || tagLower.includes("에너지") || tagLower.includes("금융")) return "amber";
  if (tagLower.includes("바이오") || tagLower.includes("헬스") || tagLower.includes("친환경")) return "green";
  return "outline";
}

/** 상대 시간 포맷터 */
function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return "방금 전";
  if (diffMins < 60) return `${diffMins}분 전`;
  if (diffHours < 24) return `${diffHours}시간 전`;
  if (diffDays < 7) return `${diffDays}일 전`;

  return date.toLocaleDateString("ko-KR", {
    month: "short",
    day: "numeric",
  });
}

/** 숫자로만 구성된 문자열인지 확인 */
function isNumericOnly(str: string): boolean {
  return /^\d+$/.test(str);
}

/** 관련 종목 섹션 - 토스 스타일 */
function RelatedStocksSection({ codes }: { codes?: string[] }) {
  if (!codes || codes.length === 0) return null;

  // 유효한 종목만 필터링 (숫자만 있는 코드 제외, 이름이 있는 종목만)
  const validStocks = codes
    .map((code) => {
      const name = getStockName(code);
      // 이름이 코드와 같으면(매핑 없음) 숫자인 경우 제외
      if (name === code && isNumericOnly(code)) {
        return null;
      }
      return { code, name };
    })
    .filter((item): item is { code: string; name: string } => item !== null);

  if (validStocks.length === 0) return null;

  const MAX_DISPLAY = 3;
  const displayStocks = validStocks.slice(0, MAX_DISPLAY);
  const remainingCount = validStocks.length - MAX_DISPLAY;

  return (
    <div className="mt-4 flex items-center gap-2">
      <span className="text-sm text-slate-500 dark:text-zinc-400">관련 종목</span>
      <div className="flex items-center gap-1">
        {displayStocks.map((stock, index) => (
          <span key={stock.code} className="flex items-center">
            <Link
              href={buildAiInsightsUrl({ code: stock.code, name: stock.name })}
              onClick={(e) => e.stopPropagation()}
              className="text-sm font-medium text-slate-700 hover:text-slate-900 dark:text-zinc-300 dark:hover:text-white"
            >
              {stock.name}
            </Link>
            {index < displayStocks.length - 1 && (
              <span className="mx-1 text-slate-300 dark:text-zinc-600">·</span>
            )}
          </span>
        ))}
        {remainingCount > 0 && (
          <span className="ml-1 text-sm text-slate-400 dark:text-zinc-500">
            +{remainingCount}
          </span>
        )}
      </div>
    </div>
  );
}
