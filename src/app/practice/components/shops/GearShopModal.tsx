"use client";

/**
 * 장비 상점 모달
 * 카드(장비) 뽑기 및 관리
 */

import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { CardPullTab } from "../cards/CardPullTab";
import { CardListTab } from "../cards/CardListTab";
import { CardEquipTab } from "../cards/CardEquipTab";

interface GearShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  gold: number;
  onSpendGold: (amount: number) => boolean;
  onAddGold: (amount: number) => void;
}

export function GearShopModal({
  isOpen,
  onClose,
  gold,
  onSpendGold,
  onAddGold,
}: GearShopModalProps) {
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

  const [activeTab, setActiveTab] = useState("pull");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 배경 오버레이 */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* 모달 컨텐츠 */}
      <div className="relative z-10 w-full max-w-lg mx-4 max-h-[85vh] overflow-hidden rounded-xl border border-amber-500/50 bg-card shadow-2xl">
        {/* 헤더 */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-gradient-to-r from-amber-900/20 to-yellow-900/20">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚔️</span>
            <div>
              <h2 className="text-lg font-bold text-foreground">장비 상점</h2>
              <p className="text-xs text-muted-foreground">장비 카드를 뽑고 장착하세요</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 font-bold">
              💰 {gold}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground"
            >
              ✕
            </Button>
          </div>
        </div>

        {/* 탭 컨텐츠 */}
        <div className="p-4 overflow-y-auto max-h-[calc(85vh-80px)]">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3 mb-4">
              <TabsTrigger value="pull" className="text-xs">
                🎰 뽑기
              </TabsTrigger>
              <TabsTrigger value="cards" className="text-xs">
                🃏 카드
              </TabsTrigger>
              <TabsTrigger value="equip" className="text-xs">
                ⚔️ 장착
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pull" className="mt-0">
              <CardPullTab gold={gold} onSpendGold={onSpendGold} />
            </TabsContent>

            <TabsContent value="cards" className="mt-0">
              <CardListTab />
            </TabsContent>

            <TabsContent value="equip" className="mt-0">
              <CardEquipTab />
            </TabsContent>
          </Tabs>
        </div>

        {/* 푸터 */}
        <div className="p-3 border-t border-border bg-secondary/30 text-center">
          <p className="text-xs text-muted-foreground">
            ESC 또는 배경 클릭으로 닫기
          </p>
        </div>
      </div>
    </div>
  );
}
