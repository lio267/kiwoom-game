"use client";

/**
 * 가챠 패널 - 탭 기반 UI
 * 영웅 뽑기, 영웅 목록, 덱 관리, 상점
 */

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GachaPullTab } from "./GachaPullTab";
import { HeroListTab } from "./HeroListTab";
import { DeckTab } from "./DeckTab";
import { ShopTab } from "./ShopTab";

interface GachaPanelProps {
  gold: number;
  onSpendGold: (amount: number) => boolean;
  onAddGold: (amount: number) => void;
}

export function GachaPanel({ gold, onSpendGold, onAddGold }: GachaPanelProps) {
  const [activeTab, setActiveTab] = useState("pull");

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4 mb-4">
          <TabsTrigger value="pull" className="text-xs">
            🎰 뽑기
          </TabsTrigger>
          <TabsTrigger value="heroes" className="text-xs">
            👥 영웅
          </TabsTrigger>
          <TabsTrigger value="deck" className="text-xs">
            🃏 덱
          </TabsTrigger>
          <TabsTrigger value="shop" className="text-xs">
            🛒 상점
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pull" className="mt-0">
          <GachaPullTab gold={gold} onSpendGold={onSpendGold} />
        </TabsContent>

        <TabsContent value="heroes" className="mt-0">
          <HeroListTab />
        </TabsContent>

        <TabsContent value="deck" className="mt-0">
          <DeckTab />
        </TabsContent>

        <TabsContent value="shop" className="mt-0">
          <ShopTab gold={gold} onSpendGold={onSpendGold} onAddGold={onAddGold} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
