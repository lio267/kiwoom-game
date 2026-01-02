"use client";

/**
 * 레벨업 토스트 알림
 *
 * 레벨업 시 화면 상단에 간단하게 표시
 * 자동으로 사라짐
 */

import { useEffect, useState } from "react";
import type { LevelUpResult, HeroClass } from "@/lib/playerHero/types";
import { getHeroByClass } from "@/lib/playerHero/data";

interface LevelUpToastProps {
  levelUpData: LevelUpResult | null;
  heroClass: HeroClass | null;
  onDismiss: () => void;
}

export function LevelUpToast({
  levelUpData,
  heroClass,
  onDismiss,
}: LevelUpToastProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (levelUpData) {
      setVisible(true);
      // 2초 후 자동으로 사라짐
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onDismiss, 300); // 애니메이션 후 dismiss
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [levelUpData, onDismiss]);

  if (!levelUpData || !heroClass) return null;

  const hero = getHeroByClass(heroClass);
  const { newLevel, isMilestone } = levelUpData;

  return (
    <div
      className={`
        fixed top-20 left-1/2 -translate-x-1/2 z-50
        transition-all duration-300 ease-out
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}
      `}
    >
      <div
        className="px-6 py-3 rounded-lg shadow-lg flex items-center gap-3"
        style={{
          background: isMilestone
            ? "linear-gradient(90deg, #b8860b 0%, #daa520 50%, #b8860b 100%)"
            : "linear-gradient(90deg, #1e3a5f 0%, #2d5a87 50%, #1e3a5f 100%)",
          border: `2px solid ${isMilestone ? "#FFD700" : "#4ade80"}`,
          fontFamily: '"Press Start 2P", "DungGeunMo", monospace',
        }}
      >
        {/* 영웅 아이콘 */}
        <span className="text-2xl">{hero?.icon || "⚔️"}</span>

        {/* 레벨업 텍스트 */}
        <div className="text-center">
          <div
            className="text-sm font-bold"
            style={{
              color: isMilestone ? "#FFD700" : "#4ade80",
              textShadow: "1px 1px 0 #000",
            }}
          >
            {isMilestone ? "★ MILESTONE! ★" : "LEVEL UP!"}
          </div>
          <div
            className="text-lg font-bold"
            style={{
              color: "#fff",
              textShadow: "1px 1px 0 #000",
            }}
          >
            Lv.{newLevel}
          </div>
        </div>

        {/* 힌트 */}
        <div
          className="text-[8px] ml-2"
          style={{ color: "rgba(255,255,255,0.6)" }}
        >
          [SPACE]<br />스탯 확인
        </div>
      </div>
    </div>
  );
}
