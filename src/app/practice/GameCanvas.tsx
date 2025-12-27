"use client";

/**
 * Portfolio Defense - 게임 캔버스
 *
 * 90년대 픽셀 RPG 감성 리스킨
 * - 32x32 타일 기반 잔디/흙길 배경
 * - 데코 오브젝트 (나무, 바위, 덤불, 꽃)
 * - 오프스크린 캔버스 캐싱
 * - 픽셀풍 타워/화살 렌더링
 */

import { useEffect, useRef, useCallback, type MouseEvent } from "react";
import {
  useGameStore,
  ENEMY_COLORS,
  TOWER_COLORS,
  MARKET_PHASES,
  type EnemyType,
  type TowerType,
} from "./store/useGameStore";
import {
  useStickmanStore,
  drawStickman,
  drawSwingTrail,
  getStickmanRenderParams,
} from "@/lib/stickman";
import {
  syncCardModifiersToGame,
  subscribeToCardChanges,
} from "@/lib/strategy-cards/adapters/cardAdapter";

// 렌더링 모듈 임포트
import {
  preloadSprites,
  DEFAULT_SPRITE_MANIFEST,
  updateBackgroundCache,
  drawBackgroundFromCache,
  drawPathFromCache,
  isCacheValid,
  generateDecos,
  updateDecoCache,
  drawDecoBehind,
  drawDecoForeground,
  drawTowerArcherFallback,
  drawArrowFallback,
  drawBaseCoreBlockFallback,
  drawSprite,
  hasSprite,
  // Tower type specific fallbacks
  drawTowerStabilityFallback,
  drawTowerGrowthFallback,
  drawTowerAggressiveFallback,
  // Projectile type specific fallbacks
  drawProjectileStabilityFallback,
  drawProjectileGrowthFallback,
  drawProjectileAggressiveFallback,
  type DecoObject,
} from "@/lib/rendering";
import { HIT_EFFECT_CONFIG } from "@/lib/balance";

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const spritesLoadedRef = useRef<boolean>(false);
  const decosRef = useRef<DecoObject[]>([]);
  const decoCacheValidRef = useRef<boolean>(false);
  const pulseTimeRef = useRef<number>(0); // 코어 펄스 애니메이션 타이머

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
  const hitEffects = useGameStore((s) => s.hitEffects);

  const updateGame = useGameStore((s) => s.updateGame);
  const updatePrepTimer = useGameStore((s) => s.updatePrepTimer);
  const setCanvasSize = useGameStore((s) => s.setCanvasSize);
  const selectSlot = useGameStore((s) => s.selectSlot);
  const selectTower = useGameStore((s) => s.selectTower);

  // 스틱맨 스토어
  const activeStickman = useStickmanStore((s) => s.activeStickman);

  // 스틱맨 키보드 조작
  const setKeyboardInput = useStickmanStore((s) => s.setKeyboardInput);
  const manualControl = useStickmanStore((s) => s.manualControl);

  // ============================================
  // 스프라이트 사전 로딩
  // ============================================

  useEffect(() => {
    if (!spritesLoadedRef.current) {
      preloadSprites(DEFAULT_SPRITE_MANIFEST).then(() => {
        spritesLoadedRef.current = true;
      });
    }
  }, []);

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
  // 키보드 이벤트 핸들링 (스틱맨 조작)
  // ============================================

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 입력 필드에서는 무시
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case 'w':
        case 'arrowup':
          setKeyboardInput({ up: true });
          e.preventDefault();
          break;
        case 's':
        case 'arrowdown':
          setKeyboardInput({ down: true });
          e.preventDefault();
          break;
        case 'a':
        case 'arrowleft':
          setKeyboardInput({ left: true });
          e.preventDefault();
          break;
        case 'd':
        case 'arrowright':
          setKeyboardInput({ right: true });
          e.preventDefault();
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case 'w':
        case 'arrowup':
          setKeyboardInput({ up: false });
          break;
        case 's':
        case 'arrowdown':
          setKeyboardInput({ down: false });
          break;
        case 'a':
        case 'arrowleft':
          setKeyboardInput({ left: false });
          break;
        case 'd':
        case 'arrowright':
          setKeyboardInput({ right: false });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [setKeyboardInput]);

  // ============================================
  // 카드 모디파이어 동기화
  // ============================================

  useEffect(() => {
    // 초기 동기화
    syncCardModifiersToGame();

    // 카드 변경 시 자동 동기화
    const unsubscribe = subscribeToCardChanges(() => {
      // 동기화 완료 콜백 (필요시 로깅)
    });

    return () => unsubscribe();
  }, []);

  // ============================================
  // 클릭 핸들링
  // ============================================

  const handleCanvasClick = useCallback(
    (e: MouseEvent<HTMLCanvasElement>) => {
      if (phase !== "prep" && phase !== "combat") return;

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
  // 타일/데코 캐시 업데이트
  // ============================================

  const updateRenderCaches = useCallback(() => {
    if (waypoints.length < 2) return;

    // 타일 캐시 체크 및 업데이트
    if (!isCacheValid(canvasWidth, canvasHeight, waypoints)) {
      updateBackgroundCache(canvasWidth, canvasHeight, waypoints, 45);
    }

    // 데코 생성 및 캐시
    if (!decoCacheValidRef.current || decosRef.current.length === 0) {
      const towerSlotPositions = towerSlots.map((s) => ({ x: s.x, y: s.y }));
      decosRef.current = generateDecos(
        canvasWidth,
        canvasHeight,
        waypoints,
        towerSlotPositions,
        42, // 고정 시드
        25  // 데코 개수
      );
      updateDecoCache(canvasWidth, canvasHeight, decosRef.current);
      decoCacheValidRef.current = true;
    }
  }, [canvasWidth, canvasHeight, waypoints, towerSlots]);

  // ============================================
  // 그리기 함수들
  // ============================================

  const drawBackground = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      // 캐시에서 배경 그리기 시도
      if (!drawBackgroundFromCache(ctx)) {
        // 캐시 없으면 단색 배경
        ctx.fillStyle = "#2d5a27";
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      }
    },
    [canvasWidth, canvasHeight]
  );

  const drawPath = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      // 캐시에서 경로 그리기 시도
      if (!drawPathFromCache(ctx)) {
        // 캐시 없으면 기존 방식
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
      }
    },
    [waypoints]
  );

  const drawDecosBehind = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      drawDecoBehind(ctx);
    },
    []
  );

  const drawDecosForeground = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      drawDecoForeground(ctx);
    },
    []
  );

  const drawCore = useCallback(
    (ctx: CanvasRenderingContext2D, deltaTime: number = 16) => {
      const hpRatio = coreHp / maxCoreHp;

      // 펄스 타이머 업데이트 (2초 주기)
      pulseTimeRef.current += deltaTime / 2000;
      if (pulseTimeRef.current > 1) {
        pulseTimeRef.current -= 1;
      }
      const pulsePhase = pulseTimeRef.current;

      // 스프라이트 우선, 없으면 fallback
      const coreDrawn = hasSprite("base_core") &&
        drawSprite(ctx, "base_core", coreX, coreY, { scale: 1.0, anchorX: 0.5, anchorY: 0.5 });

      if (!coreDrawn) {
        // 픽셀풍 성문/요새 + 수정탑 렌더링
        drawBaseCoreBlockFallback(ctx, coreX, coreY, 1.0, pulsePhase, hpRatio);
      }

      // HP 표시 (성문 아래)
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 3;
      ctx.strokeText(`HP ${coreHp}`, coreX, coreY + 38);
      ctx.fillText(`HP ${coreHp}`, coreX, coreY + 38);
    },
    [coreX, coreY, coreHp, maxCoreHp]
  );

  const drawTowerSlots = useCallback(
    (ctx: CanvasRenderingContext2D, currentTime: number) => {
      for (const slot of towerSlots) {
        const isSelected = selectedSlotId === slot.id;
        const hasSelectedTower = selectedTowerId === slot.tower?.id;

        if (slot.tower) {
          const tower = slot.tower;
          const color = TOWER_COLORS[tower.type];

          // 리코일 계산
          let recoilX = 0;
          let recoilY = 0;
          let recoilScale = 1;

          // 발사 직후 리코일 (lastFired 기준 100ms 이내)
          const timeSinceFire = currentTime - tower.lastFired;
          if (timeSinceFire < 100) {
            const recoilProgress = timeSinceFire / 100;
            // 0~0.3: 뒤로 밀림, 0.3~1: 복귀
            if (recoilProgress < 0.3) {
              const pushBack = recoilProgress / 0.3;
              recoilScale = 1 - pushBack * 0.08;
              // 타겟 방향 반대로 밀림 (간단히 아래쪽으로)
              recoilY = pushBack * 3;
            } else {
              const recover = (recoilProgress - 0.3) / 0.7;
              recoilScale = 0.92 + recover * 0.08;
              recoilY = (1 - recover) * 3;
            }
          }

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

          // 타워 렌더링 (타입별 픽셀풍)
          ctx.save();
          ctx.translate(tower.x + recoilX, tower.y + recoilY);
          ctx.scale(recoilScale, recoilScale);

          // 타워 타입별 스프라이트/fallback 렌더링
          const towerSpriteName = `tower_${tower.type.toLowerCase()}`;
          const towerDrawn = hasSprite(towerSpriteName) &&
            drawSprite(ctx, towerSpriteName, 0, -16, { scale: 0.7 });

          if (!towerDrawn) {
            // 타입별 fallback 사용
            switch (tower.type) {
              case "STABILITY":
                drawTowerStabilityFallback(ctx, 0, 0, 1, tower.level);
                break;
              case "GROWTH":
                drawTowerGrowthFallback(ctx, 0, 0, 1, tower.level, tower.growthStacks || 0);
                break;
              case "AGGRESSIVE":
                drawTowerAggressiveFallback(ctx, 0, 0, 1, tower.level);
                break;
              default:
                drawTowerArcherFallback(ctx, 0, 0, 1);
            }
          }

          // 약화 상태 표시
          if (tower.weakened) {
            ctx.fillStyle = "rgba(239, 68, 68, 0.4)";
            ctx.beginPath();
            ctx.arc(0, -6, 18, 0, Math.PI * 2);
            ctx.fill();
          }

          // 레벨 표시
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 10px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`Lv${tower.level}`, 0, 16);

          ctx.restore();
        } else {
          // 빈 슬롯 (픽셀풍)
          ctx.fillStyle = isSelected
            ? "rgba(59, 130, 246, 0.5)"
            : "rgba(255, 255, 255, 0.2)";

          // 픽셀 스타일 사각형 슬롯
          ctx.fillRect(slot.x - 16, slot.y - 16, 32, 32);

          ctx.strokeStyle = isSelected
            ? "#3b82f6"
            : "rgba(255, 255, 255, 0.5)";
          ctx.lineWidth = 2;
          ctx.strokeRect(slot.x - 16, slot.y - 16, 32, 32);

          // 내부 점선
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = isSelected
            ? "rgba(255, 255, 255, 0.8)"
            : "rgba(255, 255, 255, 0.4)";
          ctx.strokeRect(slot.x - 12, slot.y - 12, 24, 24);
          ctx.setLineDash([]);

          // + 아이콘
          ctx.fillStyle = isSelected
            ? "#ffffff"
            : "rgba(255, 255, 255, 0.7)";
          ctx.font = "bold 18px sans-serif";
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

        // 그림자
        ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
        ctx.beginPath();
        ctx.ellipse(
          enemy.x + 2,
          enemy.y + enemy.radius * 0.7,
          enemy.radius * 0.8,
          enemy.radius * 0.3,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();

        // 기회비용 적 특수 효과
        if (enemy.type === "OPPORTUNITY") {
          const glowGradient = ctx.createRadialGradient(
            enemy.x,
            enemy.y,
            enemy.radius * 0.5,
            enemy.x,
            enemy.y,
            enemy.radius * 1.5
          );
          glowGradient.addColorStop(0, "rgba(251, 191, 36, 0.4)");
          glowGradient.addColorStop(1, "transparent");
          ctx.fillStyle = glowGradient;
          ctx.beginPath();
          ctx.arc(enemy.x, enemy.y, enemy.radius * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // 본체 (픽셀 느낌의 8각형)
        ctx.fillStyle = color;
        ctx.beginPath();
        const r = enemy.radius;
        const cx = enemy.x;
        const cy = enemy.y;
        // 8각형으로 픽셀 느낌
        ctx.moveTo(cx - r * 0.4, cy - r);
        ctx.lineTo(cx + r * 0.4, cy - r);
        ctx.lineTo(cx + r, cy - r * 0.4);
        ctx.lineTo(cx + r, cy + r * 0.4);
        ctx.lineTo(cx + r * 0.4, cy + r);
        ctx.lineTo(cx - r * 0.4, cy + r);
        ctx.lineTo(cx - r, cy + r * 0.4);
        ctx.lineTo(cx - r, cy - r * 0.4);
        ctx.closePath();
        ctx.fill();

        // 하이라이트
        ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.3, cy - r * 0.8);
        ctx.lineTo(cx + r * 0.3, cy - r * 0.8);
        ctx.lineTo(cx + r * 0.6, cy - r * 0.5);
        ctx.lineTo(cx - r * 0.1, cy - r * 0.2);
        ctx.lineTo(cx - r * 0.6, cy - r * 0.5);
        ctx.closePath();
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
        ctx.fillRect(hpBarX - 1, hpBarY - 1, hpBarWidth + 2, hpBarHeight + 2);

        const hpColor =
          hpRatio > 0.5
            ? "#22c55e"
            : hpRatio > 0.25
              ? "#fbbf24"
              : "#ef4444";
        ctx.fillStyle = hpColor;
        ctx.fillRect(hpBarX, hpBarY, hpBarWidth * hpRatio, hpBarHeight);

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

  /**
   * 발사체 그리기 (타입별 픽셀풍)
   */
  const drawProjectiles = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      for (const proj of projectiles) {
        // 미스 발사체는 흐리게 표시
        if (proj.isMiss) {
          ctx.globalAlpha = 0.4;
        }

        // 발사체 방향 계산
        const target = enemies.find((e) => e.id === proj.targetId);
        let angle = 0;
        if (target) {
          angle = Math.atan2(target.y - proj.y, target.x - proj.x);
        }

        // 타입별 발사체 렌더링
        const projSpriteName = `projectile_${proj.towerType.toLowerCase()}`;
        const projDrawn = hasSprite(projSpriteName) &&
          drawSprite(ctx, projSpriteName, proj.x, proj.y, { angle, scale: 1.5 });

        if (!projDrawn) {
          // 타입별 fallback 사용
          switch (proj.towerType) {
            case "STABILITY":
              drawProjectileStabilityFallback(ctx, proj.x, proj.y, angle);
              break;
            case "GROWTH":
              drawProjectileGrowthFallback(ctx, proj.x, proj.y, angle);
              break;
            case "AGGRESSIVE":
              drawProjectileAggressiveFallback(ctx, proj.x, proj.y, angle, proj.isCrit);
              break;
            case "HERO":
              // 영웅 발사체는 보라색 화살
              drawArrowFallback(ctx, proj.x, proj.y, angle, TOWER_COLORS.HERO);
              break;
            default:
              drawArrowFallback(ctx, proj.x, proj.y, angle, TOWER_COLORS[proj.towerType as TowerType]);
          }
        }

        ctx.globalAlpha = 1;
      }
    },
    [projectiles, enemies]
  );

  /**
   * 스틱맨 그리기 (전투 중)
   */
  const drawStickmanUnit = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const stickman = useStickmanStore.getState().activeStickman;
      if (!stickman || stickman.state === "dead") return;

      const params = getStickmanRenderParams(stickman, waypoints);
      drawStickman(ctx, params);

      // 스윙 이펙트
      if (stickman.isSwinging) {
        drawSwingTrail(
          ctx,
          stickman.x,
          stickman.y,
          params.facing,
          stickman.swingProgress
        );
      }
    },
    [waypoints]
  );

  /**
   * 피격 이펙트 (발사체 명중 시)
   */
  const drawHitEffects = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const now = performance.now();

      for (const effect of hitEffects) {
        const age = now - effect.createdAt;
        if (age >= effect.duration) continue;

        const progress = age / effect.duration;
        const fadeOut = 1 - progress;
        const scale = 1 + progress * 0.5;

        ctx.save();
        ctx.translate(effect.x, effect.y);
        ctx.scale(scale, scale);
        ctx.globalAlpha = fadeOut;

        switch (effect.type) {
          case "crit": {
            // 노란 별 폭발
            ctx.fillStyle = "#FBBF24";
            for (let i = 0; i < 8; i++) {
              const angle = (i / 8) * Math.PI * 2 + progress * 2;
              const dist = 8 + progress * 12;
              const sx = Math.cos(angle) * dist;
              const sy = Math.sin(angle) * dist;
              ctx.beginPath();
              ctx.arc(sx, sy, 3 - progress * 2, 0, Math.PI * 2);
              ctx.fill();
            }
            // 크리 텍스트
            ctx.fillStyle = "#FFFFFF";
            ctx.font = "bold 12px monospace";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("CRIT!", 0, -15);
            if (effect.value) {
              ctx.font = "bold 10px monospace";
              ctx.fillStyle = "#FBBF24";
              ctx.fillText(`${effect.value}`, 0, 0);
            }
            break;
          }
          case "splash": {
            // 주황 확산 링
            ctx.strokeStyle = "#F97316";
            ctx.lineWidth = 3 - progress * 2;
            const radius = 10 + progress * 40;
            ctx.beginPath();
            ctx.arc(0, 0, radius, 0, Math.PI * 2);
            ctx.stroke();
            break;
          }
          case "slow": {
            // 파란 눈송이
            ctx.fillStyle = "#3B82F6";
            for (let i = 0; i < 6; i++) {
              const angle = (i / 6) * Math.PI * 2;
              ctx.save();
              ctx.rotate(angle);
              ctx.fillRect(-1, -8, 2, 8);
              ctx.fillRect(-3, -5, 6, 2);
              ctx.restore();
            }
            break;
          }
          case "stack": {
            // 초록 +N 텍스트
            ctx.fillStyle = "#10B981";
            ctx.font = "bold 10px monospace";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(`+${effect.value || 1}`, 0, 0);
            // 위로 떠오르는 효과
            ctx.translate(0, -progress * 10);
            break;
          }
          case "miss": {
            // 회색 MISS 텍스트
            ctx.fillStyle = "#6B7280";
            ctx.font = "bold 10px monospace";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("MISS", 0, -progress * 15);
            break;
          }
        }

        ctx.restore();
      }
    },
    [hitEffects]
  );

  const drawUI = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const waveInfo = phase === "combat" ? currentWaveInfo : nextWaveInfo;
      const marketPhase = waveInfo?.marketPhase;
      const marketColor = marketPhase
        ? MARKET_PHASES[marketPhase].color
        : "#6B7280";

      // 시장 국면 배지 (픽셀 스타일)
      if (waveInfo) {
        // 배경
        ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
        ctx.fillRect(8, 8, 184, 54);
        ctx.strokeStyle = "#5a5a6e";
        ctx.lineWidth = 2;
        ctx.strokeRect(8, 8, 184, 54);

        // 내부 테두리
        ctx.strokeStyle = "#3a3a4e";
        ctx.lineWidth = 1;
        ctx.strokeRect(10, 10, 180, 50);

        ctx.fillStyle = marketColor;
        ctx.beginPath();
        ctx.arc(28, 35, 8, 0, Math.PI * 2);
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

      // 준비 페이즈 타이머
      if (phase === "prep" && prepTimeLeft > 0) {
        const timerColor =
          prepTimeLeft <= 5
            ? "#EF4444"
            : prepTimeLeft <= 10
              ? "#F59E0B"
              : "#ffffff";

        ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
        ctx.fillRect(canvasWidth - 102, 8, 94, 54);
        ctx.strokeStyle = "#5a5a6e";
        ctx.lineWidth = 2;
        ctx.strokeRect(canvasWidth - 102, 8, 94, 54);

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
        ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
        ctx.fillRect(canvasWidth - 102, 8, 94, 54);
        ctx.strokeStyle = "#5a5a6e";
        ctx.lineWidth = 2;
        ctx.strokeRect(canvasWidth - 102, 8, 94, 54);

        ctx.fillStyle = "#EF4444";
        ctx.font = "bold 18px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          `${enemies.length + enemiesToSpawn}`,
          canvasWidth - 55,
          28
        );

        ctx.fillStyle = "#a0aec0";
        ctx.font = "10px sans-serif";
        ctx.fillText("남은 리스크", canvasWidth - 55, 48);
      }

      // 골드 표시 (픽셀 스타일)
      ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
      ctx.fillRect(8, canvasHeight - 42, 104, 34);
      ctx.strokeStyle = "#5a5a6e";
      ctx.lineWidth = 2;
      ctx.strokeRect(8, canvasHeight - 42, 104, 34);

      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(`G ${gold}`, 18, canvasHeight - 25);

      // HP 표시
      ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
      ctx.fillRect(118, canvasHeight - 42, 84, 34);
      ctx.strokeStyle = "#5a5a6e";
      ctx.lineWidth = 2;
      ctx.strokeRect(118, canvasHeight - 42, 84, 34);

      const hpColor =
        coreHp / maxCoreHp > 0.5
          ? "#6366f1"
          : coreHp / maxCoreHp > 0.25
            ? "#fbbf24"
            : "#ef4444";
      ctx.fillStyle = hpColor;
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(`HP ${coreHp}/${maxCoreHp}`, 128, canvasHeight - 25);

      // 스틱맨 상태 표시 (전투 중)
      if (phase === "combat") {
        const stickmanStatus = useStickmanStore.getState().getStatus();
        const stickman = useStickmanStore.getState().activeStickman;

        ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
        ctx.fillRect(208, canvasHeight - 42, 94, 34);
        ctx.strokeStyle = "#5a5a6e";
        ctx.lineWidth = 2;
        ctx.strokeRect(208, canvasHeight - 42, 94, 34);

        let statusText = "";
        let statusColor = "#a0aec0";

        switch (stickmanStatus) {
          case "active":
            statusText = `HP ${stickman?.hp}/${stickman?.maxHp}`;
            statusColor = "#22c55e";
            break;
          case "dead":
          case "cooldown":
            const remaining = Math.ceil(
              useStickmanStore.getState().getCooldownRemaining() / 1000
            );
            statusText = `DEAD ${remaining}s`;
            statusColor = "#ef4444";
            break;
          case "ready":
            statusText = "READY";
            statusColor = "#60a5fa";
            break;
        }

        ctx.fillStyle = statusColor;
        ctx.font = "bold 12px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(statusText, 218, canvasHeight - 25);
      }
    },
    [
      gold,
      wave,
      phase,
      prepTimeLeft,
      canvasWidth,
      canvasHeight,
      enemies.length,
      enemiesToSpawn,
      currentWaveInfo,
      nextWaveInfo,
      coreHp,
      maxCoreHp,
    ]
  );

  const drawIdleScreen = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      // 타일 배경
      drawBackground(ctx);

      // 중앙 패널 (픽셀 스타일)
      const panelX = canvasWidth / 2 - 180;
      const panelY = canvasHeight / 2 - 100;
      const panelW = 360;
      const panelH = 200;

      // 패널 배경
      ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
      ctx.fillRect(panelX, panelY, panelW, panelH);

      // 테두리
      ctx.strokeStyle = "#6366f1";
      ctx.lineWidth = 3;
      ctx.strokeRect(panelX, panelY, panelW, panelH);

      // 내부 테두리
      ctx.strokeStyle = "#4338ca";
      ctx.lineWidth = 1;
      ctx.strokeRect(panelX + 4, panelY + 4, panelW - 8, panelH - 8);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 28px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Portfolio Defense", canvasWidth / 2, canvasHeight / 2 - 60);

      ctx.font = "16px sans-serif";
      ctx.fillStyle = "#a5b4fc";
      ctx.fillText(
        "투자의 진짜 어려움을 경험하세요",
        canvasWidth / 2,
        canvasHeight / 2 - 20
      );

      ctx.font = "13px sans-serif";
      ctx.fillStyle = "#9ca3af";
      ctx.fillText(
        '"모든 리스크를 관리하려다"',
        canvasWidth / 2,
        canvasHeight / 2 + 20
      );
      ctx.fillText(
        '"아무 기회도 잡지 못할 수 있다"',
        canvasWidth / 2,
        canvasHeight / 2 + 40
      );

      ctx.font = "14px sans-serif";
      ctx.fillStyle = "#6366f1";
      ctx.fillText(
        "우측 패널에서 '게임 시작' 클릭",
        canvasWidth / 2,
        canvasHeight / 2 + 75
      );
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

      // 캐시 업데이트 (prep/combat 페이즈에서)
      if (currentPhase === "prep" || currentPhase === "combat") {
        updateRenderCaches();
      }

      if (currentPhase === "idle") {
        updateRenderCaches();
        drawIdleScreen(ctx);
      } else if (currentPhase === "prep") {
        updatePrepTimer(deltaTime);
        drawBackground(ctx);
        drawPath(ctx);
        drawDecosBehind(ctx);
        drawTowerSlots(ctx, currentTime);
        drawCore(ctx, deltaTime);
        drawDecosForeground(ctx);
        drawUI(ctx);
      } else if (currentPhase === "combat") {
        updateGame(deltaTime, currentTime);

        // 스틱맨 업데이트
        const storeEnemies = useGameStore.getState().enemies;
        const damageEnemy = useGameStore.getState().damageEnemy;
        const gameCanvasWidth = useGameStore.getState().canvasWidth;
        const gameCanvasHeight = useGameStore.getState().canvasHeight;
        if (damageEnemy) {
          useStickmanStore.getState().updateStickman(
            deltaTime,
            currentTime,
            storeEnemies.map((e) => ({
              id: e.id,
              x: e.x,
              y: e.y,
              hp: e.hp,
              maxHp: e.maxHp,
            })),
            waypoints,
            (enemyId, damage) => damageEnemy(enemyId, damage, "HERO"),
            { width: gameCanvasWidth, height: gameCanvasHeight }
          );
        }

        drawBackground(ctx);
        drawPath(ctx);
        drawDecosBehind(ctx);
        drawTowerSlots(ctx, currentTime);
        drawCore(ctx, deltaTime);
        drawStickmanUnit(ctx); // 스틱맨 렌더링
        drawEnemies(ctx);
        drawProjectiles(ctx);
        drawHitEffects(ctx);
        drawDecosForeground(ctx);
        drawUI(ctx);
      }

      if (currentPhase !== "gameover") {
        animationRef.current = requestAnimationFrame(gameLoop);
      }
    },
    [
      drawBackground,
      drawPath,
      drawDecosBehind,
      drawDecosForeground,
      drawTowerSlots,
      drawCore,
      drawEnemies,
      drawProjectiles,
      drawStickmanUnit,
      drawHitEffects,
      drawUI,
      drawIdleScreen,
      updateGame,
      updatePrepTimer,
      updateRenderCaches,
      waypoints,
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
      className="rounded-xl border-2 border-gray-700 shadow-lg cursor-pointer"
      style={{
        maxWidth: "100%",
        height: "auto",
        imageRendering: "pixelated", // 픽셀 아트 스케일링
      }}
    />
  );
}
