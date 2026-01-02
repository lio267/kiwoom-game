"use client";

/**
 * 스탯 패널
 *
 * Space 키로 열고 닫기
 * 영웅의 현재 스탯과 레벨 보너스 표시
 */

import { useEffect, useCallback } from "react";
import { usePlayerHeroStore } from "@/lib/playerHero";
import { getHeroByClass } from "@/lib/playerHero/data";
import { getRequiredExp } from "@/lib/playerHero/levelSystem";

interface StatsPanelProps {
  open: boolean;
  onClose: () => void;
}

export function StatsPanel({ open, onClose }: StatsPanelProps) {
  const heroClass = usePlayerHeroStore((s) => s.heroClass);
  const level = usePlayerHeroStore((s) => s.level);
  const exp = usePlayerHeroStore((s) => s.exp);
  const hp = usePlayerHeroStore((s) => s.hp);
  const maxHp = usePlayerHeroStore((s) => s.maxHp);
  const getLevelBonusStats = usePlayerHeroStore((s) => s.getLevelBonusStats);

  // Space/Escape로 닫기
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (open && (e.code === "Space" || e.code === "Escape")) {
        e.preventDefault();
        onClose();
      }
    },
    [open, onClose]
  );

  useEffect(() => {
    if (open) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [open, handleKeyDown]);

  if (!open || !heroClass) return null;

  const hero = getHeroByClass(heroClass);
  const levelBonus = getLevelBonusStats();
  const requiredExp = getRequiredExp(level);
  const expProgress = Math.min(exp / requiredExp, 1);
  const isMaxLevel = level >= 255;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 배경 오버레이 */}
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
      />

      {/* 패널 */}
      <div
        className="relative w-[400px] rounded-lg overflow-hidden shadow-2xl"
        style={{
          background: "linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)",
          border: `3px solid ${hero?.color || "#4a5568"}`,
          fontFamily: '"Press Start 2P", "DungGeunMo", monospace',
        }}
      >
        {/* 헤더 */}
        <div
          className="py-3 px-4 flex items-center gap-3"
          style={{
            background: `linear-gradient(90deg, ${hero?.color}40 0%, transparent 100%)`,
            borderBottom: `2px solid ${hero?.color}60`,
          }}
        >
          <span className="text-3xl">{hero?.icon || "⚔️"}</span>
          <div>
            <div
              className="text-lg font-bold"
              style={{ color: hero?.color || "#fff" }}
            >
              {hero?.name || "영웅"}
            </div>
            <div className="text-xs text-gray-400">{hero?.nameEn}</div>
          </div>
          <div className="ml-auto text-right">
            <div
              className="text-xl font-bold"
              style={{ color: "#4ade80" }}
            >
              Lv.{level}
            </div>
            {level % 10 === 0 && level > 0 && (
              <div className="text-[8px]" style={{ color: "#FFD700" }}>
                ★ MILESTONE
              </div>
            )}
          </div>
        </div>

        {/* EXP 바 */}
        <div className="px-4 py-2" style={{ background: "rgba(0,0,0,0.3)" }}>
          <div className="flex items-center justify-between text-[10px] text-gray-400 mb-1">
            <span>EXP</span>
            <span>
              {isMaxLevel ? "MAX" : `${exp} / ${requiredExp}`}
            </span>
          </div>
          <div
            className="h-3 rounded overflow-hidden"
            style={{
              background: "#1a1a2e",
              border: "1px solid #4a5568",
            }}
          >
            <div
              className="h-full transition-all duration-300"
              style={{
                width: isMaxLevel ? "100%" : `${expProgress * 100}%`,
                background: isMaxLevel
                  ? "linear-gradient(90deg, #FFD700, #FFA500)"
                  : "linear-gradient(90deg, #3b82f6, #60a5fa)",
              }}
            />
          </div>
        </div>

        {/* 스탯 영역 */}
        <div className="p-4 space-y-3">
          {/* HP */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 flex items-center gap-2">
              <span>❤️</span> HP
            </span>
            <div className="text-right">
              <span className="text-sm font-bold text-green-400">
                {hp} / {maxHp}
              </span>
              {levelBonus.bonusHp > 0 && (
                <span className="text-[10px] text-green-300 ml-2">
                  (+{levelBonus.bonusHp})
                </span>
              )}
            </div>
          </div>

          {/* 공격력 */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 flex items-center gap-2">
              <span>⚔️</span> ATK
            </span>
            <div className="text-right">
              <span className="text-sm font-bold text-red-400">
                {(hero?.baseDamage || 0) + levelBonus.bonusAtk}
              </span>
              {levelBonus.bonusAtk > 0 && (
                <span className="text-[10px] text-red-300 ml-2">
                  (+{levelBonus.bonusAtk})
                </span>
              )}
            </div>
          </div>

          {/* 스킬 데미지 */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 flex items-center gap-2">
              <span>✨</span> SKILL DMG
            </span>
            <div className="text-right">
              <span className="text-sm font-bold text-purple-400">
                +{levelBonus.skillDmgBonus.toFixed(1)}%
              </span>
            </div>
          </div>

          {/* 공격 속도 (궁수) */}
          {levelBonus.atkSpeedBonus > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 flex items-center gap-2">
                <span>⚡</span> ATK SPEED
              </span>
              <div className="text-right">
                <span className="text-sm font-bold text-blue-400">
                  -{levelBonus.atkSpeedBonus}ms
                </span>
              </div>
            </div>
          )}

          {/* 치명타 확률 (궁수) */}
          {levelBonus.critChance > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 flex items-center gap-2">
                <span>💥</span> CRIT CHANCE
              </span>
              <div className="text-right">
                <span className="text-sm font-bold text-yellow-400">
                  +{levelBonus.critChance.toFixed(1)}%
                </span>
              </div>
            </div>
          )}

          {/* 치명타 데미지 (궁수) */}
          {levelBonus.critDamage > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 flex items-center gap-2">
                <span>🔥</span> CRIT DMG
              </span>
              <div className="text-right">
                <span className="text-sm font-bold text-orange-400">
                  +{levelBonus.critDamage}%
                </span>
              </div>
            </div>
          )}

          {/* 쿨타임 감소 (마법사) */}
          {levelBonus.cooldownReduction > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 flex items-center gap-2">
                <span>🔄</span> COOLDOWN
              </span>
              <div className="text-right">
                <span className="text-sm font-bold text-cyan-400">
                  -{levelBonus.cooldownReduction.toFixed(1)}%
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 스킬 정보 */}
        <div
          className="px-4 py-3"
          style={{
            background: "rgba(0,0,0,0.3)",
            borderTop: "1px solid #4a5568",
          }}
        >
          <div className="text-[10px] text-gray-500 mb-2">SKILLS</div>
          <div className="grid grid-cols-3 gap-2">
            {hero?.skills.map((skill, i) => (
              <div
                key={skill.id}
                className="text-center p-2 rounded"
                style={{ background: "rgba(255,255,255,0.05)" }}
              >
                <div className="text-xs font-bold" style={{ color: hero.color }}>
                  [{skill.key}]
                </div>
                <div className="text-[10px] text-gray-300">{skill.name}</div>
                <div className="text-[8px] text-gray-500 mt-1">
                  CD: {skill.cooldown}s
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 푸터 */}
        <div
          className="py-2 text-center"
          style={{
            background: "rgba(0,0,0,0.5)",
            borderTop: "1px solid #4a5568",
          }}
        >
          <span className="text-[10px] text-gray-500">
            [ SPACE ] 닫기 | [ P ] 일시정지
          </span>
        </div>
      </div>
    </div>
  );
}
