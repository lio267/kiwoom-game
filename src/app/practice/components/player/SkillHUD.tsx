"use client";

/**
 * 스킬 HUD
 *
 * Q/W/E 버튼 + 쿨다운 표시 + HP 바
 */

import { usePlayerHeroStore, getHeroByClass } from "@/lib/playerHero";

export function SkillHUD() {
  const heroClass = usePlayerHeroStore((s) => s.heroClass);
  const hp = usePlayerHeroStore((s) => s.hp);
  const maxHp = usePlayerHeroStore((s) => s.maxHp);
  const isAlive = usePlayerHeroStore((s) => s.isAlive);
  const cooldowns = usePlayerHeroStore((s) => s.skillCooldowns);
  const skillLevels = usePlayerHeroStore((s) => s.skillLevels);
  const useSkill = usePlayerHeroStore((s) => s.useSkill);

  if (!heroClass) return null;

  const heroDef = getHeroByClass(heroClass);
  if (!heroDef) return null;

  const hpPercent = (hp / maxHp) * 100;

  const handleSkillClick = (key: "Q" | "W" | "E") => {
    useSkill(key, performance.now());
  };

  return (
    <div className="mt-2 py-2 px-3 rounded-lg bg-gray-900/90 border border-gray-700 flex flex-col items-center gap-2">
      {/* HP 바 + 스킬 버튼을 한 줄에 배치 */}
      <div className="flex items-center gap-4">
        {/* HP 바 */}
        <div className="flex items-center gap-2">
          <span className="text-lg">{heroDef.icon}</span>
          <div className="w-32 h-3 bg-gray-700 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-200 ${
                hpPercent > 50
                  ? "bg-green-500"
                  : hpPercent > 25
                  ? "bg-yellow-500"
                  : "bg-red-500"
              }`}
              style={{ width: `${hpPercent}%` }}
            />
          </div>
          <span className="text-xs font-mono text-white min-w-[50px]">
            {hp}/{maxHp}
          </span>
        </div>

        {/* 구분선 */}
        <div className="w-px h-8 bg-gray-600" />

        {/* 스킬 버튼들 */}
        <div className="flex gap-1.5">
          {(["Q", "W", "E"] as const).map((key, index) => {
            const skill = heroDef.skills[index];
            const cd = cooldowns[key];
            const level = skillLevels[key].level;
            const isOnCooldown = cd > 0;
            const cdPercent = isOnCooldown ? (cd / skill.cooldown) * 100 : 0;

            return (
              <button
                key={key}
                onClick={() => handleSkillClick(key)}
                disabled={!isAlive || isOnCooldown}
                className={`
                  relative w-12 h-12 rounded-md border-2 overflow-hidden
                  transition-all duration-150 select-none
                  ${isOnCooldown
                    ? "border-gray-600 opacity-70"
                    : "border-white/80 hover:border-yellow-400 hover:scale-105"
                  }
                  ${!isAlive ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                `}
                style={{
                  backgroundColor: isOnCooldown ? "#333" : heroDef.color + "40",
                }}
                title={`${skill.name} Lv.${level} - ${skill.description}`}
              >
                {/* 스킬 이름 */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                  <span className="text-[10px] font-bold leading-tight">{skill.name}</span>
                </div>

                {/* 쿨다운 오버레이 */}
                {isOnCooldown && (
                  <div
                    className="absolute inset-0 bg-black/60"
                    style={{
                      clipPath: `inset(${100 - cdPercent}% 0 0 0)`,
                    }}
                  />
                )}

                {/* 쿨다운 숫자 */}
                {isOnCooldown && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-white text-lg font-bold">
                      {Math.ceil(cd)}
                    </span>
                  </div>
                )}

                {/* 키 힌트 */}
                <div className="absolute top-0 left-0 bg-black/70 text-white text-[10px] px-1 py-0.5 rounded-br font-bold">
                  {key}
                </div>

                {/* 레벨 표시 */}
                <div className={`absolute bottom-0 right-0 text-[9px] px-1 py-0.5 rounded-tl font-bold ${
                  level >= 20 ? "bg-purple-500 text-white" :
                  level >= 10 ? "bg-amber-500 text-white" :
                  level > 1 ? "bg-emerald-500 text-white" :
                  "bg-black/70 text-gray-300"
                }`}>
                  {level}
                </div>
              </button>
            );
          })}
        </div>

        {/* 사망 시 표시 */}
        {!isAlive && (
          <span className="text-red-500 font-bold text-sm animate-pulse ml-2">
            💀 사망
          </span>
        )}
      </div>

      {/* 조작 힌트 */}
      <div className="text-[10px] text-gray-400">
        방향키 이동 | Q/W/E 스킬 | T 자동공격
      </div>
    </div>
  );
}
