"use client";

/**
 * 보유 카드 목록 탭
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  useCardStore,
  getCardById,
  RARITY_CONFIG,
  LEVEL_UP_SHARDS,
  type CardRarity,
} from "@/lib/strategy-cards";
import { cn } from "@/lib/utils";

type FilterRarity = "ALL" | CardRarity;

export function CardListTab() {
  const [filterRarity, setFilterRarity] = useState<FilterRarity>("ALL");
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  const ownedCards = useCardStore((s) => s.ownedCards);
  const equippedCards = useCardStore((s) => s.equippedCards);
  const levelUpCard = useCardStore((s) => s.levelUpCard);
  const canLevelUp = useCardStore((s) => s.canLevelUp);
  const equipCard = useCardStore((s) => s.equipCard);

  // 필터링 및 정렬
  const filteredCards = ownedCards
    .map((owned) => ({
      owned,
      def: getCardById(owned.cardId),
    }))
    .filter((item) => item.def)
    .filter(
      (item) => filterRarity === "ALL" || item.def!.rarity === filterRarity
    )
    .sort((a, b) => {
      const rarityOrder = { SS: 0, S: 1, A: 2, B: 3, C: 4 };
      return (
        rarityOrder[a.def!.rarity] - rarityOrder[b.def!.rarity] ||
        a.def!.name.localeCompare(b.def!.name)
      );
    });

  const selectedCard = selectedCardId
    ? filteredCards.find((c) => c.owned.cardId === selectedCardId)
    : null;

  const handleLevelUp = (cardId: string) => {
    levelUpCard(cardId);
  };

  const handleEquip = (cardId: string) => {
    // 빈 슬롯 찾기
    const emptySlot = equippedCards.findIndex((c) => c === null);
    if (emptySlot !== -1) {
      equipCard(cardId, emptySlot);
    }
  };

  if (ownedCards.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p className="text-4xl mb-2">🃏</p>
        <p>보유한 카드가 없습니다</p>
        <p className="text-xs mt-1">뽑기 탭에서 카드를 획득하세요</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* 필터 */}
      <div className="flex gap-1 text-xs">
        {(["ALL", "SS", "S", "A", "B", "C"] as FilterRarity[]).map((rarity) => (
          <button
            key={rarity}
            onClick={() => setFilterRarity(rarity)}
            className={cn(
              "px-2 py-1 rounded transition-colors",
              filterRarity === rarity
                ? rarity === "ALL"
                  ? "bg-primary text-primary-foreground"
                  : cn(
                      RARITY_CONFIG[rarity as CardRarity].bgColor,
                      RARITY_CONFIG[rarity as CardRarity].color
                    )
                : "bg-secondary text-muted-foreground hover:bg-secondary/80"
            )}
          >
            {rarity === "ALL" ? "전체" : rarity}
          </button>
        ))}
      </div>

      {/* 카드 그리드 */}
      <div className="grid grid-cols-4 gap-2 max-h-[200px] overflow-y-auto">
        {filteredCards.map(({ owned, def }) => {
          if (!def) return null;
          const rarityConfig = RARITY_CONFIG[def.rarity];
          const isEquipped = equippedCards.includes(owned.cardId);
          const isSelected = selectedCardId === owned.cardId;

          return (
            <button
              key={owned.cardId}
              onClick={() =>
                setSelectedCardId(isSelected ? null : owned.cardId)
              }
              className={cn(
                "relative rounded-lg border p-2 transition-all",
                rarityConfig.borderColor,
                rarityConfig.bgColor,
                isSelected && "ring-2 ring-primary",
                isEquipped && "opacity-60"
              )}
            >
              <div className="text-xl text-center">{def.icon}</div>
              <div className={cn("text-[10px] text-center", rarityConfig.color)}>
                Lv.{owned.level}
              </div>

              {isEquipped && (
                <div className="absolute -top-1 -right-1 bg-amber-500 text-white text-[8px] px-1 rounded">
                  장착
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* 선택된 카드 상세 */}
      {selectedCard && selectedCard.def && (
        <div
          className={cn(
            "rounded-lg border p-3 space-y-2",
            RARITY_CONFIG[selectedCard.def.rarity].borderColor,
            RARITY_CONFIG[selectedCard.def.rarity].bgColor
          )}
        >
          <div className="flex items-start gap-3">
            <span className="text-3xl">{selectedCard.def.icon}</span>
            <div className="flex-1">
              <h4
                className={cn(
                  "font-semibold",
                  RARITY_CONFIG[selectedCard.def.rarity].color
                )}
              >
                {selectedCard.def.name}
              </h4>
              <p className="text-xs text-muted-foreground">
                {selectedCard.def.rarity} | Lv.{selectedCard.owned.level}
              </p>
            </div>
          </div>

          <p className="text-xs text-foreground">{selectedCard.def.description}</p>

          {selectedCard.def.flavorText && (
            <p className="text-[10px] text-muted-foreground italic">
              "{selectedCard.def.flavorText}"
            </p>
          )}

          {/* 조각 및 레벨업 */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              조각: {selectedCard.owned.shards}
              {selectedCard.owned.level < 5 &&
                ` / ${LEVEL_UP_SHARDS[selectedCard.owned.level]}`}
            </span>

            {selectedCard.owned.level < 5 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleLevelUp(selectedCard.owned.cardId)}
                disabled={!canLevelUp(selectedCard.owned.cardId).can}
                className="h-6 text-xs"
              >
                레벨업
              </Button>
            )}
          </div>

          {/* 장착 버튼 */}
          {!equippedCards.includes(selectedCard.owned.cardId) && (
            <Button
              size="sm"
              className="w-full h-7 text-xs"
              onClick={() => handleEquip(selectedCard.owned.cardId)}
              disabled={equippedCards.filter((c) => c !== null).length >= 5}
            >
              장착하기
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
