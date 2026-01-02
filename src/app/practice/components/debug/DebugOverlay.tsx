"use client";

/**
 * 입력 디버그 오버레이
 *
 * 입력 파이프라인 진단용 - 모든 입력 상태를 실시간 표시
 */

import { useEffect, useState, useCallback } from "react";
import { useGameStore } from "../../store/useGameStore";
import { usePlayerHeroStore } from "@/lib/playerHero";

interface DebugState {
  // 포커스 상태
  hasFocus: boolean;
  activeElement: string;

  // 마지막 입력
  lastKey: string;
  lastCode: string;
  lastKeyTime: number;
  lastClick: { x: number; y: number } | null;
  lastClickTime: number;

  // IME 상태
  isComposing: boolean;
}

export function DebugOverlay() {
  const [isVisible, setIsVisible] = useState(false);
  const [debugState, setDebugState] = useState<DebugState>({
    hasFocus: true,
    activeElement: "body",
    lastKey: "-",
    lastCode: "-",
    lastKeyTime: 0,
    lastClick: null,
    lastClickTime: 0,
    isComposing: false,
  });

  // 게임 상태
  const phase = useGameStore((s) => s.phase);
  const isPaused = useGameStore((s) => s.isPaused);
  const openShop = useGameStore((s) => s.openShop);

  // 영웅 상태
  const heroClass = usePlayerHeroStore((s) => s.heroClass);
  const heroX = usePlayerHeroStore((s) => s.x);
  const heroY = usePlayerHeroStore((s) => s.y);
  const heroIsAlive = usePlayerHeroStore((s) => s.isAlive);
  const moveDirection = usePlayerHeroStore((s) => s.moveDirection);
  const skillCooldowns = usePlayerHeroStore((s) => s.skillCooldowns);
  const autoAttack = usePlayerHeroStore((s) => s.autoAttack);
  const targetId = usePlayerHeroStore((s) => s.targetId);
  const debugLastAction = usePlayerHeroStore((s) => s.debugLastAction);
  const debugLastActionAt = usePlayerHeroStore((s) => s.debugLastActionAt);

  // 액션 잠금 시스템 상태
  const activeAction = usePlayerHeroStore((s) => s.activeAction);
  const bufferedAction = usePlayerHeroStore((s) => s.bufferedAction);
  const facingDirection = usePlayerHeroStore((s) => s.facingDirection);
  const rotation = usePlayerHeroStore((s) => s.rotation);

  // F1 키로 토글
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F1") {
        e.preventDefault();
        setIsVisible((v) => !v);
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", handleKeyDown, { capture: true });
  }, []);

  // 입력 이벤트 로깅 (capture 단계에서)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setDebugState((s) => ({
        ...s,
        lastKey: e.key,
        lastCode: e.code,
        lastKeyTime: Date.now(),
        isComposing: e.isComposing,
      }));
    };

    const handleClick = (e: MouseEvent) => {
      setDebugState((s) => ({
        ...s,
        lastClick: { x: e.clientX, y: e.clientY },
        lastClickTime: Date.now(),
      }));
    };

    const handleFocus = () => {
      setDebugState((s) => ({
        ...s,
        hasFocus: true,
      }));
    };

    const handleBlur = () => {
      setDebugState((s) => ({
        ...s,
        hasFocus: false,
      }));
    };

    const updateActiveElement = () => {
      const el = document.activeElement;
      setDebugState((s) => ({
        ...s,
        activeElement: el?.tagName?.toLowerCase() || "none",
      }));
    };

    // capture: true로 모든 이벤트 캡처
    window.addEventListener("keydown", handleKeyDown, { capture: true });
    window.addEventListener("click", handleClick, { capture: true });
    window.addEventListener("focus", handleFocus);
    window.addEventListener("blur", handleBlur);

    const interval = setInterval(updateActiveElement, 100);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
      window.removeEventListener("click", handleClick, { capture: true });
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("blur", handleBlur);
      clearInterval(interval);
    };
  }, []);

  if (!isVisible) return null;

  const timeSinceKey = Date.now() - debugState.lastKeyTime;
  const timeSinceClick = Date.now() - debugState.lastClickTime;
  const timeSinceAction = Date.now() - debugLastActionAt;

  // 입력 가드 조건
  const inputBlocked =
    phase !== "prep" && phase !== "combat"
      ? "phase"
      : isPaused
        ? "paused"
        : openShop
          ? "shop"
          : !heroClass
            ? "no-hero"
            : !heroIsAlive
              ? "dead"
              : null;

  return (
    <div
      className="fixed top-16 left-4 z-[9999] bg-black/90 text-white font-mono text-xs p-3 rounded-lg border border-green-500 min-w-[280px]"
      style={{ pointerEvents: "none" }}
    >
      <div className="text-green-400 font-bold mb-2">🔧 DEBUG OVERLAY (F1)</div>

      {/* 포커스 상태 */}
      <div className="mb-2 pb-2 border-b border-gray-700">
        <div className="flex justify-between">
          <span>focus:</span>
          <span className={debugState.hasFocus ? "text-green-400" : "text-red-400"}>
            {debugState.hasFocus ? "✓ YES" : "✗ NO"}
          </span>
        </div>
        <div className="flex justify-between">
          <span>activeEl:</span>
          <span className="text-cyan-400">{debugState.activeElement}</span>
        </div>
        <div className="flex justify-between">
          <span>IME:</span>
          <span className={debugState.isComposing ? "text-yellow-400" : "text-gray-400"}>
            {debugState.isComposing ? "composing" : "idle"}
          </span>
        </div>
      </div>

      {/* 마지막 입력 */}
      <div className="mb-2 pb-2 border-b border-gray-700">
        <div className="flex justify-between">
          <span>lastKey:</span>
          <span className="text-yellow-400">[{debugState.lastKey}]</span>
          <span className="text-gray-400">{timeSinceKey < 1000 ? `${timeSinceKey}ms` : "-"}</span>
        </div>
        <div className="flex justify-between">
          <span>lastCode:</span>
          <span className="text-cyan-400">{debugState.lastCode}</span>
        </div>
        <div className="flex justify-between">
          <span>lastClick:</span>
          <span className="text-yellow-400">
            {debugState.lastClick
              ? `(${Math.round(debugState.lastClick.x)},${Math.round(debugState.lastClick.y)})`
              : "-"}
          </span>
          <span className="text-gray-400">{timeSinceClick < 3000 ? `${timeSinceClick}ms` : "-"}</span>
        </div>
      </div>

      {/* 게임 상태 */}
      <div className="mb-2 pb-2 border-b border-gray-700">
        <div className="flex justify-between">
          <span>phase:</span>
          <span className="text-cyan-400">{phase}</span>
        </div>
        <div className="flex justify-between">
          <span>paused:</span>
          <span className={isPaused ? "text-red-400" : "text-gray-400"}>
            {isPaused ? "YES" : "no"}
          </span>
        </div>
        <div className="flex justify-between">
          <span>shop:</span>
          <span className={openShop ? "text-yellow-400" : "text-gray-400"}>
            {openShop || "closed"}
          </span>
        </div>
        <div className="flex justify-between">
          <span>inputBlocked:</span>
          <span className={inputBlocked ? "text-red-400" : "text-green-400"}>
            {inputBlocked || "✓ OK"}
          </span>
        </div>
      </div>

      {/* 영웅 상태 */}
      <div className="mb-2 pb-2 border-b border-gray-700">
        <div className="flex justify-between">
          <span>hero:</span>
          <span className="text-purple-400">{heroClass || "none"}</span>
        </div>
        <div className="flex justify-between">
          <span>pos:</span>
          <span className="text-cyan-400">
            ({Math.round(heroX)}, {Math.round(heroY)})
          </span>
        </div>
        <div className="flex justify-between">
          <span>alive:</span>
          <span className={heroIsAlive ? "text-green-400" : "text-red-400"}>
            {heroIsAlive ? "YES" : "DEAD"}
          </span>
        </div>
        {/* Arrow 키 상태 (WASD 이동 제거됨) */}
        <div className="flex justify-between">
          <span>pressedArrows:</span>
          <span className="text-yellow-400 font-bold">
            {moveDirection.up ? "↑" : "·"}
            {moveDirection.down ? "↓" : "·"}
            {moveDirection.left ? "←" : "·"}
            {moveDirection.right ? "→" : "·"}
          </span>
        </div>
        {/* 이동 벡터 */}
        <div className="flex justify-between">
          <span>moveVector:</span>
          <span className="text-cyan-400">
            ({(moveDirection.right ? 1 : 0) - (moveDirection.left ? 1 : 0)},
            {(moveDirection.down ? 1 : 0) - (moveDirection.up ? 1 : 0)})
          </span>
        </div>
      </div>

      {/* 스킬 쿨다운 */}
      <div className="mb-2 pb-2 border-b border-gray-700">
        <div className="flex justify-between">
          <span>Q:</span>
          <span className={skillCooldowns.Q > 0 ? "text-red-400" : "text-green-400"}>
            {skillCooldowns.Q > 0 ? skillCooldowns.Q.toFixed(1) + "s" : "READY"}
          </span>
        </div>
        <div className="flex justify-between">
          <span>W:</span>
          <span className={skillCooldowns.W > 0 ? "text-red-400" : "text-green-400"}>
            {skillCooldowns.W > 0 ? skillCooldowns.W.toFixed(1) + "s" : "READY"}
          </span>
        </div>
        <div className="flex justify-between">
          <span>E:</span>
          <span className={skillCooldowns.E > 0 ? "text-red-400" : "text-green-400"}>
            {skillCooldowns.E > 0 ? skillCooldowns.E.toFixed(1) + "s" : "READY"}
          </span>
        </div>
      </div>

      {/* 자동공격 */}
      <div className="mb-2 pb-2 border-b border-gray-700">
        <div className="flex justify-between">
          <span>autoAttack:</span>
          <span className={autoAttack ? "text-green-400" : "text-gray-400"}>
            {autoAttack ? "ON" : "OFF"}
          </span>
        </div>
        <div className="flex justify-between">
          <span>target:</span>
          <span className="text-orange-400">{targetId?.slice(0, 8) || "none"}</span>
        </div>
      </div>

      {/* 액션 잠금 시스템 */}
      <div className="mb-2 pb-2 border-b border-gray-700">
        <div className="text-yellow-300 font-bold mb-1">⚔️ ACTION SYSTEM</div>
        <div className="flex justify-between">
          <span>activeAction:</span>
          <span className={activeAction ? "text-orange-400" : "text-gray-400"}>
            {activeAction?.type || "idle"}
          </span>
        </div>
        {activeAction && activeAction.type !== "idle" && activeAction.type !== "moving" && (
          <>
            <div className="flex justify-between">
              <span>progress:</span>
              <span className="text-cyan-400">
                {Math.min(100, Math.round(((performance.now() - activeAction.startTime) / activeAction.duration) * 100))}%
              </span>
            </div>
            <div className="flex justify-between">
              <span>duration:</span>
              <span className="text-gray-400">{activeAction.duration}ms</span>
            </div>
          </>
        )}
        <div className="flex justify-between">
          <span>buffered:</span>
          <span className={bufferedAction ? "text-yellow-400" : "text-gray-400"}>
            {bufferedAction?.type || "none"}
          </span>
        </div>
        <div className="flex justify-between">
          <span>facing:</span>
          <span className="text-cyan-400">
            {Math.round((facingDirection * 180) / Math.PI)}°
          </span>
        </div>
        <div className="flex justify-between">
          <span>rotation:</span>
          <span className={rotation !== 0 ? "text-orange-400" : "text-gray-400"}>
            {Math.round(rotation)}°
          </span>
        </div>
      </div>

      {/* 마지막 액션 */}
      <div>
        <div className="flex justify-between">
          <span>lastAction:</span>
          <span className="text-pink-400">{debugLastAction || "-"}</span>
        </div>
        <div className="flex justify-between">
          <span>actionAge:</span>
          <span className="text-gray-400">
            {timeSinceAction < 3000 ? `${timeSinceAction}ms` : "-"}
          </span>
        </div>
      </div>
    </div>
  );
}
