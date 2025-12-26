"use client";

/**
 * Portfolio Defense - 게임 결과 리포트
 * 플레이 패턴을 해석하여 투자 교훈을 전달
 */

import { useGameStore, type InvestorType, TOWER_CONFIGS } from "./store/useGameStore";
import { Button } from "@/components/ui/button";

// 투자 성향별 해석 정보
const INVESTOR_INTERPRETATIONS: Record<
  InvestorType,
  {
    emoji: string;
    color: string;
    bgColor: string;
    borderColor: string;
    headline: string;
    interpretation: string;
    lesson: string;
    realWorldExample: string;
    question: string;
  }
> = {
  "안정추구형": {
    emoji: "🛡️",
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-50 dark:bg-blue-950/30",
    borderColor: "border-blue-200 dark:border-blue-800",
    headline: "안정을 선택한 대가",
    interpretation:
      "당신은 리스크를 최소화하는 데 집중했습니다. 안정형 자산 위주의 포트폴리오는 변동성을 잘 버텼지만, 높은 유지비와 기회비용 적에 대한 취약점이 드러났을 것입니다.",
    lesson:
      "안정성에는 비용이 따릅니다. 예금과 채권의 '안전함'은 인플레이션 대비 실질 수익률 하락이라는 숨은 비용이 있습니다.",
    realWorldExample:
      "2020년대 저금리 시대, 예금만 고수한 투자자들은 물가상승으로 실질 구매력이 하락했습니다.",
    question: "정말 '안전한' 자산이란 무엇일까요?",
  },
  "균형투자형": {
    emoji: "⚖️",
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-50 dark:bg-emerald-950/30",
    borderColor: "border-emerald-200 dark:border-emerald-800",
    headline: "균형의 딜레마",
    interpretation:
      "다양한 자산을 배치해 리스크를 분산했습니다. 어떤 상황에서도 완전히 무력해지지는 않았지만, 특정 국면에서 압도적인 성과를 내기도 어려웠을 것입니다.",
    lesson:
      "분산투자는 리스크를 줄이지만, 동시에 수익의 상한선도 낮춥니다. '적당히 좋은' 결과는 '최고' 결과가 아닙니다.",
    realWorldExample:
      "60:40 포트폴리오는 장기적으로 안정적이지만, 2022년처럼 주식과 채권이 동시에 하락할 때는 분산의 효과가 약해집니다.",
    question: "분산은 만능 해결책일까요, 아니면 결정을 미루는 것일까요?",
  },
  "공격투자형": {
    emoji: "🚀",
    color: "text-orange-600 dark:text-orange-400",
    bgColor: "bg-orange-50 dark:bg-orange-950/30",
    borderColor: "border-orange-200 dark:border-orange-800",
    headline: "공격의 양면",
    interpretation:
      "높은 수익을 노리며 공격적으로 투자했습니다. 기회를 잡았을 때의 보상은 컸지만, 변동성에 취약해 예상치 못한 손실을 입었을 수 있습니다.",
    lesson:
      "높은 수익에는 높은 리스크가 따릅니다. 문제는 리스크가 언제, 어떤 형태로 현실화되는지 예측하기 어렵다는 점입니다.",
    realWorldExample:
      "2021년 테마주와 밈주식에 집중 투자한 사람들은 빠른 수익을 얻었지만, 2022년 급락장에서 큰 손실을 경험했습니다.",
    question: "당신이 감수할 수 있는 최대 손실은 얼마인가요?",
  },
  "현금보유형": {
    emoji: "💵",
    color: "text-gray-600 dark:text-gray-400",
    bgColor: "bg-gray-50 dark:bg-gray-950/30",
    borderColor: "border-gray-200 dark:border-gray-800",
    headline: "기회비용의 무게",
    interpretation:
      "골드를 많이 보유하며 신중하게 행동했습니다. 하지만 투자하지 않은 현금은 적을 막지 못했고, 기회비용 적에게 오히려 빼앗겼을 수도 있습니다.",
    lesson:
      "현금은 '선택권'을 주지만, 그 선택권을 사용하지 않으면 가치가 사라집니다. 투자하지 않는 것도 하나의 '선택'이며, 그 대가가 있습니다.",
    realWorldExample:
      "완벽한 타이밍을 기다리다 아무것도 하지 않은 투자자는, 시장이 오를 때도 내릴 때도 참여하지 못한 채 지켜만 봅니다.",
    question: "'언젠가'는 정말 올까요? 그때까지 무엇을 잃고 있나요?",
  },
  "무계획형": {
    emoji: "🎲",
    color: "text-rose-600 dark:text-rose-400",
    bgColor: "bg-rose-50 dark:bg-rose-950/30",
    borderColor: "border-rose-200 dark:border-rose-800",
    headline: "전략 없는 투자",
    interpretation:
      "명확한 전략 없이 게임을 진행했습니다. 이는 '운'에 의존하는 것이며, 운은 영원하지 않습니다.",
    lesson:
      "시장은 때로 운으로 이길 수 있지만, 장기적으로는 전략과 원칙이 있는 사람이 살아남습니다.",
    realWorldExample:
      "뉴스나 지인 추천으로 투자를 결정하는 것은 도박과 다르지 않습니다. 자신만의 투자 철학이 필요합니다.",
    question: "당신의 투자 원칙은 무엇인가요?",
  },
};

export function Report() {
  const investorType = useGameStore((s) => s.investorType);
  const stats = useGameStore((s) => s.stats);
  const wave = useGameStore((s) => s.wave);
  const resetGame = useGameStore((s) => s.resetGame);

  if (!investorType) return null;

  const info = INVESTOR_INTERPRETATIONS[investorType];
  const playTime = Math.floor((stats.endTime - stats.startTime) / 1000);
  const minutes = Math.floor(playTime / 60);
  const seconds = playTime % 60;

  // 플레이 분석
  const totalTowers = stats.towersBuilt.STABILITY + stats.towersBuilt.GROWTH + stats.towersBuilt.AGGRESSIVE;
  const avgGold = stats.avgGoldHeld.length > 0
    ? Math.floor(stats.avgGoldHeld.reduce((a, b) => a + b, 0) / stats.avgGoldHeld.length)
    : 0;
  const goldEfficiency = stats.goldEarned > 0
    ? Math.floor((stats.goldEarned - stats.goldLostToMaintenance - stats.goldStolenByEnemies) / stats.goldEarned * 100)
    : 0;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 animate-in fade-in duration-500">
      {/* 헤더 */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-foreground">게임 종료</h2>
        <p className="text-muted-foreground">
          당신의 플레이 패턴이 말해주는 것
        </p>
      </div>

      {/* 메인 해석 카드 */}
      <div
        className={`rounded-2xl border-2 p-6 ${info.bgColor} ${info.borderColor}`}
      >
        <div className="flex items-center gap-4 mb-4">
          <span className="text-5xl">{info.emoji}</span>
          <div>
            <p className="text-sm text-muted-foreground">투자 성향 분석</p>
            <h3 className={`text-2xl font-bold ${info.color}`}>
              {investorType}
            </h3>
            <p className="text-lg font-medium text-foreground mt-1">{info.headline}</p>
          </div>
        </div>

        {/* 해석 */}
        <div className="space-y-4 text-foreground">
          <p className="leading-relaxed">{info.interpretation}</p>

          <div className="p-3 rounded-lg bg-background/50">
            <p className="font-semibold text-sm mb-1">교훈</p>
            <p className="text-sm text-muted-foreground">{info.lesson}</p>
          </div>

          <div className="p-3 rounded-lg bg-background/50">
            <p className="font-semibold text-sm mb-1">실제 사례</p>
            <p className="text-sm text-muted-foreground">{info.realWorldExample}</p>
          </div>
        </div>
      </div>

      {/* 핵심 질문 */}
      <div className="rounded-xl border border-border bg-card p-4 text-center">
        <p className="text-sm text-muted-foreground mb-2">생각해볼 질문</p>
        <p className="text-lg font-medium text-foreground italic">
          "{info.question}"
        </p>
      </div>

      {/* 게임 통계 */}
      <div className="rounded-xl border border-border bg-card p-4 space-y-4">
        <h4 className="font-semibold text-foreground">플레이 기록</h4>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatItem label="도달 웨이브" value={`${wave}`} />
          <StatItem label="플레이 시간" value={`${minutes}:${seconds.toString().padStart(2, "0")}`} />
          <StatItem label="처치한 리스크" value={`${stats.enemiesKilled}`} />
          <StatItem label="놓친 리스크" value={`${stats.enemiesLeaked}`} />
        </div>

        <div className="border-t border-border pt-3">
          <p className="text-xs text-muted-foreground mb-2">자산 배치 현황</p>
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center p-2 rounded-lg bg-blue-500/20">
              <p className="text-lg font-bold text-blue-400">{stats.towersBuilt.STABILITY}</p>
              <p className="text-xs text-muted-foreground">안정형</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-emerald-500/20">
              <p className="text-lg font-bold text-emerald-400">{stats.towersBuilt.GROWTH}</p>
              <p className="text-xs text-muted-foreground">성장형</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-orange-500/20">
              <p className="text-lg font-bold text-orange-400">{stats.towersBuilt.AGGRESSIVE}</p>
              <p className="text-xs text-muted-foreground">공격형</p>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-3">
          <p className="text-xs text-muted-foreground mb-2">자금 흐름</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="p-2 rounded-lg bg-secondary text-center">
              <p className="font-bold text-green-400">{stats.goldEarned}</p>
              <p className="text-muted-foreground">획득 골드</p>
            </div>
            <div className="p-2 rounded-lg bg-secondary text-center">
              <p className="font-bold text-amber-400">{stats.goldLostToMaintenance}</p>
              <p className="text-muted-foreground">유지비 지출</p>
            </div>
            <div className="p-2 rounded-lg bg-secondary text-center">
              <p className="font-bold text-red-400">{stats.goldStolenByEnemies}</p>
              <p className="text-muted-foreground">빼앗긴 골드</p>
            </div>
            <div className="p-2 rounded-lg bg-secondary text-center">
              <p className="font-bold text-foreground">{avgGold}</p>
              <p className="text-muted-foreground">평균 보유량</p>
            </div>
          </div>
        </div>

        {/* 약화 횟수가 있으면 표시 */}
        {stats.timesWeakened > 0 && (
          <div className="border-t border-border pt-3">
            <div className="p-2 rounded-lg bg-red-500/20 text-center">
              <p className="text-red-400 text-sm">
                유지비 미납으로 <span className="font-bold">{stats.timesWeakened}회</span> 타워 약화됨
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                자산을 유지하는 것에도 비용이 따릅니다
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 핵심 메시지 */}
      <div className="rounded-xl border-2 border-dashed border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/30 p-4">
        <p className="text-center text-indigo-700 dark:text-indigo-300 font-medium">
          "모든 리스크를 관리하려다<br/>
          아무 기회도 잡지 못할 수 있다"
        </p>
        <p className="text-center text-xs text-muted-foreground mt-2">
          완벽한 포트폴리오는 없습니다. 중요한 것은 trade-off를 이해하고<br/>
          자신의 상황에 맞는 선택을 하는 것입니다.
        </p>
      </div>

      {/* 다시하기 버튼 */}
      <div className="flex justify-center pt-4">
        <Button onClick={resetGame} size="lg" className="px-8">
          다시 플레이하기
        </Button>
      </div>

      {/* 면책 조항 */}
      <p className="text-xs text-center text-muted-foreground pb-4">
        이 결과는 게임 내 행동 패턴을 기반으로 한 참고용 해석이며,<br />
        실제 투자 결정에는 전문가 상담을 권장합니다.
      </p>
    </div>
  );
}

// ============================================
// 하위 컴포넌트
// ============================================

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center p-2 rounded-lg bg-secondary">
      <p className="text-lg font-bold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
