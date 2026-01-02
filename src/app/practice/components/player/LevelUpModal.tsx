"use client";

/**
 * 레벨업 모달
 *
 * 레벨업 시 팝업으로 표시
 * - 픽셀 아트 스타일
 * - 이전 레벨 → 새 레벨
 * - 스탯 변화
 * - Space 키로 닫기
 */

import { useEffect, useCallback } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { LevelUpResult, HeroClass } from "@/lib/playerHero/types";
import { getHeroByClass } from "@/lib/playerHero/data";

interface LevelUpModalProps {
  open: boolean;
  levelUpData: LevelUpResult | null;
  heroClass: HeroClass | null;
  onDismiss: () => void;
}

export function LevelUpModal({
  open,
  levelUpData,
  heroClass,
  onDismiss,
}: LevelUpModalProps) {
  // Space 키로 닫기
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (open && (e.code === "Space" || e.code === "Enter" || e.code === "Escape")) {
        e.preventDefault();
        onDismiss();
      }
    },
    [open, onDismiss]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (!levelUpData || !heroClass) return null;

  const hero = getHeroByClass(heroClass);
  const { previousLevel, newLevel, statChanges, isMilestone } = levelUpData;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onDismiss()}>
      <DialogContent
        className="sm:max-w-[400px] border-4 p-0 overflow-hidden"
        style={{
          borderColor: isMilestone ? "#FFD700" : "#4a5568",
          background: "linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)",
          fontFamily: '"Press Start 2P", "DungGeunMo", monospace',
          imageRendering: "pixelated",
        }}
      >
        {/* 헤더 - LEVEL UP! */}
        <div
          className="py-4 text-center"
          style={{
            background: isMilestone
              ? "linear-gradient(180deg, #b8860b 0%, #8b6914 100%)"
              : "linear-gradient(180deg, #3d5a80 0%, #293241 100%)",
          }}
        >
          <h1
            className="text-2xl font-bold tracking-wider animate-pulse"
            style={{
              color: isMilestone ? "#FFD700" : "#4ade80",
              textShadow: isMilestone
                ? "2px 2px 0 #8b4513, -2px -2px 0 #8b4513"
                : "2px 2px 0 #166534, -2px -2px 0 #166534",
            }}
          >
            {isMilestone ? "★ MILESTONE! ★" : "LEVEL UP!"}
          </h1>
        </div>

        {/* 본문 */}
        <div className="p-6 space-y-4">
          {/* 영웅 정보 & 레벨 */}
          <div className="flex items-center justify-center gap-4">
            <span className="text-4xl">{hero?.icon || "⚔️"}</span>
            <div className="text-center">
              <div
                className="text-xl font-bold"
                style={{ color: hero?.color || "#fff" }}
              >
                {hero?.name || "영웅"}
              </div>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span
                  className="text-lg"
                  style={{ color: "#9ca3af" }}
                >
                  Lv.{previousLevel}
                </span>
                <span
                  className="text-xl"
                  style={{ color: "#fbbf24" }}
                >
                  →
                </span>
                <span
                  className="text-2xl font-bold"
                  style={{
                    color: isMilestone ? "#FFD700" : "#4ade80",
                    textShadow: "1px 1px 0 #000",
                  }}
                >
                  Lv.{newLevel}
                </span>
              </div>
            </div>
          </div>

          {/* 구분선 */}
          <div
            className="h-1 mx-auto w-3/4"
            style={{
              background: isMilestone
                ? "linear-gradient(90deg, transparent, #FFD700, transparent)"
                : "linear-gradient(90deg, transparent, #4ade80, transparent)",
            }}
          />

          {/* 스탯 변화 */}
          <div className="space-y-2">
            <h3
              className="text-xs text-center mb-3"
              style={{ color: "#9ca3af" }}
            >
              STAT BONUS
            </h3>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {/* 공격력 */}
              {statChanges.atk > 0 && (
                <StatChangeRow
                  label="ATK"
                  value={statChanges.atk}
                  color="#ef4444"
                  icon="⚔️"
                />
              )}

              {/* HP */}
              {statChanges.hp > 0 && (
                <StatChangeRow
                  label="HP"
                  value={statChanges.hp}
                  color="#22c55e"
                  icon="❤️"
                />
              )}

              {/* 스킬 데미지 */}
              {statChanges.skillDmg > 0 && (
                <StatChangeRow
                  label="SKILL"
                  value={statChanges.skillDmg}
                  unit="%"
                  color="#a855f7"
                  icon="✨"
                />
              )}

              {/* 공격 속도 */}
              {statChanges.atkSpeed && statChanges.atkSpeed > 0 && (
                <StatChangeRow
                  label="SPD"
                  value={statChanges.atkSpeed}
                  unit="ms"
                  color="#3b82f6"
                  icon="⚡"
                  prefix="-"
                />
              )}

              {/* 치명타 확률 */}
              {statChanges.critChance && statChanges.critChance > 0 && (
                <StatChangeRow
                  label="CRIT"
                  value={statChanges.critChance}
                  unit="%"
                  color="#f59e0b"
                  icon="💥"
                />
              )}

              {/* 치명타 데미지 */}
              {statChanges.critDamage && statChanges.critDamage > 0 && (
                <StatChangeRow
                  label="C.DMG"
                  value={statChanges.critDamage}
                  unit="%"
                  color="#f97316"
                  icon="🔥"
                />
              )}

              {/* 쿨타임 감소 */}
              {statChanges.cooldown && statChanges.cooldown > 0 && (
                <StatChangeRow
                  label="CDR"
                  value={statChanges.cooldown}
                  unit="%"
                  color="#06b6d4"
                  icon="🔄"
                  prefix="-"
                />
              )}
            </div>
          </div>

          {/* 마일스톤 보너스 강조 */}
          {isMilestone && (
            <div
              className="text-center p-3 rounded"
              style={{
                background: "rgba(255, 215, 0, 0.1)",
                border: "1px solid #FFD700",
              }}
            >
              <p
                className="text-xs"
                style={{ color: "#FFD700" }}
              >
                ★ {newLevel}레벨 마일스톤 달성! ★
              </p>
              <p
                className="text-[10px] mt-1"
                style={{ color: "#9ca3af" }}
              >
                추가 보너스 스탯 획득
              </p>
            </div>
          )}
        </div>

        {/* 푸터 - 닫기 안내 */}
        <div
          className="py-3 text-center"
          style={{
            background: "rgba(0, 0, 0, 0.3)",
            borderTop: "2px solid #4a5568",
          }}
        >
          <p
            className="text-[10px] animate-pulse"
            style={{ color: "#6b7280" }}
          >
            [ SPACE ] to continue
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// 스탯 변화 행 컴포넌트
function StatChangeRow({
  label,
  value,
  unit = "",
  color,
  icon,
  prefix = "+",
}: {
  label: string;
  value: number;
  unit?: string;
  color: string;
  icon: string;
  prefix?: string;
}) {
  const displayValue = typeof value === "number" && !Number.isInteger(value)
    ? value.toFixed(1)
    : value;

  return (
    <div
      className="flex items-center justify-between px-3 py-2 rounded"
      style={{ background: "rgba(255, 255, 255, 0.05)" }}
    >
      <span className="flex items-center gap-1">
        <span>{icon}</span>
        <span style={{ color: "#9ca3af" }}>{label}</span>
      </span>
      <span
        className="font-bold"
        style={{ color }}
      >
        {prefix}{displayValue}{unit}
      </span>
    </div>
  );
}
