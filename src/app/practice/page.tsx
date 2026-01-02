"use client";

/**
 * Portfolio Defense - 메인 페이지
 * 투자의 trade-off를 체험하는 게임
 */

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useState, useEffect } from "react";
import {
  useGameStore,
  TOWER_CONFIGS,
  TOWER_COLORS,
  ENEMY_CONFIGS,
  ENEMY_COLORS,
  MARKET_PHASES,
  MAX_TOWER_LEVEL,
  type TowerType,
  type EnemyType,
} from "./store/useGameStore";
import { Report } from "./Report";
import { Button } from "@/components/ui/button";
import { HelpDialog, useHelpDialog } from "./components/gacha";
import { CardPanel } from "./components/cards/CardPanel";
import { useCheatEasterEgg, CheatPanel } from "@/lib/cheats";
import {
  TOWER_EFFECT_DESCRIPTIONS,
  getTowerBuildCostForUI,
  getUpgradeCostForUI,
  getUpgradePreview,
} from "@/lib/balance";
import { GearShopModal, HeroChangeShopModal, SkillShopModal } from "./components/shops";
import { HeroSelectModal } from "./components/player/HeroSelectModal";
import { SkillHUD } from "./components/player/SkillHUD";
import { LevelUpToast } from "./components/player/LevelUpToast";
import { StatsPanel } from "./components/player/StatsPanel";
import { MiniExpBar } from "./components/player/ExpBar";
import { DebugOverlay } from "./components/debug/DebugOverlay";
import { usePlayerHeroStore, type HeroClass, type LevelUpResult } from "@/lib/playerHero";

// SSR 비활성화
const GameCanvas = dynamic(
  () => import("./GameCanvas").then((mod) => mod.GameCanvas),
  { ssr: false }
);

export default function PracticePage() {
  const phase = useGameStore((s) => s.phase);
  const wave = useGameStore((s) => s.wave);
  const coreHp = useGameStore((s) => s.coreHp);
  const maxCoreHp = useGameStore((s) => s.maxCoreHp);
  const gold = useGameStore((s) => s.gold);
  const towerSlots = useGameStore((s) => s.towerSlots);
  const selectedSlotId = useGameStore((s) => s.selectedSlotId);
  const selectedTowerId = useGameStore((s) => s.selectedTowerId);
  const nextWaveInfo = useGameStore((s) => s.nextWaveInfo);
  const currentWaveInfo = useGameStore((s) => s.currentWaveInfo);
  const prepTimeLeft = useGameStore((s) => s.prepTimeLeft);

  const initGame = useGameStore((s) => s.initGame);
  const startWave = useGameStore((s) => s.startWave);
  const buildTower = useGameStore((s) => s.buildTower);
  const upgradeTower = useGameStore((s) => s.upgradeTower);
  const sellTower = useGameStore((s) => s.sellTower);
  const selectSlot = useGameStore((s) => s.selectSlot);
  const selectTower = useGameStore((s) => s.selectTower);

  // 상점 시스템
  const openShop = useGameStore((s) => s.openShop);
  const openShopModal = useGameStore((s) => s.openShopModal);
  const closeShopModal = useGameStore((s) => s.closeShopModal);

  // 플레이어 영웅 시스템
  const heroClass = usePlayerHeroStore((s) => s.heroClass);
  const selectHero = usePlayerHeroStore((s) => s.selectHero);
  const pendingLevelUps = usePlayerHeroStore((s) => s.pendingLevelUps);
  const dismissLevelUp = usePlayerHeroStore((s) => s.dismissLevelUp);
  const [showHeroSelect, setShowHeroSelect] = useState(false);
  const [showStatsPanel, setShowStatsPanel] = useState(false);

  // 현재 표시할 레벨업 데이터
  const currentLevelUp: LevelUpResult | null = pendingLevelUps.length > 0 ? pendingLevelUps[0] : null;

  // 선택된 타워 정보
  const selectedTower = selectedTowerId
    ? towerSlots.find((s) => s.tower?.id === selectedTowerId)?.tower
    : null;

  const isIdle = phase === "idle";
  const isPrep = phase === "prep";
  const isCombat = phase === "combat";
  const isGameOver = phase === "gameover";

  // Space 키로 스탯 패널 열기
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 입력 필드에서는 무시
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      // Space 키로 스탯 패널 토글 (게임 중일 때만)
      if (e.code === "Space" && (isPrep || isCombat) && heroClass) {
        e.preventDefault();
        setShowStatsPanel((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPrep, isCombat, heroClass]);

  // 가챠 시스템 연동
  const setGold = useGameStore((s) => s.setGold);

  const handleSpendGold = useCallback((amount: number): boolean => {
    const currentGold = useGameStore.getState().gold;
    if (currentGold < amount) return false;
    setGold(currentGold - amount);
    return true;
  }, [setGold]);

  const handleAddGold = useCallback((amount: number): void => {
    const currentGold = useGameStore.getState().gold;
    setGold(currentGold + amount);
  }, [setGold]);

  // 게임 시작 핸들러 (영웅 선택 모달 표시)
  const handleStartGame = useCallback(() => {
    setShowHeroSelect(true);
  }, []);

  // 영웅 선택 완료 핸들러
  const handleHeroSelect = useCallback((selectedClass: HeroClass) => {
    selectHero(selectedClass);
    setShowHeroSelect(false);
    initGame();
  }, [selectHero, initGame]);

  // 도움말 다이얼로그 훅
  const helpDialog = useHelpDialog();

  // 치트 이스터에그 훅 (Tab + 7979)
  useCheatEasterEgg();

  // 배치된 타워 수
  const towerCount = towerSlots.filter((s) => s.tower !== null).length;

  return (
    <div className="min-h-screen bg-background">
      {/* 헤더 */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              ← 홈으로
            </Link>
            <h1 className="text-lg font-bold text-foreground">
              Portfolio Defense
            </h1>
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              투자 체험
            </span>
            <button
              onClick={helpDialog.open}
              className="ml-2 w-6 h-6 rounded-full bg-secondary hover:bg-secondary/80 flex items-center justify-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              title="도움말 (? 또는 H)"
            >
              ?
            </button>
          </div>

          {/* 상태 표시 */}
          {(isPrep || isCombat) && (
            <div className="flex items-center gap-6 text-sm">
              {/* 영웅 레벨 & EXP 바 */}
              {heroClass && <MiniExpBar />}

              <div className="flex items-center gap-2">
                <span className="text-yellow-500 font-bold">💰 {gold}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Wave</span>
                <span className="font-bold text-foreground">{isPrep ? wave + 1 : wave}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">HP</span>
                <div className="w-20 h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all duration-300"
                    style={{ width: `${(coreHp / maxCoreHp) * 100}%` }}
                  />
                </div>
                <span className="font-bold text-foreground">
                  {coreHp}/{maxCoreHp}
                </span>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        {isGameOver ? (
          <Report />
        ) : (
          <div className="flex flex-col lg:flex-row gap-6">
            {/* 게임 캔버스 */}
            <div className="flex-1 flex flex-col">
              <GameCanvas />

              {/* 플레이어 영웅 스킬 HUD (전투 중) - 캔버스 바로 아래 */}
              {(isPrep || isCombat) && heroClass && <SkillHUD />}

              {/* 캔버스 하단 안내 */}
              {isPrep && nextWaveInfo && (
                <div className="mt-2">
                  <div className="text-center p-2 rounded-lg text-sm bg-secondary/50 text-muted-foreground">
                    {nextWaveInfo.warningText}
                  </div>
                </div>
              )}
            </div>

            {/* 사이드 패널 */}
            <div className="w-full lg:w-80 space-y-4">
              {/* 게임 제어 */}
              <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                <h3 className="font-semibold text-foreground">게임 제어</h3>

                {isIdle && (
                  <Button onClick={handleStartGame} className="w-full" size="lg">
                    게임 시작
                  </Button>
                )}

                {isPrep && (
                  <div className="space-y-3">
                    {/* 타이머 */}
                    <div className="text-center">
                      <span className={`text-3xl font-bold ${
                        prepTimeLeft <= 5 ? 'text-red-500' :
                        prepTimeLeft <= 10 ? 'text-amber-500' : 'text-foreground'
                      }`}>
                        {Math.ceil(prepTimeLeft)}초
                      </span>
                    </div>

                    <Button onClick={startWave} className="w-full" size="lg">
                      Wave {wave + 1} 시작
                    </Button>
                  </div>
                )}

                {isCombat && (
                  <div className="text-center py-2">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-red-500 text-sm font-medium">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      전투 중...
                    </span>
                  </div>
                )}

                {/* 장비 상점 버튼 */}
                {(isPrep || isCombat) && (
                  <Button
                    onClick={() => openShopModal("GEAR")}
                    size="sm"
                    variant="outline"
                    className="w-full text-xs"
                  >
                    ⚔ 장비 상점
                  </Button>
                )}
              </div>

              {/* 시장 상황 (웨이브 정보) */}
              {isPrep && nextWaveInfo && (
                <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">다음 시장 상황</h3>
                    <span
                      className="px-2 py-0.5 rounded text-xs font-medium"
                      style={{
                        backgroundColor: `${MARKET_PHASES[nextWaveInfo.marketPhase].color}30`,
                        color: MARKET_PHASES[nextWaveInfo.marketPhase].color
                      }}
                    >
                      {MARKET_PHASES[nextWaveInfo.marketPhase].name}
                    </span>
                  </div>

                  <p className="text-sm text-muted-foreground">
                    {nextWaveInfo.description}
                  </p>

                  {/* 예상 적 타입 */}
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground">예상되는 리스크:</p>
                    <div className="flex flex-wrap gap-2">
                      {[...new Set(nextWaveInfo.enemyTypes)].map((type) => (
                        <span
                          key={type}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs"
                          style={{
                            backgroundColor: `${ENEMY_COLORS[type]}20`,
                            color: ENEMY_COLORS[type]
                          }}
                        >
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ENEMY_COLORS[type] }} />
                          {ENEMY_CONFIGS[type].name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 보상 정보 */}
                  <div className="text-xs">
                    <div className={`p-2 rounded-lg text-center ${nextWaveInfo.goldModifier >= 1 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      골드 보상: x{nextWaveInfo.goldModifier}
                    </div>
                  </div>

                  {/* 용어 설명 */}
                  {nextWaveInfo.termExplanation && (
                    <div className="p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                      <p className="text-xs text-indigo-300 leading-relaxed">
                        💡 {nextWaveInfo.termExplanation}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* 타워 건설 (빈 슬롯 선택 시) - 전투 중에도 가능 */}
              {(isPrep || isCombat) && selectedSlotId && (
                <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">자산 배치</h3>
                    <button
                      onClick={() => selectSlot(null)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      ✕
                    </button>
                  </div>

                  {/* 추가 타워 비용 증가 안내 */}
                  {towerCount > 0 && (
                    <div className="text-xs text-amber-400 bg-amber-500/10 p-2 rounded-lg text-center">
                      ⚠️ {towerCount + 1}번째 타워 - 비용 {Math.round((Math.pow(1.15, towerCount) - 1) * 100)}% 증가
                    </div>
                  )}

                  <div className="space-y-2">
                    {(Object.keys(TOWER_CONFIGS) as TowerType[]).map((type) => {
                      const config = TOWER_CONFIGS[type];
                      // 동적 비용 계산 (n번째 타워)
                      const dynamicCost = getTowerBuildCostForUI(type, towerCount);
                      const canAfford = gold >= dynamicCost;

                      return (
                        <TowerBuildButton
                          key={type}
                          type={type}
                          config={config}
                          dynamicCost={dynamicCost}
                          canAfford={canAfford}
                          onClick={() => buildTower(selectedSlotId, type)}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 타워 정보 (타워 선택 시) - 전투 중에도 가능 */}
              {(isPrep || isCombat) && selectedTower && (
                <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">
                      {TOWER_CONFIGS[selectedTower.type].name} Lv.{selectedTower.level}
                    </h3>
                    <button
                      onClick={() => selectTower(null)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      ✕
                    </button>
                  </div>

                  {/* 약화 상태 경고 */}
                  {selectedTower.weakened && (
                    <div className="p-2 rounded-lg bg-red-500/20 text-red-400 text-xs text-center">
                      ⚠️ 유지비 미납으로 약화됨 (데미지 -50%)
                    </div>
                  )}

                  {/* 스탯 */}
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div className="text-center p-2 rounded-lg bg-secondary">
                      <p className="text-muted-foreground text-xs">공격력</p>
                      <p className="font-bold">{selectedTower.damage}</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-secondary">
                      <p className="text-muted-foreground text-xs">사거리</p>
                      <p className="font-bold">{selectedTower.range}</p>
                    </div>
                    <div className="text-center p-2 rounded-lg bg-secondary">
                      <p className="text-muted-foreground text-xs">속도</p>
                      <p className="font-bold">{(1000 / selectedTower.fireRate).toFixed(1)}/s</p>
                    </div>
                  </div>

                  {/* 유지비 */}
                  <div className="text-xs text-muted-foreground text-center">
                    웨이브당 유지비: {TOWER_CONFIGS[selectedTower.type].maintenance} 골드
                  </div>

                  {/* 상성 정보 */}
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-green-400">강함:</span>
                      {TOWER_CONFIGS[selectedTower.type].strongAgainst.map((e) => (
                        <span key={e} className="px-1 rounded" style={{ backgroundColor: `${ENEMY_COLORS[e]}30`, color: ENEMY_COLORS[e] }}>
                          {ENEMY_CONFIGS[e].name}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-red-400">약함:</span>
                      {TOWER_CONFIGS[selectedTower.type].weakAgainst.map((e) => (
                        <span key={e} className="px-1 rounded" style={{ backgroundColor: `${ENEMY_COLORS[e]}30`, color: ENEMY_COLORS[e] }}>
                          {ENEMY_CONFIGS[e].name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 고유 효과 상태 */}
                  <div className="p-2 rounded-lg bg-indigo-950/30 border border-indigo-600/30">
                    <p className="text-xs text-indigo-300 font-medium">
                      {TOWER_EFFECT_DESCRIPTIONS[selectedTower.type].detail(
                        selectedTower.level,
                        selectedTower.growthStacks
                      )}
                    </p>
                  </div>

                  {/* 업그레이드 레벨 표시 */}
                  <div className="space-y-2">
                    {/* 레벨 진행 바 */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Lv.{selectedTower.level}</span>
                      <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${(selectedTower.level / MAX_TOWER_LEVEL) * 100}%`,
                            backgroundColor: TOWER_COLORS[selectedTower.type]
                          }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">Lv.{MAX_TOWER_LEVEL}</span>
                    </div>

                    {/* 업그레이드 버튼 - 새 밸런스 시스템 */}
                    {selectedTower.level < MAX_TOWER_LEVEL && (() => {
                      const upgradeCost = getUpgradeCostForUI(selectedTower.type, selectedTower.level);
                      const preview = getUpgradePreview(
                        selectedTower.type,
                        selectedTower.level,
                        { damage: selectedTower.damage, fireRate: selectedTower.fireRate, range: selectedTower.range }
                      );
                      const canAffordUpgrade = gold >= upgradeCost;

                      return (
                        <div>
                          <Button
                            onClick={() => upgradeTower(selectedTowerId!)}
                            disabled={!canAffordUpgrade}
                            className="w-full"
                            variant="outline"
                          >
                            업그레이드 (💰 {upgradeCost})
                          </Button>
                          <div className="text-xs text-center mt-1 space-y-0.5">
                            <p className="text-green-400">
                              데미지 {preview.damageIncrease} | DPS {preview.dpsIncrease}
                            </p>
                            <p className="text-muted-foreground">
                              다음: 공격력 {preview.newStats.damage} | 사거리 {preview.newStats.range}
                            </p>
                          </div>
                        </div>
                      );
                    })()}
                    {selectedTower.level >= MAX_TOWER_LEVEL && (
                      <div className="text-center p-2 rounded-lg bg-yellow-500/20">
                        <span className="text-yellow-500 font-semibold text-sm">✨ 최대 레벨 달성!</span>
                      </div>
                    )}
                  </div>

                  {/* 판매 */}
                  <Button
                    onClick={() => sellTower(selectedTowerId!)}
                    size="sm"
                    className="w-full bg-red-500 hover:bg-red-600 text-white"
                  >
                    판매 (+💰 {Math.floor(TOWER_CONFIGS[selectedTower.type].cost * 0.4 * selectedTower.level)})
                  </Button>
                </div>
              )}

              {/* 전략 카드 패널 (준비/전투 중 표시) */}
              {(isIdle || isPrep || isCombat) && (
                <CardPanel
                  gold={gold}
                  onSpendGold={handleSpendGold}
                />
              )}

              {/* 리스크 가이드 */}
              <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                <h3 className="font-semibold text-foreground">리스크 종류</h3>
                <div className="space-y-2 text-sm">
                  {(Object.keys(ENEMY_CONFIGS) as EnemyType[]).map((type) => (
                    <div key={type} className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: ENEMY_COLORS[type] }}
                      />
                      <span className="text-foreground font-medium">
                        {ENEMY_CONFIGS[type].name}
                      </span>
                      <span className="text-muted-foreground text-xs">
                        - {ENEMY_CONFIGS[type].description}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 도움말 */}
              {isIdle && (
                <div className="rounded-xl border border-dashed border-border bg-secondary/30 p-4 space-y-3">
                  <h3 className="font-semibold text-foreground">게임 방법</h3>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• 영웅을 선택하고 방향키(↑↓←→)로 이동</li>
                    <li>• Q/W/E 키로 스킬 사용</li>
                    <li>• 빈 슬롯(+)을 클릭해 자산 배치</li>
                    <li>• 자산마다 강점과 약점이 있음</li>
                    <li>• 기회비용 적(황금색)은 빨리 잡지 않으면 골드를 훔쳐감!</li>
                  </ul>

                  <div className="pt-2 border-t border-border">
                    <p className="text-xs text-center text-muted-foreground italic">
                      "모든 리스크를 관리하려다<br/>
                      아무 기회도 잡지 못할 수 있다"
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* 도움말 다이얼로그 */}
      <HelpDialog isOpen={helpDialog.isOpen} onClose={helpDialog.close} />

      {/* 치트 패널 (Tab + 7979로 열기) */}
      <CheatPanel />

      {/* 장비 상점 모달 */}
      <GearShopModal
        isOpen={openShop === "GEAR"}
        onClose={closeShopModal}
        gold={gold}
        onSpendGold={handleSpendGold}
        onAddGold={handleAddGold}
      />

      {/* 영웅 교체 상점 모달 */}
      <HeroChangeShopModal
        isOpen={openShop === "HERO_CHANGE"}
        onClose={closeShopModal}
      />

      {/* 스킬 강화 상점 모달 */}
      <SkillShopModal
        isOpen={openShop === "SKILL"}
        onClose={closeShopModal}
        gold={gold}
        onSpendGold={handleSpendGold}
      />

      {/* 영웅 선택 모달 */}
      <HeroSelectModal
        open={showHeroSelect}
        onSelect={handleHeroSelect}
        onClose={() => setShowHeroSelect(false)}
      />

      {/* 디버그 오버레이 (F1로 토글) */}
      <DebugOverlay />

      {/* 레벨업 토스트 알림 */}
      <LevelUpToast
        levelUpData={currentLevelUp}
        heroClass={heroClass}
        onDismiss={dismissLevelUp}
      />

      {/* 스탯 패널 (Space로 열기) */}
      <StatsPanel
        open={showStatsPanel}
        onClose={() => setShowStatsPanel(false)}
      />
    </div>
  );
}

// ============================================
// 하위 컴포넌트
// ============================================

function TowerBuildButton({
  type,
  config,
  dynamicCost,
  canAfford,
  onClick,
}: {
  type: TowerType;
  config: (typeof TOWER_CONFIGS)[TowerType];
  dynamicCost: number;
  canAfford: boolean;
  onClick: () => void;
}) {
  const color = TOWER_COLORS[type];
  const baseCost = config.cost;
  const hasIncrease = dynamicCost > baseCost;

  return (
    <button
      onClick={onClick}
      disabled={!canAfford}
      className={`w-full rounded-lg border p-3 text-left transition-all ${
        canAfford
          ? "border-border bg-background hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/30"
          : "border-border/50 bg-secondary/30 opacity-50 cursor-not-allowed"
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center"
          style={{ backgroundColor: color }}
        >
          <span className="text-white font-bold">
            {type === "STABILITY" ? "S" : type === "GROWTH" ? "G" : "A"}
          </span>
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <p className="font-medium text-foreground">{config.name}</p>
            <div className="text-right">
              <span
                className={`text-sm font-bold ${
                  canAfford ? "text-yellow-500" : "text-muted-foreground"
                }`}
              >
                💰 {dynamicCost}
              </span>
              {hasIncrease && (
                <span className="text-xs text-amber-400 ml-1">
                  (+{Math.round((dynamicCost - baseCost) / baseCost * 100)}%)
                </span>
              )}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{config.description}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-amber-500">
              유지비: {config.maintenance}/wave
            </span>
            <span className="text-xs text-red-400">
              약점: {config.weakness.split(' ')[0]}
            </span>
          </div>
          <p className="text-xs text-indigo-400 mt-1">
            {TOWER_EFFECT_DESCRIPTIONS[type].short}
          </p>
        </div>
      </div>
    </button>
  );
}
