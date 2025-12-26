"use client";

/**
 * 가챠 뽑기 탭
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useHeroStore } from "@/lib/gacha";
import { GACHA_COST, GACHA_10_COST, PITY_CONFIG, type PullResult } from "@/lib/gacha";
import { PullResultDisplay } from "./PullResultDisplay";

interface GachaPullTabProps {
  gold: number;
  onSpendGold: (amount: number) => boolean;
}

export function GachaPullTab({ gold, onSpendGold }: GachaPullTabProps) {
  const [pullResults, setPullResults] = useState<PullResult[] | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const pullSingle = useHeroStore((s) => s.pullSingle);
  const pullTen = useHeroStore((s) => s.pullTen);
  const gachaState = useHeroStore((s) => s.gachaState);

  const handleSinglePull = () => {
    setIsAnimating(true);
    const result = pullSingle(onSpendGold);
    if (result) {
      setTimeout(() => {
        setPullResults([result]);
        setIsAnimating(false);
      }, 500);
    } else {
      setIsAnimating(false);
    }
  };

  const handleTenPull = () => {
    setIsAnimating(true);
    const results = pullTen(onSpendGold);
    if (results) {
      setTimeout(() => {
        setPullResults(results);
        setIsAnimating(false);
      }, 800);
    } else {
      setIsAnimating(false);
    }
  };

  const closePullResults = () => {
    setPullResults(null);
  };

  // 천장까지 남은 횟수
  const pullsUntilPity = PITY_CONFIG.hardPity - gachaState.pullsSinceLastSS;
  const isSoftPity = gachaState.pullsSinceLastSS >= PITY_CONFIG.softPityStart;

  return (
    <div className="space-y-4">
      {/* 천장 정보 */}
      <div className="p-3 rounded-lg bg-secondary/50 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">총 뽑기 횟수</span>
          <span className="font-bold">{gachaState.totalPulls}회</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">SS급 천장까지</span>
          <span className={`font-bold ${isSoftPity ? "text-amber-400" : ""}`}>
            {pullsUntilPity}회
            {isSoftPity && " (확률 UP!)"}
          </span>
        </div>
        {/* 천장 게이지 */}
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${
              isSoftPity ? "bg-amber-400" : "bg-primary"
            }`}
            style={{
              width: `${(gachaState.pullsSinceLastSS / PITY_CONFIG.hardPity) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* 뽑기 버튼 */}
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="outline"
          onClick={handleSinglePull}
          disabled={gold < GACHA_COST || isAnimating}
          className="h-auto py-3 flex flex-col"
        >
          <span className="text-lg">🎰</span>
          <span className="text-sm font-bold">1회 뽑기</span>
          <span className="text-xs text-muted-foreground">{GACHA_COST} 골드</span>
        </Button>

        <Button
          onClick={handleTenPull}
          disabled={gold < GACHA_10_COST || isAnimating}
          className="h-auto py-3 flex flex-col"
        >
          <span className="text-lg">🎰✨</span>
          <span className="text-sm font-bold">10회 뽑기</span>
          <span className="text-xs opacity-80">
            {GACHA_10_COST} 골드 (A↑ 보장)
          </span>
        </Button>
      </div>

      {/* 확률 정보 */}
      <div className="text-xs text-muted-foreground text-center space-y-1">
        <p>C: 50% | B: 30% | A: 15% | S: 4% | SS: 1%</p>
        <p>60회 이후 SS 확률 +0.4%/회, 80회 SS 확정</p>
      </div>

      {/* 뽑기 결과 모달 */}
      {pullResults && (
        <PullResultDisplay results={pullResults} onClose={closePullResults} />
      )}

      {/* 애니메이션 오버레이 */}
      {isAnimating && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="text-6xl animate-bounce">🎰</div>
        </div>
      )}
    </div>
  );
}
