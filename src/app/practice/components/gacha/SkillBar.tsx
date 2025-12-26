"use client";

/**
 * 스킬바 - 전투 중 액티브 스킬 사용
 */

import { useEffect, useCallback, useState } from "react";
import { useHeroStore, getHeroById } from "@/lib/gacha";
import { processSkillEffect, type GameStoreInterface } from "@/lib/gacha";

interface SkillBarProps {
  gameState: GameStoreInterface;
  disabled?: boolean;
}

interface SkillActivationFeedback {
  slotIndex: number;
  heroIcon: string;
  skillName: string;
  description: string;
  id: number;
}

export function SkillBar({ gameState, disabled }: SkillBarProps) {
  const deck = useHeroStore((s) => s.deck);
  const skillCooldowns = useHeroStore((s) => s.skillCooldowns);
  const useActiveSkill = useHeroStore((s) => s.useActiveSkill);

  // 스킬 발동 피드백 상태
  const [activatedSlot, setActivatedSlot] = useState<number | null>(null);
  const [feedbacks, setFeedbacks] = useState<SkillActivationFeedback[]>([]);

  const handleUseSkill = useCallback((slotIndex: number) => {
    if (disabled) return;

    const slot = deck[slotIndex];
    if (!slot?.heroId) return;

    const hero = getHeroById(slot.heroId);
    if (!hero) return;

    const activation = useActiveSkill(slotIndex);
    if (activation) {
      processSkillEffect(activation.effect, gameState);

      // 버튼 펄스 애니메이션
      setActivatedSlot(slotIndex);
      setTimeout(() => setActivatedSlot(null), 300);

      // 스킬 이름 피드백 추가
      const feedbackId = Date.now();
      setFeedbacks((prev) => [
        ...prev,
        {
          slotIndex,
          heroIcon: hero.icon,
          skillName: hero.activeSkill.name,
          description: hero.activeSkill.description,
          id: feedbackId,
        },
      ]);

      // 2초 후 피드백 제거
      setTimeout(() => {
        setFeedbacks((prev) => prev.filter((f) => f.id !== feedbackId));
      }, 2000);
    }
  }, [disabled, deck, useActiveSkill, gameState]);

  // 키보드 단축키 1, 2, 3
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (disabled) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === "1") handleUseSkill(0);
      else if (e.key === "2") handleUseSkill(1);
      else if (e.key === "3") handleUseSkill(2);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [disabled, handleUseSkill]);

  // 덱에 영웅이 없으면 표시 안함
  const hasHeroes = deck.some((s) => s.heroId);
  if (!hasHeroes) return null;

  return (
    <div className="relative">
      {/* 스킬 발동 피드백 */}
      <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 pointer-events-none">
        {feedbacks.map((feedback) => (
          <div
            key={feedback.id}
            className="animate-skill-popup whitespace-nowrap px-3 py-1 rounded-full bg-primary/90 text-primary-foreground text-sm font-medium shadow-lg"
          >
            <span className="mr-1">{feedback.heroIcon}</span>
            <span className="font-bold">{feedback.skillName}</span>
            <span className="text-xs ml-2 opacity-80">{feedback.description}</span>
          </div>
        ))}
      </div>

      {/* 스킬 버튼들 */}
      <div className="flex gap-2 justify-center">
        {deck.map((slot, i) => {
          if (!slot.heroId) return null;

          const hero = getHeroById(slot.heroId);
          if (!hero) return null;

          const cooldown = skillCooldowns[slot.heroId] || 0;
          const isOnCooldown = cooldown > 0;
          const cooldownPercent = isOnCooldown
            ? (cooldown / hero.activeSkill.cooldown) * 100
            : 0;
          const isActivated = activatedSlot === i;

          return (
            <button
              key={i}
              onClick={() => handleUseSkill(i)}
              disabled={disabled || isOnCooldown}
              className={`
                relative w-14 h-14 rounded-lg border-2 overflow-hidden
                transition-all duration-150
                ${isOnCooldown
                  ? "border-gray-500 opacity-60"
                  : "border-primary hover:border-primary/80 hover:scale-105"
                }
                ${disabled ? "cursor-not-allowed" : "cursor-pointer"}
                ${isActivated ? "scale-110 ring-4 ring-yellow-400 ring-opacity-75" : ""}
              `}
              title={`${hero.activeSkill.name}: ${hero.activeSkill.description}`}
            >
              {/* 발동 시 글로우 효과 */}
              {isActivated && (
                <div className="absolute inset-0 bg-yellow-400/40 animate-pulse" />
              )}

              {/* 아이콘 */}
              <div className={`text-2xl ${isActivated ? "animate-bounce" : ""}`}>
                {hero.icon}
              </div>

              {/* 쿨다운 오버레이 */}
              {isOnCooldown && (
                <div
                  className="absolute inset-0 bg-black/60"
                  style={{
                    clipPath: `inset(${100 - cooldownPercent}% 0 0 0)`,
                  }}
                />
              )}

              {/* 쿨다운 숫자 */}
              {isOnCooldown && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-white text-lg font-bold">
                    {Math.ceil(cooldown)}
                  </span>
                </div>
              )}

              {/* 키바인딩 힌트 */}
              <div className="absolute bottom-0 right-0 bg-black/50 text-[10px] px-1 text-white">
                {i + 1}
              </div>
            </button>
          );
        })}
      </div>

      {/* CSS 애니메이션 */}
      <style jsx>{`
        @keyframes skill-popup {
          0% {
            opacity: 0;
            transform: translateY(10px) scale(0.9);
          }
          20% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          80% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(-10px) scale(0.9);
          }
        }
        .animate-skill-popup {
          animation: skill-popup 2s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
