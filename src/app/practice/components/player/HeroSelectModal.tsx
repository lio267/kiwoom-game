"use client";

/**
 * 영웅 선택 모달
 *
 * 게임 시작 시 전사/궁수/마법사 중 선택
 */

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ALL_HEROES, usePlayerHeroStore } from "@/lib/playerHero";
import type { HeroClass } from "@/lib/playerHero";

interface HeroSelectModalProps {
  open: boolean;
  onSelect: (heroClass: HeroClass) => void;
  onClose?: () => void;
}

export function HeroSelectModal({ open, onSelect, onClose }: HeroSelectModalProps) {
  const [selected, setSelected] = useState<HeroClass | null>(null);

  const handleConfirm = () => {
    if (selected) {
      onSelect(selected);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose?.()}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-2xl text-center">영웅 선택</DialogTitle>
          <DialogDescription className="text-center">
            전투에 참여할 영웅을 선택하세요
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-4 py-4">
          {ALL_HEROES.map((hero) => (
            <button
              key={hero.id}
              onClick={() => setSelected(hero.class)}
              className={`
                p-4 rounded-lg border-2 transition-all
                ${selected === hero.class
                  ? "border-primary bg-primary/10 scale-105"
                  : "border-border hover:border-primary/50 hover:bg-muted"
                }
              `}
            >
              {/* 아이콘 */}
              <div className="text-5xl text-center mb-2">{hero.icon}</div>

              {/* 이름 */}
              <h3
                className="font-bold text-lg text-center"
                style={{ color: hero.color }}
              >
                {hero.name}
              </h3>
              <p className="text-xs text-muted-foreground text-center mb-3">
                {hero.nameEn}
              </p>

              {/* 설명 */}
              <p className="text-xs text-center text-muted-foreground mb-3">
                {hero.description}
              </p>

              {/* 스탯 */}
              <div className="text-xs space-y-1 text-muted-foreground">
                <div className="flex justify-between">
                  <span>HP</span>
                  <span className="font-mono">{hero.baseHp}</span>
                </div>
                <div className="flex justify-between">
                  <span>공격력</span>
                  <span className="font-mono">{hero.baseDamage}</span>
                </div>
                <div className="flex justify-between">
                  <span>사거리</span>
                  <span className="font-mono">{hero.attackRange}px</span>
                </div>
              </div>

              {/* 스킬 미리보기 */}
              <div className="mt-3 pt-3 border-t border-border">
                <p className="text-xs font-semibold mb-1">스킬</p>
                {hero.skills.map((skill) => (
                  <div key={skill.id} className="text-[10px] text-muted-foreground">
                    <span className="font-mono font-bold">[{skill.key}]</span> {skill.name}
                  </div>
                ))}
              </div>
            </button>
          ))}
        </div>

        {/* 확인 버튼 */}
        <div className="flex justify-center pt-2">
          <Button
            size="lg"
            onClick={handleConfirm}
            disabled={!selected}
            className="min-w-[200px]"
          >
            {selected ? "전투 시작!" : "영웅을 선택하세요"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
