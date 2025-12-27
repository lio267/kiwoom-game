"use client";

/**
 * 유지비 카드 - 현재 예상 유지비 표시
 * 11웨이브 이후부터 실제 적용
 */

import { useMemo } from "react";
import { useHeroStore, getHeroById, MAINTENANCE_CONFIG } from "@/lib/gacha";
import type { MaintenanceResult, HeroGrade } from "@/lib/gacha";

interface MaintenanceCardProps {
  wave: number;
  towerCount: number;
  waveMaintenanceModifier: number;
  gold: number;
  maintenanceHistory: MaintenanceResult[];
}

export function MaintenanceCard({
  wave,
  towerCount,
  waveMaintenanceModifier,
  gold,
  maintenanceHistory,
}: MaintenanceCardProps) {
  const deck = useHeroStore((s) => s.deck);
  const ownedHeroes = useHeroStore((s) => s.ownedHeroes);

  // 유지비 계산
  const maintenanceInfo = useMemo(() => {
    // 덱 영웅 수 계산
    const deckHeroes = deck
      .filter((slot) => slot.heroId !== null)
      .map((slot) => {
        const heroDef = getHeroById(slot.heroId!);
        const owned = ownedHeroes.find((h) => h.heroId === slot.heroId);
        return heroDef ? { ...heroDef, stars: owned?.stars ?? 1 } : null;
      })
      .filter(Boolean) as Array<{ grade: HeroGrade; stars: number }>;

    // 기본 유지비
    const towerCost = towerCount * MAINTENANCE_CONFIG.towerCostPerUnit;
    const heroCost = deckHeroes.length * MAINTENANCE_CONFIG.heroCostPerUnit;
    const baseCost = towerCost + heroCost;

    // 등급 가중치
    const gradeBonus = deckHeroes.reduce((sum, hero) => {
      return sum + MAINTENANCE_CONFIG.gradeWeights[hero.grade];
    }, 0);

    // 현재는 아이템/모디파이어 없음
    const flatDelta = 0;
    const multiplier = waveMaintenanceModifier;

    // 최종 유지비
    const finalCost = Math.max(
      0,
      Math.floor((baseCost + gradeBonus + flatDelta) * multiplier)
    );

    // 11웨이브 미만이면 유지비 없음
    const isActive = wave >= MAINTENANCE_CONFIG.startWave;

    return {
      baseCost,
      towerCost,
      heroCost,
      gradeBonus,
      flatDelta,
      multiplier,
      finalCost,
      isActive,
      deckHeroCount: deckHeroes.length,
    };
  }, [deck, ownedHeroes, towerCount, waveMaintenanceModifier, wave]);

  const canAfford = gold >= maintenanceInfo.finalCost;
  const deficit = maintenanceInfo.finalCost - gold;
  const hpDamage = deficit > 0 ? Math.max(1, Math.ceil(deficit / 10)) : 0;

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">유지비</h3>
        {!maintenanceInfo.isActive ? (
          <span className="px-2 py-0.5 rounded text-xs font-medium bg-secondary text-muted-foreground">
            {MAINTENANCE_CONFIG.startWave}웨이브부터 적용
          </span>
        ) : (
          <span
            className={`px-2 py-0.5 rounded text-xs font-medium ${
              canAfford
                ? "bg-green-500/20 text-green-400"
                : "bg-red-500/20 text-red-400"
            }`}
          >
            {canAfford ? "지불 가능" : "부족!"}
          </span>
        )}
      </div>

      {/* 유지비 내역 */}
      <div className="space-y-1.5 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <span>타워 ({towerCount}개 × {MAINTENANCE_CONFIG.towerCostPerUnit})</span>
          <span>{maintenanceInfo.towerCost}</span>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <span>덱 영웅 ({maintenanceInfo.deckHeroCount}명 × {MAINTENANCE_CONFIG.heroCostPerUnit})</span>
          <span>{maintenanceInfo.heroCost}</span>
        </div>
        {maintenanceInfo.gradeBonus > 0 && (
          <div className="flex justify-between text-muted-foreground">
            <span>등급 가중치</span>
            <span>+{maintenanceInfo.gradeBonus}</span>
          </div>
        )}
        {maintenanceInfo.multiplier !== 1 && (
          <div className="flex justify-between text-amber-400">
            <span>시장 상황 배율</span>
            <span>×{maintenanceInfo.multiplier.toFixed(1)}</span>
          </div>
        )}
        <div className="border-t border-border pt-1.5 flex justify-between font-bold">
          <span className="text-foreground">예상 유지비</span>
          <span
            className={
              maintenanceInfo.isActive
                ? canAfford
                  ? "text-foreground"
                  : "text-red-400"
                : "text-muted-foreground"
            }
          >
            {maintenanceInfo.isActive ? maintenanceInfo.finalCost : 0} 골드
          </span>
        </div>
      </div>

      {/* 패널티 경고 */}
      {maintenanceInfo.isActive && !canAfford && (
        <div className="p-2 rounded-lg bg-red-500/20 text-xs text-red-300">
          <p className="font-medium">⚠️ 유지비 부족 패널티</p>
          <p className="mt-1">
            미납 {deficit} 골드 → HP {hpDamage} 손실 예상
          </p>
        </div>
      )}

      {/* 적용 예정 안내 */}
      {!maintenanceInfo.isActive && wave < MAINTENANCE_CONFIG.startWave && (
        <div className="p-2 rounded-lg bg-secondary/50 text-xs text-muted-foreground">
          <p>
            웨이브 {MAINTENANCE_CONFIG.startWave}부터 유지비가 적용됩니다.
            <br />
            현재: 웨이브 {wave} ({MAINTENANCE_CONFIG.startWave - wave}웨이브 후
            적용)
          </p>
        </div>
      )}

      {/* 최근 유지비 정산 기록 */}
      {maintenanceHistory.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">최근 정산 기록</p>
          <div className="space-y-1">
            {maintenanceHistory.slice(0, 3).map((record, i) => (
              <div
                key={i}
                className={`flex justify-between text-xs px-2 py-1 rounded ${
                  record.unpaid > 0
                    ? "bg-red-500/10 text-red-300"
                    : "bg-secondary/30 text-muted-foreground"
                }`}
              >
                <span>Wave {record.waveNumber}</span>
                <span>
                  {record.paid}골드
                  {record.unpaid > 0 && (
                    <span className="text-red-400 ml-1">
                      (미납 {record.unpaid}, HP-{record.hpDamage})
                    </span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
