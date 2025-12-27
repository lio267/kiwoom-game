"use client";

/**
 * 스틱맨 패널
 *
 * 스틱맨 소환, 업그레이드, 상태 표시
 */

import { useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  useStickmanStore,
  STICKMAN_UPGRADES,
  type StickmanUpgradeLevel,
} from "@/lib/stickman";
import { useCardStore, getCurrentModifiers } from "@/lib/strategy-cards";
import { cn } from "@/lib/utils";

interface StickmanPanelProps {
  gold: number;
  onSpendGold: (amount: number) => boolean;
  waypoints: { x: number; y: number }[];
  phase: "idle" | "prep" | "combat" | "gameover";
}

export function StickmanPanel({
  gold,
  onSpendGold,
  waypoints,
  phase,
}: StickmanPanelProps) {
  const activeStickman = useStickmanStore((s) => s.activeStickman);
  const upgradeLevel = useStickmanStore((s) => s.upgradeLevel);
  const totalKills = useStickmanStore((s) => s.totalKills);
  const totalDamageDealt = useStickmanStore((s) => s.totalDamageDealt);

  const canSummon = useStickmanStore((s) => s.canSummon);
  const summon = useStickmanStore((s) => s.summon);
  const canUpgrade = useStickmanStore((s) => s.canUpgrade);
  const upgrade = useStickmanStore((s) => s.upgrade);
  const getComputedStats = useStickmanStore((s) => s.getComputedStats);
  const getStatus = useStickmanStore((s) => s.getStatus);
  const getCooldownRemaining = useStickmanStore((s) => s.getCooldownRemaining);

  // 카드 모디파이어 - equippedCards 변경 시에만 재계산
  const equippedCards = useCardStore((s) => s.equippedCards);
  const stickmanModifiers = useMemo(() => {
    const mods = getCurrentModifiers();
    return {
      damagePct: mods.stickmanDamagePct,
      hpPct: mods.stickmanHpPct,
      cooldownPct: mods.stickmanCooldownPct,
    };
  }, [equippedCards]);

  const status = getStatus();
  const cooldownRemaining = getCooldownRemaining();
  const stats = getComputedStats(stickmanModifiers);
  const currentUpgrade = STICKMAN_UPGRADES[upgradeLevel];
  const upgradeInfo = canUpgrade(gold);

  const handleSummon = useCallback(() => {
    if (canSummon() && waypoints.length > 0) {
      summon(waypoints, stickmanModifiers);
    }
  }, [canSummon, summon, waypoints, stickmanModifiers]);

  const handleUpgrade = useCallback(() => {
    if (upgradeInfo.can && onSpendGold(upgradeInfo.cost)) {
      upgrade();
    }
  }, [upgradeInfo, onSpendGold, upgrade]);

  // 게임 시작 전에는 표시하지 않음
  if (phase === "idle" || phase === "gameover") {
    return null;
  }

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <span className="text-lg">⚔️</span>
          스틱맨
        </h3>
        <span className="text-xs text-muted-foreground">
          {currentUpgrade.name} (Lv.{upgradeLevel})
        </span>
      </div>

      {/* 상태 표시 */}
      <div className="flex items-center justify-between p-2 rounded-lg bg-secondary/50">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "w-3 h-3 rounded-full",
              status === "active"
                ? "bg-emerald-500"
                : status === "ready"
                  ? "bg-blue-500"
                  : "bg-gray-500"
            )}
          />
          <span className="text-sm">
            {status === "active" && activeStickman && (
              <>
                HP: {activeStickman.hp}/{activeStickman.maxHp}
              </>
            )}
            {status === "ready" && "소환 대기"}
            {(status === "dead" || status === "cooldown") && (
              <>
                쿨다운: {Math.ceil(cooldownRemaining / 1000)}초
              </>
            )}
          </span>
        </div>

        {/* 소환 버튼 */}
        {(status === "ready" || status === "cooldown" || status === "dead") && (
          <Button
            size="sm"
            variant="outline"
            onClick={handleSummon}
            disabled={!canSummon() || phase !== "combat"}
            className="h-7 text-xs"
          >
            소환
          </Button>
        )}
      </div>

      {/* 스탯 */}
      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="text-center p-2 rounded bg-secondary/50">
          <p className="text-muted-foreground">공격력</p>
          <p className="font-bold text-foreground">{stats.damage}</p>
        </div>
        <div className="text-center p-2 rounded bg-secondary/50">
          <p className="text-muted-foreground">체력</p>
          <p className="font-bold text-foreground">{stats.hp}</p>
        </div>
        <div className="text-center p-2 rounded bg-secondary/50">
          <p className="text-muted-foreground">쿨다운</p>
          <p className="font-bold text-foreground">
            {Math.floor(stats.cooldown / 1000)}초
          </p>
        </div>
      </div>

      {/* 업그레이드 */}
      {upgradeLevel < 3 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              다음: {STICKMAN_UPGRADES[(upgradeLevel + 1) as StickmanUpgradeLevel].name}
            </span>
            <span className="text-muted-foreground">
              {STICKMAN_UPGRADES[(upgradeLevel + 1) as StickmanUpgradeLevel].description}
            </span>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={handleUpgrade}
            disabled={!upgradeInfo.can}
            className="w-full h-7 text-xs"
          >
            업그레이드 (💰 {upgradeInfo.cost})
          </Button>
        </div>
      )}

      {upgradeLevel >= 3 && (
        <div className="text-xs text-center text-amber-400">
          ✨ 최대 레벨 달성!
        </div>
      )}

      {/* 통계 */}
      {(totalKills > 0 || totalDamageDealt > 0) && (
        <div className="pt-2 border-t border-border text-xs text-muted-foreground flex justify-between">
          <span>처치: {totalKills}</span>
          <span>누적 데미지: {totalDamageDealt}</span>
        </div>
      )}
    </div>
  );
}
