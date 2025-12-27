"use client";

/**
 * 치트 패널 메인 컴포넌트
 *
 * Tab + 7979 입력으로 열림
 * Dialog + Tabs 구성
 *
 * NOTE: 개발/테스트 용도. 프론트엔드 코드이므로 완전한 보안 불가.
 */

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useCheatStore } from "../stores/cheatStore";
import { getCheatConfig } from "../types";

// 탭 컴포넌트들
import { ResourcesTab } from "./tabs/ResourcesTab";
import { CardsTab } from "./tabs/CardsTab";
import { StickmanTab } from "./tabs/StickmanTab";
import { ModifiersTab } from "./tabs/ModifiersTab";
import { DebugTab } from "./tabs/DebugTab";

export function CheatPanel() {
  const config = getCheatConfig();
  const isOpen = useCheatStore((s) => s.isOpen);
  const closePanel = useCheatStore((s) => s.closePanel);

  const [activeTab, setActiveTab] = useState("resources");

  // 치트 비활성화 상태면 렌더하지 않음
  if (!config.enabled) {
    return null;
  }

  const isDev = process.env.NODE_ENV === "development";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closePanel()}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader className="flex flex-row items-center justify-between pr-8">
          <div className="flex items-center gap-3">
            <DialogTitle className="text-xl">CHEAT MODE</DialogTitle>
            <Badge className="text-xs bg-red-500 text-white border-red-600">
              {isDev ? "DEV" : "PROD"} / ENABLED
            </Badge>
          </div>
          <DialogClose>
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>

        <div className="text-xs text-muted-foreground mb-4">
          Tab + {config.code} 로 열림 | ESC로 닫기
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="resources">💰 자원</TabsTrigger>
            <TabsTrigger value="cards">🃏 카드</TabsTrigger>
            <TabsTrigger value="stickman">⚔️ 스틱맨</TabsTrigger>
            <TabsTrigger value="modifiers">🔧 모디파이어</TabsTrigger>
            <TabsTrigger value="debug">🐛 디버그</TabsTrigger>
          </TabsList>

          <TabsContent value="resources" className="space-y-4">
            <ResourcesTab />
          </TabsContent>

          <TabsContent value="cards" className="space-y-4">
            <CardsTab />
          </TabsContent>

          <TabsContent value="stickman" className="space-y-4">
            <StickmanTab />
          </TabsContent>

          <TabsContent value="modifiers" className="space-y-4">
            <ModifiersTab />
          </TabsContent>

          <TabsContent value="debug" className="space-y-4">
            <DebugTab />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
