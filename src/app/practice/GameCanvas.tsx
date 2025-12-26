"use client";

/**
 * Portfolio Defense - 게임 캔버스
 * 시장 국면, 타이머, 유지비 정보 표시
 */

import { useEffect, useRef, useCallback, type MouseEvent } from "react";
import {
  useGameStore,
  ENEMY_COLORS,
  TOWER_COLORS,
  MARKET_PHASES,
  ENEMY_CONFIGS,
  type EnemyType,
  type TowerType,
} from "./store/useGameStore";

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  // 스토어
  const phase = useGameStore((s) => s.phase);
  const wave = useGameStore((s) => s.wave);
  const enemies = useGameStore((s) => s.enemies);
  const towerSlots = useGameStore((s) => s.towerSlots);
  const projectiles = useGameStore((s) => s.projectiles);
  const waypoints = useGameStore((s) => s.waypoints);
  const coreHp = useGameStore((s) => s.coreHp);
  const maxCoreHp = useGameStore((s) => s.maxCoreHp);
  const coreX = useGameStore((s) => s.coreX);
  const coreY = useGameStore((s) => s.coreY);
  const coreRadius = useGameStore((s) => s.coreRadius);
  const canvasWidth = useGameStore((s) => s.canvasWidth);
  const canvasHeight = useGameStore((s) => s.canvasHeight);
  const selectedSlotId = useGameStore((s) => s.selectedSlotId);
  const selectedTowerId = useGameStore((s) => s.selectedTowerId);
  const enemiesToSpawn = useGameStore((s) => s.enemiesToSpawn);
  const gold = useGameStore((s) => s.gold);
  const currentWaveInfo = useGameStore((s) => s.currentWaveInfo);
  const nextWaveInfo = useGameStore((s) => s.nextWaveInfo);
  const prepTimeLeft = useGameStore((s) => s.prepTimeLeft);

  const updateGame = useGameStore((s) => s.updateGame);
  const updatePrepTimer = useGameStore((s) => s.updatePrepTimer);
  const setCanvasSize = useGameStore((s) => s.setCanvasSize);
  const selectSlot = useGameStore((s) => s.selectSlot);
  const selectTower = useGameStore((s) => s.selectTower);
  const getTotalMaintenance = useGameStore((s) => s.getTotalMaintenance);

  // ============================================
  // 캔버스 크기 조정
  // ============================================

  useEffect(() => {
    const handleResize = () => {
      const container = canvasRef.current?.parentElement;
      if (container) {
        const width = Math.min(container.clientWidth, 800);
        const height = Math.min(width * 0.75, 600);
        setCanvasSize(width, height);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [setCanvasSize]);

  // ============================================
  // 클릭 핸들링
  // ============================================

  const handleCanvasClick = useCallback(
    (e: MouseEvent<HTMLCanvasElement>) => {
      if (phase !== "prep" && phase !== "combat") return;  // 전투 중에도 클릭 가능

      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvasWidth / rect.width;
      const scaleY = canvasHeight / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;

      for (const slot of towerSlots) {
        const dx = x - slot.x;
        const dy = y - slot.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= 30) {
          if (slot.tower) {
            selectTower(slot.tower.id);
          } else {
            selectSlot(slot.id);
          }
          return;
        }
      }

      selectSlot(null);
      selectTower(null);
    },
    [phase, canvasWidth, canvasHeight, towerSlots, selectSlot, selectTower]
  );

  // ============================================
  // 그리기 함수들
  // ============================================

  const drawBackground = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      ctx.fillStyle = "#1a472a";
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
      ctx.lineWidth = 1;
      const gridSize = 50;

      for (let x = 0; x <= canvasWidth; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvasHeight);
        ctx.stroke();
      }

      for (let y = 0; y <= canvasHeight; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvasWidth, y);
        ctx.stroke();
      }
    },
    [canvasWidth, canvasHeight]
  );

  const drawPath = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      if (waypoints.length < 2) return;

      ctx.strokeStyle = "#8B7355";
      ctx.lineWidth = 45;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.beginPath();
      ctx.moveTo(waypoints[0].x, waypoints[0].y);
      for (let i = 1; i < waypoints.length; i++) {
        ctx.lineTo(waypoints[i].x, waypoints[i].y);
      }
      ctx.stroke();

      ctx.strokeStyle = "#9F8B6C";
      ctx.lineWidth = 35;

      ctx.beginPath();
      ctx.moveTo(waypoints[0].x, waypoints[0].y);
      for (let i = 1; i < waypoints.length; i++) {
        ctx.lineTo(waypoints[i].x, waypoints[i].y);
      }
      ctx.stroke();
    },
    [waypoints]
  );

  const drawCore = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const hpRatio = coreHp / maxCoreHp;

      // 코어 글로우
      const glowGradient = ctx.createRadialGradient(
        coreX, coreY, coreRadius * 0.5,
        coreX, coreY, coreRadius * 2
      );

      const glowColor =
        hpRatio > 0.5
          ? `rgba(99, 102, 241, ${0.4 * hpRatio})`
          : hpRatio > 0.25
          ? `rgba(251, 191, 36, ${0.5})`
          : `rgba(239, 68, 68, ${0.6})`;

      glowGradient.addColorStop(0, glowColor);
      glowGradient.addColorStop(1, "transparent");
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(coreX, coreY, coreRadius * 2, 0, Math.PI * 2);
      ctx.fill();

      // 코어 본체
      const coreGradient = ctx.createRadialGradient(
        coreX - coreRadius * 0.3, coreY - coreRadius * 0.3, 0,
        coreX, coreY, coreRadius
      );

      const coreColor =
        hpRatio > 0.5 ? "#6366f1" : hpRatio > 0.25 ? "#fbbf24" : "#ef4444";

      coreGradient.addColorStop(0, "#ffffff");
      coreGradient.addColorStop(0.4, coreColor);
      coreGradient.addColorStop(1, "#1e1b4b");

      ctx.fillStyle = coreGradient;
      ctx.beginPath();
      ctx.arc(coreX, coreY, coreRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = coreColor;
      ctx.lineWidth = 3;
      ctx.stroke();

      // HP 텍스트
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${coreHp}`, coreX, coreY);
    },
    [coreX, coreY, coreRadius, coreHp, maxCoreHp]
  );

  const drawTowerSlots = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      for (const slot of towerSlots) {
        const isSelected = selectedSlotId === slot.id;
        const hasSelectedTower = selectedTowerId === slot.tower?.id;

        if (slot.tower) {
          const tower = slot.tower;
          const color = TOWER_COLORS[tower.type];

          // 약화 상태 표시
          if (tower.weakened) {
            ctx.strokeStyle = "rgba(239, 68, 68, 0.6)";
            ctx.lineWidth = 4;
            ctx.setLineDash([8, 4]);
            ctx.beginPath();
            ctx.arc(tower.x, tower.y, 32, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          // 선택된 경우 범위 표시
          if (hasSelectedTower) {
            ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.arc(tower.x, tower.y, tower.range, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(tower.x, tower.y, 28, 0, Math.PI * 2);
            ctx.stroke();
          }

          // 타워 베이스
          ctx.fillStyle = tower.weakened ? "#4B3B31" : "#374151";
          ctx.beginPath();
          ctx.arc(tower.x, tower.y, 24, 0, Math.PI * 2);
          ctx.fill();

          // 타워 본체
          const towerGradient = ctx.createRadialGradient(
            tower.x - 5, tower.y - 5, 0,
            tower.x, tower.y, 18
          );
          const displayColor = tower.weakened ? adjustColor(color, -40) : color;
          towerGradient.addColorStop(0, "#ffffff");
          towerGradient.addColorStop(0.3, displayColor);
          towerGradient.addColorStop(1, adjustColor(displayColor, -50));

          ctx.fillStyle = towerGradient;
          ctx.beginPath();
          ctx.arc(tower.x, tower.y, 18, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = tower.weakened ? "#EF4444" : "#ffffff";
          ctx.lineWidth = 2;
          ctx.stroke();

          // 레벨 표시
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 11px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`${tower.level}`, tower.x, tower.y);
        } else {
          // 빈 슬롯
          ctx.fillStyle = isSelected ? "rgba(59, 130, 246, 0.5)" : "rgba(255, 255, 255, 0.15)";
          ctx.beginPath();
          ctx.arc(slot.x, slot.y, 22, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = isSelected ? "#3b82f6" : "rgba(255, 255, 255, 0.4)";
          ctx.lineWidth = isSelected ? 3 : 2;
          ctx.setLineDash([5, 5]);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = isSelected ? "#ffffff" : "rgba(255, 255, 255, 0.6)";
          ctx.font = "bold 20px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("+", slot.x, slot.y);
        }
      }
    },
    [towerSlots, selectedSlotId, selectedTowerId]
  );

  const drawEnemies = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      for (const enemy of enemies) {
        const color = ENEMY_COLORS[enemy.type];
        const hpRatio = enemy.hp / enemy.maxHp;
        const config = ENEMY_CONFIGS[enemy.type];

        // 그림자
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.beginPath();
        ctx.ellipse(
          enemy.x + 2, enemy.y + enemy.radius * 0.7,
          enemy.radius * 0.8, enemy.radius * 0.3,
          0, 0, Math.PI * 2
        );
        ctx.fill();

        // 기회비용 적 특수 효과 (금색 글로우)
        if (enemy.type === "OPPORTUNITY") {
          const glowGradient = ctx.createRadialGradient(
            enemy.x, enemy.y, enemy.radius * 0.5,
            enemy.x, enemy.y, enemy.radius * 1.5
          );
          glowGradient.addColorStop(0, "rgba(251, 191, 36, 0.4)");
          glowGradient.addColorStop(1, "transparent");
          ctx.fillStyle = glowGradient;
          ctx.beginPath();
          ctx.arc(enemy.x, enemy.y, enemy.radius * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // 본체
        const enemyGradient = ctx.createRadialGradient(
          enemy.x - enemy.radius * 0.3, enemy.y - enemy.radius * 0.3, 0,
          enemy.x, enemy.y, enemy.radius
        );
        enemyGradient.addColorStop(0, "#ffffff");
        enemyGradient.addColorStop(0.4, color);
        enemyGradient.addColorStop(1, adjustColor(color, -40));

        ctx.fillStyle = enemyGradient;
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();

        // HP 바
        const hpBarWidth = enemy.radius * 2.5;
        const hpBarHeight = 4;
        const hpBarX = enemy.x - hpBarWidth / 2;
        const hpBarY = enemy.y - enemy.radius - 10;

        ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
        ctx.beginPath();
        ctx.roundRect(hpBarX - 1, hpBarY - 1, hpBarWidth + 2, hpBarHeight + 2, 2);
        ctx.fill();

        const hpColor = hpRatio > 0.5 ? "#22c55e" : hpRatio > 0.25 ? "#fbbf24" : "#ef4444";
        ctx.fillStyle = hpColor;
        ctx.beginPath();
        ctx.roundRect(hpBarX, hpBarY, hpBarWidth * hpRatio, hpBarHeight, 2);
        ctx.fill();

        // 타입 아이콘
        ctx.fillStyle = "#ffffff";
        ctx.font = `bold ${enemy.radius * 0.65}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const typeIcon: Record<EnemyType, string> = {
          VOLATILITY: "V",
          BAD_NEWS: "N",
          OPPORTUNITY: "$",
          OVERHEAT: "O",
        };
        ctx.fillText(typeIcon[enemy.type], enemy.x, enemy.y + 1);
      }
    },
    [enemies]
  );

  const drawProjectiles = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      for (const proj of projectiles) {
        const color = TOWER_COLORS[proj.towerType];

        const trailGradient = ctx.createRadialGradient(
          proj.x, proj.y, 0,
          proj.x, proj.y, 8
        );
        trailGradient.addColorStop(0, `${color}cc`);
        trailGradient.addColorStop(1, "transparent");
        ctx.fillStyle = trailGradient;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    [projectiles]
  );

  const drawUI = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const waveInfo = phase === "combat" ? currentWaveInfo : nextWaveInfo;
      const marketPhase = waveInfo?.marketPhase;
      const marketColor = marketPhase ? MARKET_PHASES[marketPhase].color : "#6B7280";

      // 시장 국면 배지 (좌상단)
      if (waveInfo) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.beginPath();
        ctx.roundRect(10, 10, 180, 50, 8);
        ctx.fill();

        ctx.fillStyle = marketColor;
        ctx.beginPath();
        ctx.arc(30, 35, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(waveInfo.marketName, 45, 28);

        ctx.fillStyle = "#a0aec0";
        ctx.font = "11px sans-serif";
        ctx.fillText(`Wave ${phase === "prep" ? wave + 1 : wave}`, 45, 45);
      }

      // 준비 페이즈 타이머 (우상단)
      if (phase === "prep" && prepTimeLeft > 0) {
        const timerColor = prepTimeLeft <= 5 ? "#EF4444" : prepTimeLeft <= 10 ? "#F59E0B" : "#ffffff";

        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.beginPath();
        ctx.roundRect(canvasWidth - 100, 10, 90, 50, 8);
        ctx.fill();

        ctx.fillStyle = timerColor;
        ctx.font = "bold 24px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${Math.ceil(prepTimeLeft)}`, canvasWidth - 55, 28);

        ctx.fillStyle = "#a0aec0";
        ctx.font = "10px sans-serif";
        ctx.fillText("준비 시간", canvasWidth - 55, 48);
      }

      // 전투 중 적 카운터
      if (phase === "combat") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.beginPath();
        ctx.roundRect(canvasWidth - 100, 10, 90, 50, 8);
        ctx.fill();

        ctx.fillStyle = "#EF4444";
        ctx.font = "bold 18px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${enemies.length + enemiesToSpawn}`, canvasWidth - 55, 28);

        ctx.fillStyle = "#a0aec0";
        ctx.font = "10px sans-serif";
        ctx.fillText("남은 리스크", canvasWidth - 55, 48);
      }

      // 골드 표시 (하단)
      ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
      ctx.beginPath();
      ctx.roundRect(10, canvasHeight - 40, 100, 30, 6);
      ctx.fill();

      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(`💰 ${gold}`, 20, canvasHeight - 25);

      // HP 표시 (하단)
      ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
      ctx.beginPath();
      ctx.roundRect(120, canvasHeight - 40, 80, 30, 6);
      ctx.fill();

      const hpColor = coreHp / maxCoreHp > 0.5 ? "#6366f1" : coreHp / maxCoreHp > 0.25 ? "#fbbf24" : "#ef4444";
      ctx.fillStyle = hpColor;
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(`❤️ ${coreHp}/${maxCoreHp}`, 130, canvasHeight - 25);
    },
    [gold, wave, phase, prepTimeLeft, canvasWidth, canvasHeight, enemies.length, enemiesToSpawn, currentWaveInfo, nextWaveInfo, coreHp, maxCoreHp]
  );

  const drawIdleScreen = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      drawBackground(ctx);

      // 타이틀
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 32px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Portfolio Defense", canvasWidth / 2, canvasHeight / 2 - 60);

      // 부제
      ctx.font = "16px sans-serif";
      ctx.fillStyle = "#a5b4fc";
      ctx.fillText("투자의 진짜 어려움을 경험하세요", canvasWidth / 2, canvasHeight / 2 - 20);

      // 메시지
      ctx.font = "13px sans-serif";
      ctx.fillStyle = "#9ca3af";
      ctx.fillText("\"모든 리스크를 관리하려다\"", canvasWidth / 2, canvasHeight / 2 + 20);
      ctx.fillText("\"아무 기회도 잡지 못할 수 있다\"", canvasWidth / 2, canvasHeight / 2 + 40);

      ctx.font = "14px sans-serif";
      ctx.fillStyle = "#6366f1";
      ctx.fillText("우측 패널에서 '게임 시작' 클릭", canvasWidth / 2, canvasHeight / 2 + 80);
    },
    [canvasWidth, canvasHeight, drawBackground]
  );

  // ============================================
  // 게임 루프
  // ============================================

  const gameLoop = useCallback(
    (currentTime: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;

      const deltaTime = currentTime - lastTimeRef.current;
      lastTimeRef.current = currentTime;

      const currentPhase = useGameStore.getState().phase;

      if (currentPhase === "idle") {
        drawIdleScreen(ctx);
      } else if (currentPhase === "prep") {
        updatePrepTimer(deltaTime);
        drawBackground(ctx);
        drawPath(ctx);
        drawTowerSlots(ctx);
        drawCore(ctx);
        drawUI(ctx);
      } else if (currentPhase === "combat") {
        updateGame(deltaTime, currentTime);
        drawBackground(ctx);
        drawPath(ctx);
        drawTowerSlots(ctx);
        drawCore(ctx);
        drawEnemies(ctx);
        drawProjectiles(ctx);
        drawUI(ctx);
      }

      if (currentPhase !== "gameover") {
        animationRef.current = requestAnimationFrame(gameLoop);
      }
    },
    [
      drawBackground,
      drawPath,
      drawTowerSlots,
      drawCore,
      drawEnemies,
      drawProjectiles,
      drawUI,
      drawIdleScreen,
      updateGame,
      updatePrepTimer,
    ]
  );

  useEffect(() => {
    lastTimeRef.current = performance.now();
    animationRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [gameLoop]);

  return (
    <canvas
      ref={canvasRef}
      width={canvasWidth}
      height={canvasHeight}
      onClick={handleCanvasClick}
      className="rounded-xl border border-border shadow-lg cursor-pointer"
      style={{ maxWidth: "100%", height: "auto" }}
    />
  );
}

function adjustColor(hex: string, amount: number): string {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amount));
  return `rgb(${r}, ${g}, ${b})`;
}
