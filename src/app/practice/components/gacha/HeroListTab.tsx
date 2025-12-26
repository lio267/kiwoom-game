"use client";

/**
 * 영웅 목록 탭
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useHeroStore, getHeroById, STAR_UPGRADE_COSTS, type HeroGrade } from "@/lib/gacha";
import { describeModifiers } from "@/lib/gacha";

const GRADE_COLORS: Record<HeroGrade, string> = {
  C: "border-gray-500/30 bg-gray-500/10",
  B: "border-green-500/30 bg-green-500/10",
  A: "border-blue-500/30 bg-blue-500/10",
  S: "border-purple-500/30 bg-purple-500/10",
  SS: "border-amber-500/30 bg-amber-500/10",
};

const GRADE_TEXT: Record<HeroGrade, string> = {
  C: "text-gray-400",
  B: "text-green-400",
  A: "text-blue-400",
  S: "text-purple-400",
  SS: "text-amber-400",
};

export function HeroListTab() {
  const ownedHeroes = useHeroStore((s) => s.ownedHeroes);
  const upgradeHeroStar = useHeroStore((s) => s.upgradeHeroStar);
  const [selectedHeroId, setSelectedHeroId] = useState<string | null>(null);

  // 등급순 정렬
  const sortedHeroes = [...ownedHeroes].sort((a, b) => {
    const heroA = getHeroById(a.heroId);
    const heroB = getHeroById(b.heroId);
    const order: HeroGrade[] = ["SS", "S", "A", "B", "C"];
    return order.indexOf(heroA!.grade) - order.indexOf(heroB!.grade);
  });

  const selectedHero = selectedHeroId
    ? ownedHeroes.find((h) => h.heroId === selectedHeroId)
    : null;
  const selectedDef = selectedHeroId ? getHeroById(selectedHeroId) : null;

  if (ownedHeroes.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p className="text-4xl mb-2">👥</p>
        <p>아직 영웅이 없습니다</p>
        <p className="text-sm">뽑기 탭에서 영웅을 획득하세요!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* 영웅 그리드 */}
      <div className="grid grid-cols-4 gap-2">
        {sortedHeroes.map((owned) => {
          const hero = getHeroById(owned.heroId);
          if (!hero) return null;

          const isSelected = owned.heroId === selectedHeroId;

          return (
            <button
              key={owned.heroId}
              onClick={() => setSelectedHeroId(owned.heroId)}
              className={`rounded-lg border-2 p-2 text-center transition-all
                ${GRADE_COLORS[hero.grade]}
                ${isSelected ? "ring-2 ring-primary" : ""}
              `}
            >
              <div className="text-2xl">{hero.icon}</div>
              <div className={`text-[10px] font-bold ${GRADE_TEXT[hero.grade]}`}>
                {hero.grade}
              </div>
              <div className="text-[10px] truncate">{hero.name}</div>
              <div className="text-amber-400 text-[10px]">
                {"★".repeat(owned.stars)}
                {"☆".repeat(5 - owned.stars)}
              </div>
            </button>
          );
        })}
      </div>

      {/* 선택된 영웅 상세 */}
      {selectedHero && selectedDef && (
        <div className={`rounded-lg border p-3 ${GRADE_COLORS[selectedDef.grade]}`}>
          <div className="flex items-start gap-3">
            <div className="text-4xl">{selectedDef.icon}</div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className={`font-bold ${GRADE_TEXT[selectedDef.grade]}`}>
                  {selectedDef.grade}급
                </span>
                <span className="font-bold">{selectedDef.name}</span>
              </div>
              <div className="text-amber-400 text-sm">
                {"★".repeat(selectedHero.stars)}
                {"☆".repeat(5 - selectedHero.stars)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {selectedDef.description}
              </p>
            </div>
          </div>

          {/* 스킬 정보 */}
          <div className="mt-3 space-y-2">
            <div className="p-2 rounded bg-secondary/50">
              <p className="text-xs font-bold text-emerald-400">
                [패시브] {selectedDef.passiveSkill.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {selectedDef.passiveSkill.description}
              </p>
            </div>
            <div className="p-2 rounded bg-secondary/50">
              <p className="text-xs font-bold text-blue-400">
                [액티브] {selectedDef.activeSkill.name} ({selectedDef.activeSkill.cooldown}초)
              </p>
              <p className="text-xs text-muted-foreground">
                {selectedDef.activeSkill.description}
              </p>
            </div>
          </div>

          {/* 승급 */}
          {selectedHero.stars < 5 && (
            <div className="mt-3 flex items-center justify-between p-2 rounded bg-secondary/50">
              <div className="text-xs">
                <span className="text-muted-foreground">조각: </span>
                <span className="font-bold">{selectedHero.shards}</span>
                <span className="text-muted-foreground">
                  {" "}/ {STAR_UPGRADE_COSTS[selectedHero.stars]}
                </span>
              </div>
              <Button
                size="sm"
                variant="outline"
                disabled={selectedHero.shards < STAR_UPGRADE_COSTS[selectedHero.stars]}
                onClick={() => upgradeHeroStar(selectedHero.heroId)}
              >
                ⬆️ 승급
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
