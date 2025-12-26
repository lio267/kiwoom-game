"use client";

/**
 * 현재 활성화된 버프 효과 표시
 */

import { useEffect, useState } from "react";
import { useModifierStore, useHeroStore, getHeroById } from "@/lib/gacha";
import type { ModifierTarget } from "@/lib/gacha";

const TARGET_LABELS: Record<ModifierTarget, string> = {
  tower_damage: "공격력",
  tower_attack_speed: "공격속도",
  tower_range: "사거리",
  enemy_speed: "적 속도",
  gold_reward: "골드",
  maintenance_cost: "유지비",
  core_hp_regen: "HP회복",
};

const TARGET_COLORS: Record<ModifierTarget, string> = {
  tower_damage: "text-red-400",
  tower_attack_speed: "text-yellow-400",
  tower_range: "text-blue-400",
  enemy_speed: "text-purple-400",
  gold_reward: "text-amber-400",
  maintenance_cost: "text-green-400",
  core_hp_regen: "text-pink-400",
};

interface ActiveBuff {
  id: string;
  target: ModifierTarget;
  value: number;
  remainingMs: number;
  source: string;
}

export function BuffDisplay() {
  const timedModifiers = useModifierStore((s) => s.timedModifiers);
  const deck = useHeroStore((s) => s.deck);
  const [now, setNow] = useState(Date.now());

  // 매 100ms마다 업데이트
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(interval);
  }, []);

  // 활성 버프 계산
  const activeBuffs: ActiveBuff[] = timedModifiers
    .filter((tm) => tm.expiresAt > now)
    .map((tm) => ({
      id: tm.id,
      target: tm.modifier.target,
      value: tm.modifier.value,
      remainingMs: tm.expiresAt - now,
      source: tm.source,
    }));

  // 패시브 효과 계산
  const passiveEffects: { target: ModifierTarget; value: number; heroIcon: string }[] = [];
  for (const slot of deck) {
    if (!slot.heroId) continue;
    const hero = getHeroById(slot.heroId);
    if (!hero) continue;

    for (const mod of hero.passiveSkill.modifiers) {
      passiveEffects.push({
        target: mod.target,
        value: mod.value,
        heroIcon: hero.icon,
      });
    }
  }

  // 아무 효과도 없으면 표시 안함
  if (activeBuffs.length === 0 && passiveEffects.length === 0) return null;

  const formatValue = (target: ModifierTarget, value: number): string => {
    if (target === "enemy_speed" || target === "maintenance_cost") {
      // 감소 효과
      const percent = Math.round((1 - value) * 100);
      return percent > 0 ? `-${percent}%` : `+${Math.abs(percent)}%`;
    }
    // 증가 효과
    const percent = Math.round((value - 1) * 100);
    return percent >= 0 ? `+${percent}%` : `${percent}%`;
  };

  return (
    <div className="flex flex-wrap gap-1 justify-center">
      {/* 패시브 효과 */}
      {passiveEffects.map((effect, i) => (
        <div
          key={`passive-${i}`}
          className={`flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary/80 text-xs ${TARGET_COLORS[effect.target]}`}
        >
          <span>{effect.heroIcon}</span>
          <span>{TARGET_LABELS[effect.target]}</span>
          <span className="font-bold">{formatValue(effect.target, effect.value)}</span>
        </div>
      ))}

      {/* 임시 버프 (스킬 효과) */}
      {activeBuffs.map((buff) => {
        const remainingSec = Math.ceil(buff.remainingMs / 1000);
        return (
          <div
            key={buff.id}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/80 text-xs text-primary-foreground animate-pulse`}
          >
            <span>{TARGET_LABELS[buff.target]}</span>
            <span className="font-bold">{formatValue(buff.target, buff.value)}</span>
            <span className="text-[10px] opacity-70">({remainingSec}s)</span>
          </div>
        );
      })}
    </div>
  );
}
