"use client";

/**
 * 디버그 패널 - 개발 모드에서만 표시
 * 가챠 시스템 상태를 실시간으로 모니터링
 */

import { useState, useEffect, useMemo } from "react";
import {
  useHeroStore,
  HEROES,
  PITY_CONFIG,
  MAX_DEPLOYED_HEROES,
  checkRarityInvariants,
  checkHeroPoolInvariants,
  getHeroCountByGrade,
} from "@/lib/gacha";
import type { PullResult, HeroGrade } from "@/lib/gacha";

interface DebugPanelProps {
  gold: number;
  lastSpendGoldResult?: boolean | null;
}

const GRADE_COLORS: Record<HeroGrade, string> = {
  C: "text-gray-400",
  B: "text-green-400",
  A: "text-blue-400",
  S: "text-purple-400",
  SS: "text-amber-400",
};

export function DebugPanel({ gold, lastSpendGoldResult }: DebugPanelProps) {
  // 모든 hooks는 조건부 return 전에 호출되어야 함 (Rules of Hooks)
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const gachaState = useHeroStore((s) => s.gachaState);
  const ownedHeroes = useHeroStore((s) => s.ownedHeroes);
  const lastDrawResults = useHeroStore((s) => s.lastDrawResults);
  const deck = useHeroStore((s) => s.deck);
  const deployedHeroes = useHeroStore((s) => s.deployedHeroes);

  // 불변성 검사 (메모이제이션)
  const invariantCheck = useMemo(() => {
    const rarityCheck = checkRarityInvariants();
    const heroPoolCheck = checkHeroPoolInvariants();
    return {
      valid: rarityCheck.valid && heroPoolCheck.valid,
      errors: [...rarityCheck.errors, ...heroPoolCheck.errors],
      warnings: [...rarityCheck.warnings, ...heroPoolCheck.warnings],
    };
  }, []);

  // 등급별 영웅 수
  const heroCountByGrade = useMemo(() => getHeroCountByGrade(), []);

  // 클라이언트에서만 마운트
  useEffect(() => {
    setMounted(true);
  }, []);

  // 개발 모드에서만 표시 또는 SSR 중에는 렌더링하지 않음
  if (process.env.NODE_ENV !== "development" || !mounted) {
    return null;
  }

  const pityCounter = gachaState.pullsSinceLastSS;
  const softPityProgress = Math.max(0, pityCounter - PITY_CONFIG.softPityStart);
  const isSoftPity = pityCounter >= PITY_CONFIG.softPityStart;

  // 현재 SS 확률 계산
  const currentSSProb = isSoftPity
    ? 0.01 + softPityProgress * PITY_CONFIG.softPityIncrement
    : 0.01;

  // 덱 영웅 수
  const deckHeroCount = deck.filter((slot) => slot.heroId !== null).length;

  return (
    <div className="rounded-xl border border-dashed border-amber-500/50 bg-amber-950/20 p-3">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between text-sm font-semibold text-amber-400"
      >
        <span>🐛 Debug Panel</span>
        <span className="text-xs opacity-70">{isOpen ? "▼" : "▶"}</span>
      </button>

      {isOpen && (
        <div className="mt-3 space-y-3 text-xs">
          {/* 불변성 검사 결과 */}
          {!invariantCheck.valid && (
            <div className="rounded bg-red-950/50 border border-red-500/50 p-2">
              <span className="text-red-400 font-semibold">
                불변성 검사 실패!
              </span>
              <ul className="mt-1 list-disc list-inside text-red-300">
                {invariantCheck.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {invariantCheck.warnings.length > 0 && (
            <div className="rounded bg-amber-950/50 border border-amber-500/50 p-2">
              <span className="text-amber-400 font-semibold">경고</span>
              <ul className="mt-1 list-disc list-inside text-amber-300">
                {invariantCheck.warnings.map((warn, i) => (
                  <li key={i}>{warn}</li>
                ))}
              </ul>
            </div>
          )}

          {invariantCheck.valid && invariantCheck.warnings.length === 0 && (
            <div className="rounded bg-green-950/50 border border-green-500/50 p-2">
              <span className="text-green-400 font-semibold">
                불변성 검사 통과
              </span>
            </div>
          )}

          {/* 기본 정보 */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded bg-black/30 p-2">
              <span className="text-muted-foreground">영웅 카탈로그</span>
              <p className="font-mono font-bold text-foreground">
                {HEROES.length}명
              </p>
            </div>
            <div className="rounded bg-black/30 p-2">
              <span className="text-muted-foreground">보유 영웅</span>
              <p className="font-mono font-bold text-foreground">
                {ownedHeroes.length}명
              </p>
            </div>
            <div className="rounded bg-black/30 p-2">
              <span className="text-muted-foreground">덱 영웅</span>
              <p className="font-mono font-bold text-foreground">
                {deckHeroCount}/3명
              </p>
            </div>
            <div className="rounded bg-black/30 p-2">
              <span className="text-muted-foreground">배치된 영웅</span>
              <p className="font-mono font-bold text-cyan-400">
                {deployedHeroes.length}/{MAX_DEPLOYED_HEROES}명
              </p>
            </div>
            <div className="rounded bg-black/30 p-2">
              <span className="text-muted-foreground">보유 골드</span>
              <p className="font-mono font-bold text-yellow-400">{gold}</p>
            </div>
          </div>

          {/* 천장 정보 */}
          <div className="rounded bg-black/30 p-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">SS 천장 카운터</span>
              <span
                className={`font-mono font-bold ${isSoftPity ? "text-amber-400" : "text-foreground"}`}
              >
                {pityCounter} / {PITY_CONFIG.hardPity}
              </span>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="text-muted-foreground">소프트 천장 진행</span>
              <span className="font-mono text-foreground">
                {softPityProgress > 0 ? `+${softPityProgress}` : "미적용"}
              </span>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="text-muted-foreground">현재 SS 확률</span>
              <span className="font-mono text-amber-400">
                {(currentSSProb * 100).toFixed(2)}%
              </span>
            </div>
          </div>

          {/* spendGold 결과 */}
          {lastSpendGoldResult !== undefined && (
            <div className="rounded bg-black/30 p-2">
              <span className="text-muted-foreground">
                마지막 spendGold 결과
              </span>
              <p
                className={`font-mono font-bold ${
                  lastSpendGoldResult === null
                    ? "text-muted-foreground"
                    : lastSpendGoldResult
                      ? "text-green-400"
                      : "text-red-400"
                }`}
              >
                {lastSpendGoldResult === null
                  ? "N/A"
                  : lastSpendGoldResult
                    ? "SUCCESS"
                    : "FAILED"}
              </p>
            </div>
          )}

          {/* 최근 뽑기 결과 */}
          <div className="rounded bg-black/30 p-2">
            <span className="text-muted-foreground">
              최근 뽑기 결과 (최대 10개)
            </span>
            {lastDrawResults.length === 0 ? (
              <p className="mt-1 text-muted-foreground italic">없음</p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-1">
                {lastDrawResults.map((result, i) => (
                  <ResultBadge key={i} result={result} />
                ))}
              </div>
            )}
          </div>

          {/* 등급별 영웅 분포 */}
          <div className="rounded bg-black/30 p-2">
            <span className="text-muted-foreground">등급별 영웅 분포</span>
            <div className="mt-1 flex gap-2 text-xs">
              {(["SS", "S", "A", "B", "C"] as HeroGrade[]).map((grade) => (
                <span key={grade} className={GRADE_COLORS[grade]}>
                  {grade}:{heroCountByGrade[grade]}
                </span>
              ))}
            </div>
          </div>

          {/* 배치된 영웅 상세 */}
          {deployedHeroes.length > 0 && (
            <div className="rounded bg-black/30 p-2">
              <span className="text-muted-foreground">배치된 영웅 상태</span>
              <div className="mt-2 space-y-1">
                {deployedHeroes.map((hero) => (
                  <div
                    key={hero.instanceId}
                    className="flex justify-between items-center text-[10px]"
                  >
                    <span className="text-cyan-400">{hero.heroId}</span>
                    <span className="text-muted-foreground">
                      DMG:{hero.computedStats.damage} |
                      DPS:{hero.computedStats.estimatedDps} |
                      RNG:{hero.computedStats.range}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ResultBadge({ result }: { result: PullResult }) {
  const { hero, isNew } = result;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] ${GRADE_COLORS[hero.grade]} bg-black/50`}
      title={`${hero.name} (${hero.grade})`}
    >
      <span>{hero.icon}</span>
      <span>{hero.grade}</span>
      {isNew && <span className="text-emerald-400">NEW</span>}
    </span>
  );
}
