"use client";

/**
 * 스틱맨 탭 - 스틱맨 제어
 */

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  summonNow,
  killNow,
  resetCooldown,
  upgradeAttack,
  maxUpgrade,
  setUpgradeLevel,
  getStickmanDebugState,
  getStickmanStatus,
  healActive,
  resetStats,
} from "../../adapters/stickmanAdapter";
import { useStickmanStore } from "@/lib/stickman/stores/stickmanStore";

export function StickmanTab() {
  // 상태 구독
  const activeStickman = useStickmanStore((s) => s.activeStickman);
  const upgradeLevel = useStickmanStore((s) => s.upgradeLevel);
  const totalKills = useStickmanStore((s) => s.totalKills);
  const totalDamageDealt = useStickmanStore((s) => s.totalDamageDealt);

  const status = getStickmanStatus();
  const debug = getStickmanDebugState();

  const statusColor = {
    active: "bg-green-600",
    dead: "bg-red-600",
    cooldown: "bg-yellow-600",
    ready: "bg-blue-600",
  }[status];

  const statusText = {
    active: "활성",
    dead: "사망",
    cooldown: "쿨다운",
    ready: "대기",
  }[status];

  return (
    <div className="space-y-4">
      {/* 상태 요약 */}
      <div className="p-4 rounded-lg border border-border bg-secondary/30">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚔️</span>
            <div>
              <h3 className="font-semibold text-foreground">스틱맨</h3>
              <p className="text-sm text-muted-foreground">
                {debug.upgradeName} (Lv.{upgradeLevel})
              </p>
            </div>
          </div>
          <Badge className={statusColor}>{statusText}</Badge>
        </div>

        {/* 활성 상태 정보 */}
        {debug.hasActive && (
          <div className="grid grid-cols-3 gap-4 p-3 rounded bg-secondary/50 mb-4">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">HP</p>
              <p className="font-bold text-lg text-red-400">
                {debug.hp}/{debug.maxHp}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">공격력</p>
              <p className="font-bold text-lg text-orange-400">{debug.damage}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">상태</p>
              <p className="font-bold text-lg">{debug.state}</p>
            </div>
          </div>
        )}

        {/* 쿨다운 표시 */}
        {status === "cooldown" && (
          <div className="p-3 rounded bg-yellow-900/30 border border-yellow-600/50 mb-4">
            <p className="text-sm text-yellow-400">
              쿨다운: {Math.ceil(debug.cooldownRemaining / 1000)}초 남음
            </p>
          </div>
        )}

        {/* 소환/처치 버튼 */}
        <div className="flex gap-2 mb-4">
          <Button
            size="sm"
            variant="outline"
            onClick={summonNow}
            disabled={debug.hasActive}
            className="flex-1"
          >
            즉시 소환
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={killNow}
            disabled={!debug.hasActive}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white border-red-600"
          >
            즉시 사망
          </Button>
          <Button size="sm" variant="outline" onClick={resetCooldown}>
            쿨다운 초기화
          </Button>
        </div>

        {/* 활성 스틱맨 회복 */}
        {debug.hasActive && (
          <Button
            size="sm"
            variant="outline"
            onClick={healActive}
            className="w-full mb-4"
          >
            체력 완전 회복
          </Button>
        )}
      </div>

      {/* 업그레이드 */}
      <div className="p-4 rounded-lg border border-border bg-secondary/30">
        <h3 className="font-semibold text-foreground mb-3">업그레이드</h3>

        <div className="flex gap-2 mb-3">
          {[0, 1, 2, 3].map((level) => (
            <Button
              key={level}
              size="sm"
              variant={upgradeLevel === level ? "primary" : "outline"}
              onClick={() => setUpgradeLevel(level as 0 | 1 | 2 | 3)}
              className="flex-1"
            >
              Lv.{level}
            </Button>
          ))}
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={upgradeAttack}
            disabled={upgradeLevel >= 3}
            className="flex-1"
          >
            +1 레벨
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={maxUpgrade}
            disabled={upgradeLevel >= 3}
            className="flex-1"
          >
            Max 레벨
          </Button>
        </div>
      </div>

      {/* 통계 */}
      <div className="p-4 rounded-lg border border-border bg-secondary/30">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-foreground">통계</h3>
          <Button size="sm" variant="ghost" onClick={resetStats}>
            초기화
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 rounded bg-secondary/50">
            <p className="text-xs text-muted-foreground">총 처치</p>
            <p className="font-bold text-xl text-green-400">{totalKills}</p>
          </div>
          <div className="text-center p-3 rounded bg-secondary/50">
            <p className="text-xs text-muted-foreground">총 데미지</p>
            <p className="font-bold text-xl text-red-400">{totalDamageDealt}</p>
          </div>
        </div>
      </div>

      {/* 디버그 정보 */}
      {debug.hasActive && (
        <div className="p-4 rounded-lg border border-border bg-secondary/30">
          <h3 className="font-semibold text-foreground mb-3">디버그 정보</h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-muted-foreground">위치:</span>{" "}
              ({debug.x}, {debug.y})
            </div>
            <div>
              <span className="text-muted-foreground">웨이포인트:</span>{" "}
              {debug.waypointIndex}
            </div>
            <div>
              <span className="text-muted-foreground">타겟:</span>{" "}
              {debug.targetEnemyId || "없음"}
            </div>
            <div>
              <span className="text-muted-foreground">스윙:</span>{" "}
              {debug.isSwinging
                ? `${Math.floor((debug.swingProgress ?? 0) * 100)}%`
                : "대기"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
