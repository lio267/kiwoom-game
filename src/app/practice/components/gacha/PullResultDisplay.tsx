"use client";

/**
 * 가챠 뽑기 결과 표시
 */

import { Button } from "@/components/ui/button";
import type { PullResult, HeroGrade } from "@/lib/gacha";

interface PullResultDisplayProps {
  results: PullResult[];
  onClose: () => void;
}

const GRADE_COLORS: Record<HeroGrade, string> = {
  C: "text-gray-400 border-gray-400/30 bg-gray-400/10",
  B: "text-green-400 border-green-400/30 bg-green-400/10",
  A: "text-blue-400 border-blue-400/30 bg-blue-400/10",
  S: "text-purple-400 border-purple-400/30 bg-purple-400/10",
  SS: "text-amber-400 border-amber-400/30 bg-amber-400/10 animate-pulse",
};

const GRADE_BG: Record<HeroGrade, string> = {
  C: "from-gray-900 to-gray-800",
  B: "from-green-900/50 to-green-800/30",
  A: "from-blue-900/50 to-blue-800/30",
  S: "from-purple-900/50 to-purple-800/30",
  SS: "from-amber-900/50 to-amber-800/30",
};

export function PullResultDisplay({ results, onClose }: PullResultDisplayProps) {
  const isSinglePull = results.length === 1;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-border rounded-2xl p-6 max-w-lg w-full max-h-[80vh] overflow-auto">
        <h3 className="text-xl font-bold text-center mb-4">
          🎉 뽑기 결과
        </h3>

        {isSinglePull ? (
          <SingleResult result={results[0]} />
        ) : (
          <MultiResult results={results} />
        )}

        <Button onClick={onClose} className="w-full mt-4">
          확인
        </Button>
      </div>
    </div>
  );
}

function SingleResult({ result }: { result: PullResult }) {
  const hero = result.hero;
  const gradeColor = GRADE_COLORS[hero.grade];
  const gradeBg = GRADE_BG[hero.grade];

  return (
    <div
      className={`rounded-xl border-2 p-6 text-center bg-gradient-to-b ${gradeBg} ${gradeColor}`}
    >
      <div className="text-6xl mb-4">{hero.icon}</div>
      <div className="text-sm font-bold opacity-70">{hero.grade}급</div>
      <div className="text-2xl font-bold mt-1">{hero.name}</div>
      <p className="text-sm text-muted-foreground mt-2">{hero.description}</p>

      {result.isNew ? (
        <div className="mt-4 inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-bold">
          ✨ NEW!
        </div>
      ) : (
        <div className="mt-4 inline-block px-3 py-1 rounded-full bg-secondary text-muted-foreground text-sm">
          조각 +{result.shardsGained}
        </div>
      )}

      {result.isPity && (
        <div className="mt-2 text-amber-400 text-sm">
          🎯 천장 달성!
        </div>
      )}
    </div>
  );
}

function MultiResult({ results }: { results: PullResult[] }) {
  // S급 이상 먼저 정렬
  const sorted = [...results].sort((a, b) => {
    const order: HeroGrade[] = ["SS", "S", "A", "B", "C"];
    return order.indexOf(a.hero.grade) - order.indexOf(b.hero.grade);
  });

  return (
    <div className="grid grid-cols-5 gap-2">
      {sorted.map((result, i) => {
        const hero = result.hero;
        const gradeColor = GRADE_COLORS[hero.grade];

        return (
          <div
            key={i}
            className={`rounded-lg border p-2 text-center ${gradeColor}`}
          >
            <div className="text-2xl">{hero.icon}</div>
            <div className="text-[10px] font-bold mt-1">{hero.grade}</div>
            <div className="text-[10px] truncate">{hero.name}</div>
            {result.isNew && (
              <div className="text-[8px] text-emerald-400">NEW</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
