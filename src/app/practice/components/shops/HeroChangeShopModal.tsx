"use client";

/**
 * 영웅 교체 상점 모달
 *
 * 게임 중 영웅 교체 기능
 * - HP 비율 유지
 * - 장착 아이템 유지
 * - 스킬 쿨다운 초기화
 */

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ALL_HEROES, usePlayerHeroStore, type HeroClass } from "@/lib/playerHero";

interface HeroChangeShopModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HeroChangeShopModal({
  isOpen,
  onClose,
}: HeroChangeShopModalProps) {
  const [selected, setSelected] = useState<HeroClass | null>(null);

  const currentHeroClass = usePlayerHeroStore((s) => s.heroClass);
  const hp = usePlayerHeroStore((s) => s.hp);
  const maxHp = usePlayerHeroStore((s) => s.maxHp);
  const selectHero = usePlayerHeroStore((s) => s.selectHero);
  const x = usePlayerHeroStore((s) => s.x);
  const y = usePlayerHeroStore((s) => s.y);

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

  // 모달 열릴 때 현재 영웅 선택
  useEffect(() => {
    if (isOpen && currentHeroClass) {
      setSelected(currentHeroClass);
    }
  }, [isOpen, currentHeroClass]);

  const handleConfirm = () => {
    if (!selected || selected === currentHeroClass) {
      onClose();
      return;
    }

    // HP 비율 계산
    const hpRatio = maxHp > 0 ? hp / maxHp : 1;

    // 새 영웅 선택 (쿨다운 초기화됨)
    selectHero(selected);

    // HP 비율 적용
    const heroStore = usePlayerHeroStore.getState();
    const newMaxHp = heroStore.maxHp;
    const newHp = Math.max(1, Math.floor(newMaxHp * hpRatio));

    // 위치 유지 + HP 비율 적용
    usePlayerHeroStore.setState({
      hp: newHp,
      x: x,
      y: y,
    });

    onClose();
  };

  if (!isOpen) return null;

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
        <div className="flex items-center justify-between p-4 border-b border-border bg-gradient-to-r from-purple-900/20 to-indigo-900/20">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔄</span>
            <div>
              <h2 className="text-lg font-bold text-foreground">영웅 교체</h2>
              <p className="text-xs text-muted-foreground">
                HP 비율 유지 / 쿨다운 초기화
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            ✕
          </Button>
        </div>

        {/* 영웅 선택 그리드 */}
        <div className="p-4">
          <div className="grid grid-cols-3 gap-3">
            {ALL_HEROES.map((hero) => {
              const isCurrent = currentHeroClass === hero.class;
              const isSelected = selected === hero.class;

              return (
                <button
                  key={hero.id}
                  onClick={() => setSelected(hero.class)}
                  className={`
                    p-3 rounded-lg border-2 transition-all relative
                    ${isSelected
                      ? "border-primary bg-primary/10 scale-105"
                      : isCurrent
                        ? "border-purple-500/50 bg-purple-500/10"
                        : "border-border hover:border-primary/50 hover:bg-muted"
                    }
                  `}
                >
                  {/* 현재 영웅 표시 */}
                  {isCurrent && (
                    <div className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full bg-purple-500 text-[10px] text-white font-bold">
                      현재
                    </div>
                  )}

                  {/* 아이콘 */}
                  <div className="text-4xl text-center mb-2">{hero.icon}</div>

                  {/* 이름 */}
                  <h3
                    className="font-bold text-sm text-center"
                    style={{ color: hero.color }}
                  >
                    {hero.name}
                  </h3>

                  {/* 스탯 요약 */}
                  <div className="text-[10px] text-muted-foreground text-center mt-1">
                    HP {hero.baseHp} / 공격력 {hero.baseDamage}
                  </div>
                </button>
              );
            })}
          </div>

          {/* HP 비율 안내 */}
          <div className="mt-4 p-3 rounded-lg bg-secondary/50 text-center">
            <p className="text-sm text-muted-foreground">
              현재 HP: <span className="text-foreground font-bold">{hp}/{maxHp}</span>
              {selected && selected !== currentHeroClass && (
                <span className="text-amber-400 ml-2">
                  → {Math.round((hp / maxHp) * 100)}% 유지
                </span>
              )}
            </p>
          </div>
        </div>

        {/* 푸터 */}
        <div className="p-4 border-t border-border bg-secondary/30 flex gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1"
          >
            취소
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!selected}
            className="flex-1"
          >
            {selected === currentHeroClass ? "닫기" : "교체하기"}
          </Button>
        </div>
      </div>
    </div>
  );
}
