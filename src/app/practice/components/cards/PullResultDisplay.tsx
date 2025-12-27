"use client";

/**
 * 뽑기 결과 표시
 */

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { RARITY_CONFIG, type PullResult } from "@/lib/strategy-cards";
import { cn } from "@/lib/utils";

interface PullResultDisplayProps {
  results: PullResult[];
  onClose: () => void;
}

export function PullResultDisplay({ results, onClose }: PullResultDisplayProps) {
  const [revealedIndex, setRevealedIndex] = useState(-1);
  const [showAll, setShowAll] = useState(false);

  // 순차적 공개 효과
  useEffect(() => {
    if (showAll) return;

    if (revealedIndex < results.length - 1) {
      const timer = setTimeout(() => {
        setRevealedIndex((prev) => prev + 1);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [revealedIndex, results.length, showAll]);

  // 화면 클릭 시 모두 공개
  const handleSkip = () => {
    setShowAll(true);
    setRevealedIndex(results.length - 1);
  };

  // 높은 등급 먼저 정렬 (표시용)
  const sortedResults = [...results].sort((a, b) => {
    const order = { SS: 0, S: 1, A: 2, B: 3, C: 4 };
    return order[a.card.rarity] - order[b.card.rarity];
  });

  // 10연차인 경우 그리드, 아니면 단일 표시
  const isTenPull = results.length === 10;

  return (
    <div className="space-y-4">
      {/* 결과 그리드 */}
      <div
        className={cn(
          isTenPull
            ? "grid grid-cols-5 gap-2"
            : "flex justify-center"
        )}
        onClick={!showAll ? handleSkip : undefined}
      >
        {results.map((result, index) => {
          const isRevealed = showAll || index <= revealedIndex;
          const rarityConfig = RARITY_CONFIG[result.card.rarity];

          return (
            <div
              key={`${result.card.id}-${index}`}
              className={cn(
                "relative rounded-lg border-2 p-2 transition-all duration-300",
                !isTenPull && "w-32",
                isRevealed
                  ? cn(rarityConfig.borderColor, rarityConfig.bgColor)
                  : "border-gray-700 bg-gray-800"
              )}
              style={{
                transform: isRevealed ? "scale(1)" : "scale(0.8)",
                opacity: isRevealed ? 1 : 0.5,
              }}
            >
              {isRevealed ? (
                <>
                  {/* 카드 아이콘 */}
                  <div className="text-center text-2xl mb-1">
                    {result.card.icon}
                  </div>

                  {/* 등급 */}
                  <div
                    className={cn(
                      "text-center text-xs font-bold",
                      rarityConfig.color
                    )}
                  >
                    {result.card.rarity}
                  </div>

                  {/* 이름 (10연차에서는 숨김) */}
                  {!isTenPull && (
                    <div className="text-center text-xs mt-1 text-foreground truncate">
                      {result.card.name}
                    </div>
                  )}

                  {/* NEW 배지 */}
                  {result.isNew && (
                    <div className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[8px] px-1 py-0.5 rounded font-bold">
                      NEW
                    </div>
                  )}

                  {/* 조각 표시 (중복) */}
                  {result.shardsGained && (
                    <div className="absolute -bottom-1 -right-1 bg-purple-500 text-white text-[8px] px-1 py-0.5 rounded font-bold">
                      +{result.shardsGained}
                    </div>
                  )}
                </>
              ) : (
                // 미공개 카드
                <div className="text-center text-2xl text-gray-600">?</div>
              )}
            </div>
          );
        })}
      </div>

      {/* 요약 (모두 공개 후) */}
      {(showAll || revealedIndex >= results.length - 1) && (
        <div className="space-y-2">
          {/* 새 카드 목록 */}
          {results.some((r) => r.isNew) && (
            <div className="text-xs text-center text-emerald-400">
              새로운 카드:{" "}
              {results
                .filter((r) => r.isNew)
                .map((r) => r.card.name)
                .join(", ")}
            </div>
          )}

          {/* 조각 획득 */}
          {results.some((r) => r.shardsGained) && (
            <div className="text-xs text-center text-purple-400">
              조각 획득:{" "}
              {results
                .filter((r) => r.shardsGained)
                .reduce((sum, r) => sum + (r.shardsGained || 0), 0)}
              개
            </div>
          )}

          {/* 확인 버튼 */}
          <Button onClick={onClose} className="w-full" size="sm">
            확인
          </Button>
        </div>
      )}

      {/* 스킵 안내 */}
      {!showAll && revealedIndex < results.length - 1 && (
        <p className="text-xs text-center text-muted-foreground animate-pulse">
          터치하여 모두 공개
        </p>
      )}
    </div>
  );
}
