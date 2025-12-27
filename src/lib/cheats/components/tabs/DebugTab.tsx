"use client";

/**
 * 디버그 탭 - 게임 상태 디버그 정보
 */

import { Button } from "@/components/ui/button";
import { getGameDebugState, getMaintenanceHistory } from "../../adapters/gameAdapter";
import { getCardDebugState } from "../../adapters/cardAdapter";
import { getStickmanDebugState } from "../../adapters/stickmanAdapter";
import { useCheatStore } from "../../stores/cheatStore";
import { useGameStore } from "@/app/practice/store/useGameStore";
import { useCardStore } from "@/lib/strategy-cards/stores/cardStore";
import { useStickmanStore } from "@/lib/stickman/stores/stickmanStore";

export function DebugTab() {
  // 상태 구독 (실시간 업데이트)
  const phase = useGameStore((s) => s.phase);
  const wave = useGameStore((s) => s.wave);
  const enemyCount = useGameStore((s) => s.enemies.length);

  const gameDebug = getGameDebugState();
  const cardDebug = getCardDebugState();
  const stickmanDebug = getStickmanDebugState();
  const cheatModifiers = useCheatStore((s) => s.modifiers);
  const maintenanceHistory = getMaintenanceHistory();

  const copyToClipboard = (data: object) => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    console.debug("[Cheat] Debug data copied to clipboard");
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

      {/* 스틱맨 상태 */}
      <div className="p-4 rounded-lg border border-border bg-secondary/30">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-foreground">스틱맨 상태</h3>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => copyToClipboard(stickmanDebug)}
          >
            복사
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <span className="text-muted-foreground">Active:</span>{" "}
            <span className="font-mono">{stickmanDebug.hasActive ? "Yes" : "No"}</span>
          </div>
          <div>
            <span className="text-muted-foreground">State:</span>{" "}
            <span className="font-mono">{stickmanDebug.state || "-"}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Level:</span>{" "}
            <span className="font-mono">{stickmanDebug.upgradeLevel}</span>
          </div>
          <div>
            <span className="text-muted-foreground">HP:</span>{" "}
            <span className="font-mono">
              {stickmanDebug.hp ?? "-"}/{stickmanDebug.maxHp ?? "-"}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">Damage:</span>{" "}
            <span className="font-mono">{stickmanDebug.damage ?? "-"}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Cooldown:</span>{" "}
            <span className="font-mono">
              {Math.ceil(stickmanDebug.cooldownRemaining / 1000)}s
            </span>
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

      {/* 유지비 기록 */}
      {maintenanceHistory.length > 0 && (
        <div className="p-4 rounded-lg border border-border bg-secondary/30">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-foreground">유지비 기록</h3>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => copyToClipboard(maintenanceHistory)}
            >
              복사
            </Button>
          </div>
          <div className="max-h-40 overflow-auto">
            <pre className="text-xs text-muted-foreground font-mono whitespace-pre-wrap">
              {JSON.stringify(maintenanceHistory, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* 전체 상태 복사 */}
      <Button
        variant="outline"
        className="w-full"
        onClick={() =>
          copyToClipboard({
            game: gameDebug,
            cards: cardDebug,
            stickman: stickmanDebug,
            cheatModifiers,
            maintenanceHistory,
            timestamp: new Date().toISOString(),
          })
        }
      >
        전체 디버그 정보 복사
      </Button>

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
