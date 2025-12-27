"use client";

/**
 * 카드 뽑기 탭
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  useCardStore,
  PULL_COST,
  RARITY_PROBABILITIES,
  PITY_CONFIG,
  RARITY_CONFIG,
  type PullResult,
} from "@/lib/strategy-cards";
import { PullResultDisplay } from "./PullResultDisplay";

interface CardPullTabProps {
  gold: number;
  onSpendGold: (amount: number) => boolean;
}

export function CardPullTab({ gold, onSpendGold }: CardPullTabProps) {
  const [showResults, setShowResults] = useState(false);
  const [lastResults, setLastResults] = useState<PullResult[]>([]);

  const pullSingle = useCardStore((s) => s.pullSingle);
  const pullTen = useCardStore((s) => s.pullTen);
  const gachaState = useCardStore((s) => s.gachaState);

  const canPullSingle = gold >= PULL_COST.single;
  const canPullTen = gold >= PULL_COST.ten;

  // 소프트 천장 진행도
  const isSoftPity = gachaState.pullsSinceLastSS >= PITY_CONFIG.softPityStart;
  const softPityProgress = Math.max(
    0,
    gachaState.pullsSinceLastSS - PITY_CONFIG.softPityStart
  );
  const currentSSProb = isSoftPity
    ? RARITY_PROBABILITIES.SS + softPityProgress * PITY_CONFIG.softPityIncrement
    : RARITY_PROBABILITIES.SS;

  const handlePullSingle = () => {
    if (!canPullSingle) return;
    if (!onSpendGold(PULL_COST.single)) return;

    const result = pullSingle();
    if (result) {
      setLastResults([result]);
      setShowResults(true);
    }
  };

  const handlePullTen = () => {
    if (!canPullTen) return;
    if (!onSpendGold(PULL_COST.ten)) return;

    const results = pullTen();
    if (results.length > 0) {
      setLastResults(results);
      setShowResults(true);
    }
  };

  if (showResults && lastResults.length > 0) {
    return (
      <PullResultDisplay
        results={lastResults}
        onClose={() => {
          setShowResults(false);
          setLastResults([]);
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* 뽑기 버튼 */}
      <div className="space-y-2">
        <Button
          onClick={handlePullSingle}
          disabled={!canPullSingle}
          className="w-full"
          variant="outline"
        >
          🎰 1회 뽑기{" "}
          <span className="ml-2 text-yellow-500">{PULL_COST.single} 골드</span>
        </Button>

        <Button
          onClick={handlePullTen}
          disabled={!canPullTen}
          className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
        >
          🎰✨ 10회 뽑기{" "}
          <span className="ml-2">{PULL_COST.ten} 골드</span>
          <span className="ml-2 text-xs opacity-80">(A↑ 보장)</span>
        </Button>
      </div>

      {/* 확률 정보 */}
      <div className="text-xs text-center text-muted-foreground">
        <div className="flex justify-center gap-2 flex-wrap">
          {(["C", "B", "A", "S", "SS"] as const).map((rarity) => (
            <span key={rarity} className={RARITY_CONFIG[rarity].color}>
              {rarity}: {(RARITY_PROBABILITIES[rarity] * 100).toFixed(0)}%
            </span>
          ))}
        </div>

        {/* 천장 정보 */}
        <div className="mt-2 space-y-1">
          <p>
            {PITY_CONFIG.softPityStart}회 이후 SS 확률 +
            {(PITY_CONFIG.softPityIncrement * 100).toFixed(1)}%/회,{" "}
            {PITY_CONFIG.hardPity}회 SS 확정
          </p>

          {isSoftPity && (
            <p className="text-amber-400">
              현재 SS 확률: {(currentSSProb * 100).toFixed(1)}%
            </p>
          )}
        </div>
      </div>

      {/* 카드 효과 설명 */}
      <div className="p-3 rounded-lg bg-secondary/50 space-y-2">
        <h4 className="text-sm font-medium text-foreground">카드 효과</h4>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>• 카드를 장착하면 패시브 효과가 적용됩니다</li>
          <li>• 최대 5장까지 장착 가능</li>
          <li>• 중복 카드는 조각으로 변환되어 레벨업에 사용됩니다</li>
        </ul>
      </div>
    </div>
  );
}
