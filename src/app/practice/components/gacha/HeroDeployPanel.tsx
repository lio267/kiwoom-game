"use client";

/**
 * 영웅 배치 패널
 *
 * 덱에 편성된 영웅을 맵에 배치하거나 회수하는 UI
 */

import { useState, useCallback } from "react";
import {
  useHeroStore,
  getDeployableHeroes,
  MAX_DEPLOYED_HEROES,
  RARITY_CONFIG,
  type DeployedHero,
} from "@/lib/gacha";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface HeroDeployPanelProps {
  /** 현재 게임 페이즈 */
  phase: "idle" | "prep" | "combat" | "gameover";
  /** 선택된 타워 슬롯 ID */
  selectedSlotId: string | null;
  /** 슬롯 위치 정보 */
  getSlotPosition: (slotId: string) => { x: number; y: number } | null;
  /** 배치 완료 콜백 */
  onDeployComplete?: () => void;
}

interface DeployableHeroInfo {
  heroId: string;
  slotIndex: number;
  name: string;
  icon: string;
  grade: string;
  damage: number;
  attackSpeed: number;
  range: number;
  critChance: number;
  dps: number;
}

export function HeroDeployPanel({
  phase,
  selectedSlotId,
  getSlotPosition,
  onDeployComplete,
}: HeroDeployPanelProps) {
  const { deck, deployedHeroes, deployHero, recallHero, canDeployHero } = useHeroStore();
  const [selectedHeroId, setSelectedHeroId] = useState<string | null>(null);

  // 배치 가능한 영웅 목록
  const deployableHeroes = getDeployableHeroes().map((h) => ({
    heroId: h.heroId,
    slotIndex: h.slotIndex,
    name: h.def.name,
    icon: h.def.icon,
    grade: h.def.grade,
    damage: h.stats.damage,
    attackSpeed: h.stats.attackSpeed,
    range: h.stats.range,
    critChance: h.stats.critChance,
    dps: h.stats.estimatedDps,
  }));

  // 영웅 배치 처리
  const handleDeploy = useCallback(() => {
    if (!selectedHeroId || !selectedSlotId) return;

    const pos = getSlotPosition(selectedSlotId);
    if (!pos) return;

    const result = deployHero(selectedHeroId, pos.x, pos.y, selectedSlotId);
    if (result) {
      setSelectedHeroId(null);
      onDeployComplete?.();
    }
  }, [selectedHeroId, selectedSlotId, getSlotPosition, deployHero, onDeployComplete]);

  // 영웅 회수 처리
  const handleRecall = useCallback(
    (instanceId: string) => {
      recallHero(instanceId);
    },
    [recallHero]
  );

  // 배치 불가능한 상태 체크
  const canDeploy = phase === "prep" || phase === "combat";
  const isMaxDeployed = deployedHeroes.length >= MAX_DEPLOYED_HEROES;

  if (phase === "idle" || phase === "gameover") {
    return null;
  }

  return (
    <div className="bg-card border border-border rounded-lg p-3 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">
          영웅 배치
        </h3>
        <span className="text-xs text-muted-foreground">
          {deployedHeroes.length}/{MAX_DEPLOYED_HEROES}
        </span>
      </div>

      {/* 배치된 영웅 목록 */}
      {deployedHeroes.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">배치됨:</p>
          {deployedHeroes.map((hero) => {
            const heroData = useHeroStore.getState().getHeroWithStats(hero.heroId);
            if (!heroData) return null;

            const gradeConfig = RARITY_CONFIG[heroData.def.grade];

            return (
              <div
                key={hero.instanceId}
                className={cn(
                  "flex items-center justify-between p-2 rounded border",
                  gradeConfig.bgColor
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{heroData.def.icon}</span>
                  <div>
                    <p className={cn("text-xs font-medium", gradeConfig.color)}>
                      {heroData.def.name}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      DMG: {hero.computedStats.damage} | DPS: {hero.computedStats.estimatedDps}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  onClick={() => handleRecall(hero.instanceId)}
                >
                  회수
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {/* 배치 가능한 영웅 목록 */}
      {deployableHeroes.length > 0 && !isMaxDeployed && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">배치 가능:</p>
          {deployableHeroes.map((hero) => {
            const gradeConfig = RARITY_CONFIG[hero.grade as keyof typeof RARITY_CONFIG];
            const isSelected = selectedHeroId === hero.heroId;

            return (
              <button
                key={hero.heroId}
                onClick={() => setSelectedHeroId(isSelected ? null : hero.heroId)}
                className={cn(
                  "w-full flex items-center justify-between p-2 rounded border transition-colors",
                  isSelected
                    ? "border-primary bg-primary/10"
                    : gradeConfig.bgColor + " hover:bg-secondary/50"
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{hero.icon}</span>
                  <div className="text-left">
                    <p className={cn("text-xs font-medium", gradeConfig.color)}>
                      {hero.name}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      DMG: {hero.damage} | SPD: {(1000 / hero.attackSpeed).toFixed(1)}/s
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">
                    DPS: {hero.dps}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    CRIT: {(hero.critChance * 100).toFixed(0)}%
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* 배치 버튼 */}
      {selectedHeroId && selectedSlotId && canDeploy && (
        <Button
          variant="primary"
          size="sm"
          className="w-full"
          onClick={handleDeploy}
        >
          선택한 슬롯에 배치
        </Button>
      )}

      {/* 안내 메시지 */}
      {!selectedSlotId && selectedHeroId && (
        <p className="text-xs text-center text-muted-foreground">
          맵에서 빈 슬롯을 클릭하세요
        </p>
      )}

      {isMaxDeployed && deployableHeroes.length > 0 && (
        <p className="text-xs text-center text-amber-500">
          최대 {MAX_DEPLOYED_HEROES}명까지 배치 가능
        </p>
      )}

      {deployableHeroes.length === 0 && deployedHeroes.length === 0 && (
        <p className="text-xs text-center text-muted-foreground">
          덱에 영웅을 편성하세요
        </p>
      )}
    </div>
  );
}

/**
 * 배치된 영웅 간단 표시 (게임 UI용)
 */
export function DeployedHeroIndicator({ hero }: { hero: DeployedHero }) {
  const heroData = useHeroStore.getState().getHeroWithStats(hero.heroId);
  if (!heroData) return null;

  const gradeConfig = RARITY_CONFIG[heroData.def.grade];

  return (
    <div
      className={cn(
        "absolute transform -translate-x-1/2 -translate-y-1/2",
        "w-10 h-10 rounded-full border-2 flex items-center justify-center",
        "bg-background/90 shadow-lg",
        gradeConfig.bgColor
      )}
      style={{ left: hero.x, top: hero.y }}
    >
      <span className="text-xl">{heroData.def.icon}</span>
    </div>
  );
}
