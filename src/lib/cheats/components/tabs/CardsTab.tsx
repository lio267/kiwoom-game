"use client";

/**
 * 카드 탭 - 전략 카드 관리
 */

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  listAllCards,
  grantCard,
  addShards,
  setCardLevel,
  maxCardLevel,
  setEquipped,
  clearEquipped,
  grantAllCards,
  maxAllCardLevels,
  getCardDebugState,
} from "../../adapters/cardAdapter";
import { useCardStore } from "@/lib/strategy-cards/stores/cardStore";

const RARITY_COLORS: Record<string, string> = {
  SS: "text-amber-400 border-amber-400",
  S: "text-purple-400 border-purple-400",
  A: "text-blue-400 border-blue-400",
  B: "text-green-400 border-green-400",
  C: "text-gray-400 border-gray-400",
};

export function CardsTab() {
  // 상태 구독
  const ownedCards = useCardStore((s) => s.ownedCards);
  const equippedCards = useCardStore((s) => s.equippedCards);

  // 필터
  const [searchTerm, setSearchTerm] = useState("");
  const [rarityFilter, setRarityFilter] = useState<string | null>(null);

  // 선택된 카드 (장착용)
  const [selectedCards, setSelectedCards] = useState<Set<string>>(new Set());

  // 카드 목록
  const cards = useMemo(() => {
    let filtered = listAllCards();

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(term) ||
          c.description.toLowerCase().includes(term)
      );
    }

    if (rarityFilter) {
      filtered = filtered.filter((c) => c.rarity === rarityFilter);
    }

    return filtered;
  }, [ownedCards, equippedCards, searchTerm, rarityFilter]);

  const debugState = getCardDebugState();

  const toggleCardSelection = (cardId: string) => {
    const newSet = new Set(selectedCards);
    if (newSet.has(cardId)) {
      newSet.delete(cardId);
    } else if (newSet.size < 5) {
      newSet.add(cardId);
    }
    setSelectedCards(newSet);
  };

  return (
    <div className="space-y-4">
      {/* 요약 */}
      <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-border">
        <div className="text-sm">
          <span className="text-muted-foreground">보유:</span>{" "}
          <span className="font-bold">{debugState.ownedCount}</span>
          <span className="text-muted-foreground ml-3">장착:</span>{" "}
          <span className="font-bold">{debugState.equippedCount}</span>/5
          <span className="text-muted-foreground ml-3">뽑기:</span>{" "}
          <span className="font-bold">{debugState.totalPulls}</span>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={grantAllCards}>
            전체 지급
          </Button>
          <Button size="sm" variant="outline" onClick={maxAllCardLevels}>
            전체 Max
          </Button>
        </div>
      </div>

      {/* 필터 */}
      <div className="flex gap-2">
        <Input
          placeholder="카드 검색..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
        <div className="flex gap-1">
          {["SS", "S", "A", "B", "C"].map((r) => (
            <Button
              key={r}
              size="sm"
              variant={rarityFilter === r ? "primary" : "outline"}
              onClick={() => setRarityFilter(rarityFilter === r ? null : r)}
              className={`w-10 ${RARITY_COLORS[r]}`}
            >
              {r}
            </Button>
          ))}
        </div>
      </div>

      {/* 장착 컨트롤 */}
      {selectedCards.size > 0 && (
        <div className="flex items-center justify-between p-3 rounded-lg bg-blue-900/30 border border-blue-500/50">
          <span className="text-sm text-blue-300">
            {selectedCards.size}개 선택됨
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEquipped(Array.from(selectedCards));
                setSelectedCards(new Set());
              }}
            >
              선택 장착
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSelectedCards(new Set())}
            >
              선택 해제
            </Button>
          </div>
        </div>
      )}

      <Button
        size="sm"
        variant="outline"
        onClick={clearEquipped}
        className="w-full bg-red-500 hover:bg-red-600 text-white border-red-600"
      >
        전체 장착 해제
      </Button>

      {/* 카드 목록 */}
      <div className="max-h-[400px] overflow-y-auto space-y-2">
        {cards.map((card) => (
          <div
            key={card.id}
            className={`p-3 rounded-lg border ${
              card.equipped
                ? "border-green-500/50 bg-green-900/20"
                : selectedCards.has(card.id)
                ? "border-blue-500/50 bg-blue-900/20"
                : "border-border bg-secondary/30"
            } ${!card.owned ? "opacity-50" : ""}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">{card.icon}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{card.name}</span>
                    <Badge
                      variant="outline"
                      className={RARITY_COLORS[card.rarity]}
                    >
                      {card.rarity}
                    </Badge>
                    {card.owned && (
                      <span className="text-xs text-muted-foreground">
                        Lv.{card.level} ({card.shards} 조각)
                      </span>
                    )}
                    {card.equipped && (
                      <Badge className="bg-green-600 text-xs">장착</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {card.description}
                  </p>
                </div>
              </div>

              <div className="flex gap-1">
                {!card.owned ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => grantCard(card.id, 50)}
                  >
                    지급
                  </Button>
                ) : (
                  <>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => toggleCardSelection(card.id)}
                      className={selectedCards.has(card.id) ? "bg-blue-700" : ""}
                    >
                      {selectedCards.has(card.id) ? "✓" : "○"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => addShards(card.id, 100)}
                    >
                      +조각
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setCardLevel(card.id, (card.level || 1) + 1)}
                      disabled={(card.level || 1) >= 5}
                    >
                      +Lv
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => maxCardLevel(card.id)}
                      disabled={(card.level || 1) >= 5}
                    >
                      Max
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
