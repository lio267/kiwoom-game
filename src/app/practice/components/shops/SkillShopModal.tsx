"use client";

/**
 * 스킬 상점 모달
 * 스킬 레벨 업그레이드
 */

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  usePlayerHeroStore,
  getHeroByClass,
  getSkillUpgradeCost,
  getNextLevelInfo,
} from "@/lib/playerHero";

interface SkillShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  gold: number;
  onSpendGold: (amount: number) => boolean;
}

const SKILL_KEYS = ["Q", "W", "E"] as const;

const TIER_COLORS = {
  1: { bg: "bg-emerald-500/20", text: "text-emerald-400", border: "border-emerald-500/50" },
  2: { bg: "bg-amber-500/20", text: "text-amber-400", border: "border-amber-500/50" },
  3: { bg: "bg-purple-500/20", text: "text-purple-400", border: "border-purple-500/50" },
};

export function SkillShopModal({
  isOpen,
  onClose,
  gold,
  onSpendGold,
}: SkillShopModalProps) {
  const heroClass = usePlayerHeroStore((s) => s.heroClass);
  const skillLevels = usePlayerHeroStore((s) => s.skillLevels);
  const upgradeSkill = usePlayerHeroStore((s) => s.upgradeSkill);

  const heroDef = heroClass ? getHeroByClass(heroClass) : null;

  // ESC 키로 닫기
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleUpgrade = (key: "Q" | "W" | "E") => {
    const result = upgradeSkill(key, gold, onSpendGold);
    if (!result.success) {
      console.log("[SkillShop] Upgrade failed:", result.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 배경 오버레이 */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* 모달 컨텐츠 */}
      <div className="relative z-10 w-full max-w-lg mx-4 max-h-[85vh] overflow-hidden rounded-xl border border-purple-500/50 bg-card shadow-2xl">
        {/* 헤더 */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-gradient-to-r from-purple-900/20 to-violet-900/20">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚡</span>
            <div>
              <h2 className="text-lg font-bold text-foreground">스킬 강화소</h2>
              <p className="text-xs text-muted-foreground">스킬 레벨을 올려 데미지를 강화하세요</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 font-bold">
              💰 {gold.toLocaleString()}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground"
            >
              ✕
            </Button>
          </div>
        </div>

        {/* 스킬 목록 */}
        <div className="p-4 space-y-4 overflow-y-auto max-h-[calc(85vh-140px)]">
          {!heroDef ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>영웅을 먼저 선택해주세요</p>
            </div>
          ) : (
            <>
              {/* 영웅 정보 */}
              <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 border border-border">
                <span className="text-2xl">{heroDef.icon}</span>
                <div>
                  <p className="font-semibold text-foreground">{heroDef.name}</p>
                  <p className="text-xs text-muted-foreground">{heroDef.description}</p>
                </div>
              </div>

              {/* 가격 티어 안내 */}
              <div className="p-3 rounded-lg bg-secondary/30 border border-border">
                <p className="text-xs font-medium text-muted-foreground mb-2">레벨업 비용</p>
                <div className="flex gap-2 text-xs">
                  <span className={`px-2 py-1 rounded ${TIER_COLORS[1].bg} ${TIER_COLORS[1].text}`}>
                    Lv 1-9: 10,000G
                  </span>
                  <span className={`px-2 py-1 rounded ${TIER_COLORS[2].bg} ${TIER_COLORS[2].text}`}>
                    Lv 10-19: 20,000G
                  </span>
                  <span className={`px-2 py-1 rounded ${TIER_COLORS[3].bg} ${TIER_COLORS[3].text}`}>
                    Lv 20+: 30,000G
                  </span>
                </div>
              </div>

              {/* 스킬 카드 */}
              {SKILL_KEYS.map((key, idx) => {
                const skill = heroDef.skills[idx];
                const levelState = skillLevels[key];
                const currentLevel = levelState.level;
                const nextInfo = getNextLevelInfo(currentLevel, skill.damage || 0);
                const cost = getSkillUpgradeCost(currentLevel);
                const canAfford = gold >= cost;
                const tierColors = TIER_COLORS[nextInfo.tier as 1 | 2 | 3];

                return (
                  <div
                    key={key}
                    className={`p-4 rounded-lg border ${tierColors.border} bg-secondary/30`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className={`w-8 h-8 flex items-center justify-center rounded-lg font-bold ${tierColors.bg} ${tierColors.text}`}>
                          {key}
                        </span>
                        <div>
                          <p className="font-semibold text-foreground">{skill.name}</p>
                          <p className="text-xs text-muted-foreground">{skill.description}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-lg font-bold ${tierColors.text}`}>
                          Lv.{currentLevel}
                        </span>
                      </div>
                    </div>

                    {/* 스탯 정보 */}
                    <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                      <div className="p-2 rounded bg-secondary/50">
                        <span className="text-muted-foreground">기본 데미지:</span>{" "}
                        <span className="text-foreground font-mono">{skill.damage || "-"}</span>
                      </div>
                      <div className="p-2 rounded bg-secondary/50">
                        <span className="text-muted-foreground">현재 배율:</span>{" "}
                        <span className="text-foreground font-mono">{nextInfo.currentMultiplier}%</span>
                      </div>
                      <div className="p-2 rounded bg-secondary/50">
                        <span className="text-muted-foreground">총 투자:</span>{" "}
                        <span className="text-amber-400 font-mono">{levelState.totalInvested.toLocaleString()}G</span>
                      </div>
                      <div className="p-2 rounded bg-secondary/50">
                        <span className="text-muted-foreground">다음 배율:</span>{" "}
                        <span className="text-green-400 font-mono">{nextInfo.nextMultiplier}%</span>
                      </div>
                    </div>

                    {/* 업그레이드 버튼 */}
                    <Button
                      className="w-full"
                      variant={canAfford ? "primary" : "secondary"}
                      disabled={!canAfford}
                      onClick={() => handleUpgrade(key)}
                    >
                      <span className="mr-2">⬆️</span>
                      레벨업 ({cost.toLocaleString()}G)
                      {skill.damage && (
                        <span className="ml-2 text-xs opacity-80">
                          (+{nextInfo.damageIncrease} 데미지)
                        </span>
                      )}
                    </Button>
                  </div>
                );
              })}

              {/* 쿨다운 정보 */}
              <div className="p-3 rounded-lg bg-blue-900/20 border border-blue-500/30">
                <p className="text-xs text-blue-300">
                  💡 스킬 레벨이 높아질수록 데미지 배율이 증가합니다.
                  레벨 10 이상부터는 비용이 증가하지만, 더 큰 배율 증가를 얻습니다.
                </p>
              </div>
            </>
          )}
        </div>

        {/* 푸터 */}
        <div className="p-3 border-t border-border bg-secondary/30 text-center">
          <p className="text-xs text-muted-foreground">
            ESC 또는 배경 클릭으로 닫기
          </p>
        </div>
      </div>
    </div>
  );
}
