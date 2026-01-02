"use client";

/**
 * 디버그 탭 - 게임 상태 디버그 정보
 */

import { Button } from "@/components/ui/button";
import { getGameDebugState } from "../../adapters/gameAdapter";
import { getCardDebugState } from "../../adapters/cardAdapter";
import { useCheatStore } from "../../stores/cheatStore";
import { useGameStore } from "@/app/practice/store/useGameStore";
import { usePlayerHeroStore } from "@/lib/playerHero";

// 텔레포트 대상 위치들
const TELEPORT_LOCATIONS = {
  heroShop: { name: "영웅 교체 상점", x: 64, y: 330 },
  gearShop: { name: "장비 상점", x: 416, y: 108 },
  center: { name: "맵 중앙", x: 400, y: 300 },
  start: { name: "시작 위치", x: 100, y: 150 },
};

export function DebugTab() {
  // 상태 구독 (실시간 업데이트)
  const phase = useGameStore((s) => s.phase);
  const wave = useGameStore((s) => s.wave);
  const enemyCount = useGameStore((s) => s.enemies.length);

  // 플레이어 영웅 상태
  const heroClass = usePlayerHeroStore((s) => s.heroClass);
  const heroHp = usePlayerHeroStore((s) => s.hp);
  const heroMaxHp = usePlayerHeroStore((s) => s.maxHp);
  const heroIsAlive = usePlayerHeroStore((s) => s.isAlive);

  const gameDebug = getGameDebugState();
  const cardDebug = getCardDebugState();
  const cheatModifiers = useCheatStore((s) => s.modifiers);

  const copyToClipboard = (data: object) => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    console.debug("[Cheat] Debug data copied to clipboard");
  };

  const heroDebug = {
    heroClass,
    hp: heroHp,
    maxHp: heroMaxHp,
    isAlive: heroIsAlive,
    position: {
      x: usePlayerHeroStore.getState().x,
      y: usePlayerHeroStore.getState().y,
    },
    cooldowns: usePlayerHeroStore.getState().skillCooldowns,
  };

  return (
    <div className="space-y-4">
      {/* 게임 상태 */}
      <div className="p-4 rounded-lg border border-border bg-secondary/30">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-foreground">게임 상태</h3>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => copyToClipboard(gameDebug)}
          >
            복사
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <span className="text-muted-foreground">Phase:</span>{" "}
            <span className="font-mono">{gameDebug.phase}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Wave:</span>{" "}
            <span className="font-mono">{gameDebug.wave}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Gold:</span>{" "}
            <span className="font-mono">{gameDebug.gold}</span>
          </div>
          <div>
            <span className="text-muted-foreground">HP:</span>{" "}
            <span className="font-mono">
              {gameDebug.coreHp}/{gameDebug.maxCoreHp}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">Enemies:</span>{" "}
            <span className="font-mono">{gameDebug.enemyCount}</span>
          </div>
          <div>
            <span className="text-muted-foreground">To Spawn:</span>{" "}
            <span className="font-mono">{gameDebug.enemiesToSpawn}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Towers:</span>{" "}
            <span className="font-mono">{gameDebug.towerCount}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Projectiles:</span>{" "}
            <span className="font-mono">{gameDebug.projectileCount}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Prep Time:</span>{" "}
            <span className="font-mono">{gameDebug.prepTimeLeft}s</span>
          </div>
        </div>
      </div>

      {/* 플레이어 영웅 상태 */}
      <div className="p-4 rounded-lg border border-border bg-secondary/30">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-foreground">플레이어 영웅</h3>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => copyToClipboard(heroDebug)}
          >
            복사
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <span className="text-muted-foreground">Class:</span>{" "}
            <span className="font-mono">{heroClass || "-"}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Alive:</span>{" "}
            <span className="font-mono">{heroIsAlive ? "Yes" : "No"}</span>
          </div>
          <div>
            <span className="text-muted-foreground">HP:</span>{" "}
            <span className="font-mono">
              {heroHp}/{heroMaxHp}
            </span>
          </div>
        </div>
      </div>

      {/* 카드 상태 */}
      <div className="p-4 rounded-lg border border-border bg-secondary/30">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-foreground">카드 상태</h3>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => copyToClipboard(cardDebug)}
          >
            복사
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <span className="text-muted-foreground">Total:</span>{" "}
            <span className="font-mono">{cardDebug.totalCards}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Owned:</span>{" "}
            <span className="font-mono">{cardDebug.ownedCount}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Equipped:</span>{" "}
            <span className="font-mono">{cardDebug.equippedCount}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Pulls:</span>{" "}
            <span className="font-mono">{cardDebug.totalPulls}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Pity:</span>{" "}
            <span className="font-mono">{cardDebug.pullsSinceLastSS}</span>
          </div>
        </div>
      </div>

      {/* 치트 모디파이어 */}
      <div className="p-4 rounded-lg border border-border bg-secondary/30">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-foreground">치트 모디파이어</h3>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => copyToClipboard(cheatModifiers)}
          >
            복사
          </Button>
        </div>
        <div className="max-h-32 overflow-auto">
          <pre className="text-xs text-muted-foreground font-mono whitespace-pre-wrap">
            {JSON.stringify(cheatModifiers, null, 2)}
          </pre>
        </div>
      </div>

      {/* 전체 상태 복사 */}
      <Button
        variant="outline"
        className="w-full"
        onClick={() =>
          copyToClipboard({
            game: gameDebug,
            hero: heroDebug,
            cards: cardDebug,
            cheatModifiers,
            timestamp: new Date().toISOString(),
          })
        }
      >
        전체 디버그 정보 복사
      </Button>

      {/* 영웅 텔레포트 */}
      <div className="p-4 rounded-lg border border-border bg-secondary/30">
        <h3 className="font-semibold text-foreground mb-3">영웅 텔레포트</h3>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(TELEPORT_LOCATIONS).map(([key, loc]) => (
            <Button
              key={key}
              size="sm"
              variant="outline"
              onClick={() => {
                usePlayerHeroStore.setState({
                  x: loc.x,
                  y: loc.y,
                });
                console.debug(`[Cheat] Teleported to ${loc.name} (${loc.x}, ${loc.y})`);
              }}
            >
              {loc.name}
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          * 상점 근처로 이동 후 Enter 키로 상호작용
        </p>
      </div>

      {/* 개발자 힌트 */}
      <div className="p-3 rounded-lg bg-gray-900/50 border border-gray-600/50">
        <p className="text-xs text-gray-400">
          * 개발 콘솔에서 <code>__GAME_STORE__</code>로 직접 접근 가능
          <br />
          * <code>useGameStore.getState()</code>,{" "}
          <code>useCardStore.getState()</code> 등 사용 가능
        </p>
      </div>
    </div>
  );
}
