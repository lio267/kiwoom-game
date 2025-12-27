"use client";

/**
 * 전략 카드 패널
 *
 * [뽑기], [카드], [장착] 탭으로 구성
 */

import { useState } from "react";
import { CardPullTab } from "./CardPullTab";
import { CardListTab } from "./CardListTab";
import { CardEquipTab } from "./CardEquipTab";
import { useCardStore, PITY_CONFIG, getEquippedCardCount } from "@/lib/strategy-cards";

interface CardPanelProps {
  gold: number;
  onSpendGold: (amount: number) => boolean;
}

type TabType = "pull" | "cards" | "equip";

const TAB_CONFIG: { key: TabType; label: string; icon: string }[] = [
  { key: "pull", label: "뽑기", icon: "🎰" },
  { key: "cards", label: "카드", icon: "🃏" },
  { key: "equip", label: "장착", icon: "⚔️" },
];

export function CardPanel({ gold, onSpendGold }: CardPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>("pull");

  const gachaState = useCardStore((s) => s.gachaState);
  const ownedCards = useCardStore((s) => s.ownedCards);
  const equippedCards = useCardStore((s) => s.equippedCards);

  const equippedCount = equippedCards.filter((c) => c !== null).length;
  const pullsUntilPity = PITY_CONFIG.hardPity - gachaState.pullsSinceLastSS;

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      {/* 탭 헤더 */}
      <div className="flex gap-1 p-1 bg-secondary/50 rounded-lg">
        {TAB_CONFIG.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-sm font-medium transition-all ${
              activeTab === tab.key
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-background/50"
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
            {/* 배지 */}
            {tab.key === "cards" && ownedCards.length > 0 && (
              <span className="ml-1 text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">
                {ownedCards.length}
              </span>
            )}
            {tab.key === "equip" && equippedCount > 0 && (
              <span className="ml-1 text-xs bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full">
                {equippedCount}/5
              </span>
            )}
          </button>
        ))}
      </div>

      {/* 탭 상단 정보 (뽑기 탭) */}
      {activeTab === "pull" && (
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>
            총 뽑기 횟수{" "}
            <span className="text-foreground font-semibold">
              {gachaState.totalPulls}
            </span>
            회
          </span>
          <span>
            SS급 천장까지{" "}
            <span className="text-amber-400 font-semibold">{pullsUntilPity}</span>
            회
          </span>
        </div>
      )}

      {/* 탭 컨텐츠 */}
      <div className="min-h-[200px]">
        {activeTab === "pull" && (
          <CardPullTab gold={gold} onSpendGold={onSpendGold} />
        )}
        {activeTab === "cards" && <CardListTab />}
        {activeTab === "equip" && <CardEquipTab />}
      </div>
    </div>
  );
}
