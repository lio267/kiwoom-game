"use client";

/**
 * 카드 장착 탭
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  useCardStore,
  getCardById,
  RARITY_CONFIG,
  MAX_EQUIP_SLOTS,
  getModifierSummary,
} from "@/lib/strategy-cards";
import { cn } from "@/lib/utils";

export function CardEquipTab() {
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);

  const ownedCards = useCardStore((s) => s.ownedCards);
  const equippedCards = useCardStore((s) => s.equippedCards);
  const equipCard = useCardStore((s) => s.equipCard);
  const unequipCard = useCardStore((s) => s.unequipCard);
  const getActiveModifiers = useCardStore((s) => s.getActiveModifiers);

  const modifiers = getActiveModifiers();
  const modifierSummary = getModifierSummary(modifiers);

  // 장착 가능한 카드 (아직 장착되지 않은)
  const availableCards = ownedCards
    .filter((owned) => !equippedCards.includes(owned.cardId))
    .map((owned) => ({ owned, def: getCardById(owned.cardId) }))
    .filter((item) => item.def);

  const handleEquip = (cardId: string, slotIndex: number) => {
    equipCard(cardId, slotIndex);
    setSelectedSlot(null);
  };

  const handleUnequip = (slotIndex: number) => {
    unequipCard(slotIndex);
  };

  return (
    <div className="space-y-4">
      {/* 장착 슬롯 */}
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-foreground">
          장착 슬롯 ({equippedCards.filter((c) => c).length}/{MAX_EQUIP_SLOTS})
        </h4>

        <div className="grid grid-cols-5 gap-2">
          {equippedCards.map((cardId, index) => {
            const card = cardId ? getCardById(cardId) : null;
            const owned = cardId
              ? ownedCards.find((o) => o.cardId === cardId)
              : null;
            const isSelected = selectedSlot === index;

            return (
              <button
                key={index}
                onClick={() =>
                  setSelectedSlot(isSelected ? null : index)
                }
                className={cn(
                  "aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center transition-all",
                  card
                    ? cn(
                        RARITY_CONFIG[card.rarity].borderColor,
                        RARITY_CONFIG[card.rarity].bgColor,
                        "border-solid"
                      )
                    : "border-gray-600 bg-gray-800/50 hover:bg-gray-700/50",
                  isSelected && "ring-2 ring-primary"
                )}
              >
                {card ? (
                  <>
                    <span className="text-lg">{card.icon}</span>
                    <span
                      className={cn(
                        "text-[9px]",
                        RARITY_CONFIG[card.rarity].color
                      )}
                    >
                      Lv.{owned?.level || 1}
                    </span>
                  </>
                ) : (
                  <span className="text-gray-500 text-lg">+</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 선택된 슬롯 액션 */}
      {selectedSlot !== null && (
        <div className="p-3 rounded-lg bg-secondary/50 space-y-2">
          {equippedCards[selectedSlot] ? (
            // 장착된 카드 상세
            <>
              {(() => {
                const cardId = equippedCards[selectedSlot];
                const card = cardId ? getCardById(cardId) : null;
                const owned = cardId
                  ? ownedCards.find((o) => o.cardId === cardId)
                  : null;

                if (!card || !owned) return null;

                return (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{card.icon}</span>
                      <div>
                        <h5
                          className={cn(
                            "font-semibold text-sm",
                            RARITY_CONFIG[card.rarity].color
                          )}
                        >
                          {card.name}
                        </h5>
                        <p className="text-xs text-muted-foreground">
                          {card.description}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full h-7 text-xs text-red-400 border-red-400/50 hover:bg-red-400/10"
                      onClick={() => handleUnequip(selectedSlot)}
                    >
                      장착 해제
                    </Button>
                  </div>
                );
              })()}
            </>
          ) : (
            // 카드 선택
            <>
              <p className="text-xs text-muted-foreground">
                슬롯 {selectedSlot + 1}에 장착할 카드 선택:
              </p>
              {availableCards.length === 0 ? (
                <p className="text-xs text-center text-muted-foreground py-2">
                  장착 가능한 카드가 없습니다
                </p>
              ) : (
                <div className="grid grid-cols-4 gap-1 max-h-[100px] overflow-y-auto">
                  {availableCards.map(({ owned, def }) => {
                    if (!def) return null;

                    return (
                      <button
                        key={owned.cardId}
                        onClick={() => handleEquip(owned.cardId, selectedSlot)}
                        className={cn(
                          "rounded p-1 border transition-colors",
                          RARITY_CONFIG[def.rarity].borderColor,
                          RARITY_CONFIG[def.rarity].bgColor,
                          "hover:opacity-80"
                        )}
                      >
                        <div className="text-lg text-center">{def.icon}</div>
                        <div
                          className={cn(
                            "text-[8px] text-center",
                            RARITY_CONFIG[def.rarity].color
                          )}
                        >
                          {def.rarity}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* 현재 효과 요약 */}
      <div className="p-3 rounded-lg bg-secondary/50">
        <h4 className="text-sm font-medium text-foreground mb-2">현재 효과</h4>
        {modifierSummary.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            장착된 카드가 없습니다
          </p>
        ) : (
          <ul className="text-xs space-y-1">
            {modifierSummary.map((effect, index) => (
              <li key={index} className="text-emerald-400">
                • {effect}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
