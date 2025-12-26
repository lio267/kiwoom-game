"use client";

/**
 * 덱 관리 탭
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useHeroStore, getHeroById, type HeroGrade } from "@/lib/gacha";

const GRADE_COLORS: Record<HeroGrade, string> = {
  C: "border-gray-500/30 bg-gray-500/10",
  B: "border-green-500/30 bg-green-500/10",
  A: "border-blue-500/30 bg-blue-500/10",
  S: "border-purple-500/30 bg-purple-500/10",
  SS: "border-amber-500/30 bg-amber-500/10",
};

export function DeckTab() {
  const deck = useHeroStore((s) => s.deck);
  const ownedHeroes = useHeroStore((s) => s.ownedHeroes);
  const setDeckSlot = useHeroStore((s) => s.setDeckSlot);
  const addTestHeroes = useHeroStore((s) => s.addTestHeroes);
  const [editingSlot, setEditingSlot] = useState<number | null>(null);

  // 덱에 없는 영웅만 선택 가능
  const deckHeroIds = deck.map((s) => s.heroId).filter(Boolean);
  const availableHeroes = ownedHeroes.filter(
    (h) => !deckHeroIds.includes(h.heroId)
  );

  const handleSlotClick = (slotIndex: number) => {
    if (editingSlot === slotIndex) {
      setEditingSlot(null);
    } else {
      setEditingSlot(slotIndex);
    }
  };

  const handleSelectHero = (heroId: string) => {
    if (editingSlot !== null) {
      setDeckSlot(editingSlot, heroId);
      setEditingSlot(null);
    }
  };

  const handleRemoveFromSlot = (slotIndex: number) => {
    setDeckSlot(slotIndex, null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          최대 3명의 영웅을 덱에 배치하세요
        </p>
        {/* 테스트용 버튼 - 영웅이 없을 때만 표시 */}
        {ownedHeroes.length === 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={addTestHeroes}
            className="text-xs"
          >
            테스트 영웅 추가
          </Button>
        )}
      </div>

      {/* 덱 슬롯 */}
      <div className="grid grid-cols-3 gap-3">
        {deck.map((slot, i) => {
          const hero = slot.heroId ? getHeroById(slot.heroId) : null;
          const owned = slot.heroId
            ? ownedHeroes.find((h) => h.heroId === slot.heroId)
            : null;
          const isEditing = editingSlot === i;

          return (
            <div
              key={i}
              className={`relative rounded-xl border-2 p-3 text-center transition-all cursor-pointer
                ${hero ? GRADE_COLORS[hero.grade] : "border-dashed border-muted"}
                ${isEditing ? "ring-2 ring-primary" : ""}
              `}
              onClick={() => handleSlotClick(i)}
            >
              {hero ? (
                <>
                  <div className="text-3xl">{hero.icon}</div>
                  <div className="text-xs font-bold mt-1 truncate">
                    {hero.name}
                  </div>
                  {owned && (
                    <div className="text-amber-400 text-[10px]">
                      {"★".repeat(owned.stars)}
                    </div>
                  )}
                  <button
                    className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveFromSlot(i);
                    }}
                  >
                    ×
                  </button>
                </>
              ) : (
                <>
                  <div className="text-3xl text-muted-foreground">+</div>
                  <div className="text-xs text-muted-foreground">빈 슬롯</div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* 영웅 선택 패널 */}
      {editingSlot !== null && (
        <div className="rounded-lg border border-border p-3">
          <p className="text-sm font-bold mb-2">
            슬롯 {editingSlot + 1}에 배치할 영웅 선택
          </p>
          {availableHeroes.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-2">
              배치 가능한 영웅이 없습니다
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {availableHeroes.map((owned) => {
                const hero = getHeroById(owned.heroId);
                if (!hero) return null;

                return (
                  <button
                    key={owned.heroId}
                    onClick={() => handleSelectHero(owned.heroId)}
                    className={`rounded-lg border p-2 text-center transition-all hover:ring-2 hover:ring-primary
                      ${GRADE_COLORS[hero.grade]}
                    `}
                  >
                    <div className="text-xl">{hero.icon}</div>
                    <div className="text-[10px] truncate">{hero.name}</div>
                  </button>
                );
              })}
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="w-full mt-2"
            onClick={() => setEditingSlot(null)}
          >
            취소
          </Button>
        </div>
      )}

      {/* 현재 적용 효과 */}
      <div className="rounded-lg bg-secondary/50 p-3">
        <p className="text-xs font-bold mb-2 text-muted-foreground">
          현재 적용 중인 패시브 효과
        </p>
        {deck.filter((s) => s.heroId).length === 0 ? (
          <p className="text-xs text-muted-foreground">없음</p>
        ) : (
          <ul className="text-xs space-y-1">
            {deck.map((slot, i) => {
              if (!slot.heroId) return null;
              const hero = getHeroById(slot.heroId);
              if (!hero) return null;

              return (
                <li key={i} className="flex items-center gap-2">
                  <span>{hero.icon}</span>
                  <span className="text-muted-foreground">
                    {hero.passiveSkill.name}:
                  </span>
                  <span className="text-emerald-400">
                    {hero.passiveSkill.description}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
