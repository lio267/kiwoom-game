"use client";

/**
 * EXP 바 UI 컴포넌트
 *
 * 화면 하단에 표시되는 경험치 바
 * - 픽셀 아트 스타일
 * - 레벨 표시
 * - EXP 바
 * - 현재/필요 EXP 텍스트
 */

import { usePlayerHeroStore } from "@/lib/playerHero";
import { getHeroByClass } from "@/lib/playerHero/data";

interface ExpBarProps {
  className?: string;
}

export function ExpBar({ className = "" }: ExpBarProps) {
  const heroClass = usePlayerHeroStore((s) => s.heroClass);
  const level = usePlayerHeroStore((s) => s.level);
  const exp = usePlayerHeroStore((s) => s.exp);
  const getRequiredExp = usePlayerHeroStore((s) => s.getRequiredExp);
  const getExpProgress = usePlayerHeroStore((s) => s.getExpProgress);

  if (!heroClass) return null;

  const hero = getHeroByClass(heroClass);
  const requiredExp = getRequiredExp();
  const progress = getExpProgress();
  const isMaxLevel = level >= 255;

  return (
    <div
      className={`flex items-center gap-3 ${className}`}
      style={{
        fontFamily: '"Press Start 2P", "DungGeunMo", monospace',
      }}
    >
      {/* 영웅 아이콘 & 레벨 */}
      <div className="flex items-center gap-2">
        <span className="text-xl">{hero?.icon || "⚔️"}</span>
        <div
          className="px-2 py-1 rounded text-xs font-bold"
          style={{
            background: "linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)",
            border: `2px solid ${hero?.color || "#4a5568"}`,
            color: hero?.color || "#fff",
            minWidth: "60px",
            textAlign: "center",
          }}
        >
          Lv.{level}
        </div>
      </div>

      {/* EXP 바 */}
      <div className="flex-1 max-w-[200px]">
        {/* 바 컨테이너 */}
        <div
          className="relative h-4 rounded overflow-hidden"
          style={{
            background: "#1a1a2e",
            border: "2px solid #4a5568",
            boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5)",
          }}
        >
          {/* EXP 게이지 */}
          <div
            className="absolute inset-0 transition-all duration-300"
            style={{
              width: isMaxLevel ? "100%" : `${progress * 100}%`,
              background: isMaxLevel
                ? "linear-gradient(90deg, #FFD700 0%, #FFA500 50%, #FFD700 100%)"
                : "linear-gradient(90deg, #3b82f6 0%, #60a5fa 50%, #3b82f6 100%)",
              boxShadow: isMaxLevel
                ? "0 0 8px #FFD700"
                : "0 0 4px #3b82f6",
            }}
          />

          {/* 픽셀 오버레이 (줄무늬 효과) */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,0,0,0.1) 2px, rgba(0,0,0,0.1) 4px)",
            }}
          />

          {/* EXP 텍스트 */}
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              fontSize: "8px",
              color: "#fff",
              textShadow: "1px 1px 0 #000, -1px -1px 0 #000",
            }}
          >
            {isMaxLevel ? (
              <span style={{ color: "#FFD700" }}>MAX</span>
            ) : (
              <span>
                {exp} / {requiredExp}
              </span>
            )}
          </div>
        </div>

        {/* EXP 라벨 */}
        <div
          className="text-center mt-0.5"
          style={{
            fontSize: "6px",
            color: "#6b7280",
          }}
        >
          EXP
        </div>
      </div>
    </div>
  );
}

/**
 * 미니 EXP 바 (게임 화면 오버레이용)
 */
export function MiniExpBar() {
  const heroClass = usePlayerHeroStore((s) => s.heroClass);
  const level = usePlayerHeroStore((s) => s.level);
  const getExpProgress = usePlayerHeroStore((s) => s.getExpProgress);

  if (!heroClass) return null;

  const progress = getExpProgress();
  const isMaxLevel = level >= 255;
  const hero = getHeroByClass(heroClass);

  return (
    <div
      className="flex items-center gap-2"
      style={{
        fontFamily: '"Press Start 2P", "DungGeunMo", monospace',
      }}
    >
      {/* 레벨 배지 */}
      <div
        className="flex items-center gap-1 px-2 py-1 rounded"
        style={{
          background: "rgba(0, 0, 0, 0.7)",
          border: `1px solid ${hero?.color || "#4a5568"}`,
        }}
      >
        <span className="text-sm">{hero?.icon || "⚔️"}</span>
        <span
          className="text-[10px] font-bold"
          style={{ color: hero?.color || "#fff" }}
        >
          {level}
        </span>
      </div>

      {/* EXP 미니 바 */}
      <div
        className="w-24 h-2 rounded overflow-hidden"
        style={{
          background: "rgba(0, 0, 0, 0.7)",
          border: "1px solid #4a5568",
        }}
      >
        <div
          className="h-full transition-all duration-300"
          style={{
            width: isMaxLevel ? "100%" : `${progress * 100}%`,
            background: isMaxLevel
              ? "#FFD700"
              : "linear-gradient(90deg, #3b82f6, #60a5fa)",
          }}
        />
      </div>
    </div>
  );
}
