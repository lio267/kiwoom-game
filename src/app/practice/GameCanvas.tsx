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
  type Shop,
} from "./store/useGameStore";
import {
  usePlayerHeroStore,
  getHeroByClass,
} from "@/lib/playerHero";
import {
  syncCardModifiersToGame,
  subscribeToCardChanges,
} from "@/lib/strategy-cards/adapters/cardAdapter";
import {
  normalizeActionFromKeyboardEvent,
  actionToSkillKey,
  actionToDirection,
  isTextInputFocused,
} from "@/lib/input";

// 스프라이트 애니메이션 시스템
import {
  gameAnimationManager,
  useAnimationStore,
  velocityToDirection,
  type HeroAnimationController,
} from "@/lib/spriteAnimation";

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

  // 스프라이트 애니메이션 시스템
  const heroAnimControllerRef = useRef<HeroAnimationController | null>(null);
  const animationInitializedRef = useRef<boolean>(false);
  const lastHeroVelocityRef = useRef<{ vx: number; vy: number }>({ vx: 0, vy: 0 });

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

  // 상점 시스템
  const shops = useGameStore((s) => s.shops);
  const nearbyShop = useGameStore((s) => s.nearbyShop);
  const openShop = useGameStore((s) => s.openShop);
  const isPaused = useGameStore((s) => s.isPaused);
  const setNearbyShop = useGameStore((s) => s.setNearbyShop);
  const openShopModal = useGameStore((s) => s.openShopModal);
  const closeShopModal = useGameStore((s) => s.closeShopModal);
  const togglePause = useGameStore((s) => s.togglePause);

  const updateGame = useGameStore((s) => s.updateGame);
  const updatePrepTimer = useGameStore((s) => s.updatePrepTimer);
  const setCanvasSize = useGameStore((s) => s.setCanvasSize);
  const selectSlot = useGameStore((s) => s.selectSlot);
  const selectTower = useGameStore((s) => s.selectTower);

  // 플레이어 영웅 스토어
  const heroClass = usePlayerHeroStore((s) => s.heroClass);
  const heroX = usePlayerHeroStore((s) => s.x);
  const heroY = usePlayerHeroStore((s) => s.y);
  const heroHp = usePlayerHeroStore((s) => s.hp);
  const heroMaxHp = usePlayerHeroStore((s) => s.maxHp);
  const heroIsAlive = usePlayerHeroStore((s) => s.isAlive);
  const visualEffects = usePlayerHeroStore((s) => s.visualEffects);

  // 플레이어 영웅 액션
  const setMoveDirection = usePlayerHeroStore((s) => s.setMoveDirection);
  const updatePosition = usePlayerHeroStore((s) => s.updatePosition);
  const updateCooldowns = usePlayerHeroStore((s) => s.updateCooldowns);
  const updateEffects = usePlayerHeroStore((s) => s.updateEffects);
  const useSkill = usePlayerHeroStore((s) => s.useSkill);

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
  // 스프라이트 애니메이션 시스템 초기화
  // ============================================

  useEffect(() => {
    if (!animationInitializedRef.current) {
      gameAnimationManager.initialize().then(() => {
        animationInitializedRef.current = true;
        console.log("[Animation] Sprite animation system initialized");
      });
    }

    return () => {
      // Cleanup on unmount - 리셋하지 않음 (스프라이트 캐시 유지)
      // gameAnimationManager.reset();
    };
  }, []);

  // 영웅 클래스 변경 시 애니메이션 컨트롤러 생성
  useEffect(() => {
    if (!heroClass) return;

    // 초기화 완료 대기 후 컨트롤러 생성
    const createController = async () => {
      // 초기화가 안됐으면 먼저 초기화
      if (!animationInitializedRef.current) {
        await gameAnimationManager.initialize();
        animationInitializedRef.current = true;
        console.log("[Animation] Sprite animation system initialized (deferred)");
      }

      // 기존 컨트롤러 제거
      if (heroAnimControllerRef.current) {
        gameAnimationManager.removeHeroAnimation("player_hero");
        heroAnimControllerRef.current = null;
      }

      // 새 컨트롤러 생성
      const controller = await gameAnimationManager.createHeroAnimation(
        "player_hero",
        heroClass as "warrior" | "archer" | "mage"
      );
      heroAnimControllerRef.current = controller;
      console.log(`[Animation] Hero animation controller created for ${heroClass}`);
    };

    createController();
  }, [heroClass]);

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
  // 키보드 이벤트 핸들링 (플레이어 영웅 조작)
  // ============================================

  // 자동공격 토글
  const toggleAutoAttack = usePlayerHeroStore((s) => s.toggleAutoAttack);
  const setTarget = usePlayerHeroStore((s) => s.setTarget);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ============================================
      // 입력 필드 포커스 체크 (input/textarea/contenteditable)
      // ============================================
      if (isTextInputFocused()) {
        console.log("[Input] BLOCKED - text input focused");
        return;
      }

      const currentPhase = useGameStore.getState().phase;
      const currentOpenShop = useGameStore.getState().openShop;
      const currentIsPaused = useGameStore.getState().isPaused;

      // 디버그 로그 (code 포함)
      console.log(`[Input] keydown: key="${e.key}" code="${e.code}" phase:${currentPhase} shop:${currentOpenShop} paused:${currentIsPaused} repeat:${e.repeat} composing:${e.isComposing}`);

      // ============================================
      // ESC: 상점 닫기 (항상 동작)
      // ============================================
      if (e.code === 'Escape' || e.key === 'Escape') {
        if (currentOpenShop) {
          closeShopModal();
          e.preventDefault();
          return;
        }
      }

      // ============================================
      // Enter: 근처 상점 열기 (항상 동작)
      // ============================================
      if (e.code === 'Enter' || e.key === 'Enter') {
        const currentNearbyShop = useGameStore.getState().nearbyShop;
        if (currentNearbyShop && !currentOpenShop) {
          openShopModal(currentNearbyShop.type);
          e.preventDefault();
          return;
        }
      }

      // ============================================
      // 액션 정규화 (code 우선, key 보조 - 한글 지원)
      // ============================================
      const action = normalizeActionFromKeyboardEvent(e);

      // ============================================
      // 일시정지: P키만 (Space는 스탯 패널용)
      // ============================================
      if (action === 'PAUSE' && !e.repeat) {
        if (currentPhase === 'prep' || currentPhase === 'combat') {
          togglePause();
          e.preventDefault();
          return;
        }
      }

      // ============================================
      // 이동: Arrow keys (code 기반)
      // ============================================
      const direction = actionToDirection(action);
      if (direction) {
        setMoveDirection(direction, true);
        e.preventDefault();
        return;
      }

      // ============================================
      // 영웅 조작 가드 체크
      // ============================================
      const canControlHero = (currentPhase === 'prep' || currentPhase === 'combat')
        && !currentOpenShop
        && !currentIsPaused;

      if (!canControlHero) {
        console.log("[Input] Hero control BLOCKED - canControlHero:", canControlHero);
        return;
      }

      // 반복 입력 방지 (스킬/토글)
      if (e.repeat) {
        return;
      }

      // ============================================
      // 자동공격 토글: T (한글 ㅅ 포함)
      // ============================================
      if (action === 'TOGGLE_AUTO') {
        console.log("[Input] Toggle auto-attack (code-based)");
        toggleAutoAttack();
        e.preventDefault();
        return;
      }

      // ============================================
      // 스킬: Q/W/E (한글 ㅂ/ㅈ/ㄷ 포함)
      // ============================================
      const skillKey = actionToSkillKey(action);
      if (skillKey) {
        console.log(`[Input] Skill ${skillKey} triggered (code: ${e.code}, key: ${e.key})`);

        // 스킬 애니메이션 트리거
        if (heroAnimControllerRef.current) {
          heroAnimControllerRef.current.triggerSkill();
        }

        useSkill(skillKey, performance.now());
        e.preventDefault();
        return;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      // 텍스트 입력 중이면 무시
      if (isTextInputFocused()) return;

      // 이동 키 해제: code 기반 (Arrow keys)
      const action = normalizeActionFromKeyboardEvent(e);
      const direction = actionToDirection(action);

      if (direction) {
        setMoveDirection(direction, false);
        e.preventDefault();
      }
    };

    // capture: true로 이벤트를 먼저 캡처
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('keyup', handleKeyUp, { capture: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('keyup', handleKeyUp, { capture: true });
    };
  }, [setMoveDirection, useSkill, closeShopModal, openShopModal, togglePause, toggleAutoAttack]);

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
      const currentPhase = useGameStore.getState().phase;
      const currentEnemies = useGameStore.getState().enemies;

      console.log(`[Input] canvas click - phase:${currentPhase}`);

      if (currentPhase !== "prep" && currentPhase !== "combat") return;

      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvasWidth / rect.width;
      const scaleY = canvasHeight / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;

      console.log(`[Input] canvas click pos: (${Math.round(x)}, ${Math.round(y)})`);

      // 1. 먼저 적 클릭 체크 (타겟팅)
      for (const enemy of currentEnemies) {
        const dx = x - enemy.x;
        const dy = y - enemy.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= enemy.radius + 5) {
          console.log(`[Input] Enemy clicked: ${enemy.id}`);
          setTarget(enemy.id);
          // 자동공격 활성화
          usePlayerHeroStore.getState().setAutoAttack(true);
          return;
        }
      }

      // 2. 타워 슬롯 클릭 체크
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

      // 3. 빈 공간 클릭 - 타겟 해제
      setTarget(null);
      selectSlot(null);
      selectTower(null);
    },
    [canvasWidth, canvasHeight, towerSlots, selectSlot, selectTower, setTarget]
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
      // 개선된 적 팔레트
      const ENEMY_PALETTES = {
        VOLATILITY: { primary: "#c04040", secondary: "#e06060", highlight: "#f08080", dark: "#802020" },
        BAD_NEWS: { primary: "#606080", secondary: "#808090", highlight: "#a0a0b0", dark: "#404050" },
        OPPORTUNITY: { primary: "#d0a030", secondary: "#e8c050", highlight: "#f0d870", dark: "#a07820" },
        OVERHEAT: { primary: "#8040a0", secondary: "#a060c0", highlight: "#c080e0", dark: "#502060" },
      };

      const time = Date.now() / 100;

      for (const enemy of enemies) {
        const p = ENEMY_PALETTES[enemy.type];
        const hpRatio = enemy.hp / enemy.maxHp;
        const r = enemy.radius;
        const cx = enemy.x;
        const cy = enemy.y;

        // 그림자
        ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
        ctx.beginPath();
        ctx.ellipse(cx + 2, cy + r * 0.8, r * 0.9, r * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();

        // 타입별 특수 효과 및 렌더링
        switch (enemy.type) {
          case "VOLATILITY":
            // 전기 슬라임 - 불규칙한 형태 + 스파크
            ctx.fillStyle = p.primary;
            ctx.beginPath();
            ctx.moveTo(cx - r * 0.5, cy - r * 0.9);
            ctx.lineTo(cx + r * 0.5, cy - r * 0.9);
            ctx.lineTo(cx + r * 0.9, cy - r * 0.4);
            ctx.lineTo(cx + r * 0.8, cy + r * 0.5);
            ctx.lineTo(cx + r * 0.3, cy + r * 0.8);
            ctx.lineTo(cx - r * 0.3, cy + r * 0.8);
            ctx.lineTo(cx - r * 0.8, cy + r * 0.5);
            ctx.lineTo(cx - r * 0.9, cy - r * 0.4);
            ctx.closePath();
            ctx.fill();

            // 하이라이트
            ctx.fillStyle = p.highlight;
            ctx.beginPath();
            ctx.arc(cx - r * 0.2, cy - r * 0.4, r * 0.3, 0, Math.PI * 2);
            ctx.fill();

            // 스파크 효과
            ctx.strokeStyle = p.secondary;
            ctx.lineWidth = 2;
            for (let i = 0; i < 3; i++) {
              const angle = (time + i * 2.1) % (Math.PI * 2);
              const sx = Math.cos(angle) * r * 0.6;
              const sy = Math.sin(angle) * r * 0.6;
              ctx.beginPath();
              ctx.moveTo(cx + sx, cy + sy);
              ctx.lineTo(cx + sx * 1.4, cy + sy * 1.4);
              ctx.stroke();
            }

            // 눈 (떨리는 효과)
            const eyeOffset = Math.sin(time * 2) * 1;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(cx - r * 0.35 + eyeOffset, cy - r * 0.2, r * 0.2, r * 0.25);
            ctx.fillRect(cx + r * 0.15 + eyeOffset, cy - r * 0.2, r * 0.2, r * 0.25);
            ctx.fillStyle = "#000000";
            ctx.fillRect(cx - r * 0.3 + eyeOffset, cy - r * 0.1, r * 0.1, r * 0.15);
            ctx.fillRect(cx + r * 0.2 + eyeOffset, cy - r * 0.1, r * 0.1, r * 0.15);
            break;

          case "BAD_NEWS":
            // 갑옷 고스트 - 망토 형태
            ctx.fillStyle = p.primary;
            ctx.beginPath();
            ctx.moveTo(cx - r * 0.3, cy - r);
            ctx.lineTo(cx + r * 0.3, cy - r);
            ctx.lineTo(cx + r * 0.8, cy - r * 0.3);
            ctx.lineTo(cx + r * 0.9, cy + r * 0.5);
            ctx.quadraticCurveTo(cx + r * 0.4, cy + r * 0.9, cx, cy + r * 0.7);
            ctx.quadraticCurveTo(cx - r * 0.4, cy + r * 0.9, cx - r * 0.9, cy + r * 0.5);
            ctx.lineTo(cx - r * 0.8, cy - r * 0.3);
            ctx.closePath();
            ctx.fill();

            // 어깨 패드
            ctx.fillStyle = p.secondary;
            ctx.fillRect(cx - r * 0.9, cy - r * 0.5, r * 0.4, r * 0.6);
            ctx.fillRect(cx + r * 0.5, cy - r * 0.5, r * 0.4, r * 0.6);

            // 후드 하이라이트
            ctx.fillStyle = p.highlight;
            ctx.beginPath();
            ctx.arc(cx - r * 0.1, cy - r * 0.6, r * 0.25, 0, Math.PI * 2);
            ctx.fill();

            // 빛나는 눈
            ctx.fillStyle = "#ff4444";
            ctx.beginPath();
            ctx.arc(cx - r * 0.25, cy - r * 0.3, r * 0.12, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(cx + r * 0.25, cy - r * 0.3, r * 0.12, 0, Math.PI * 2);
            ctx.fill();
            // 눈 글로우
            ctx.fillStyle = "rgba(255, 100, 100, 0.4)";
            ctx.beginPath();
            ctx.arc(cx - r * 0.25, cy - r * 0.3, r * 0.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(cx + r * 0.25, cy - r * 0.3, r * 0.2, 0, Math.PI * 2);
            ctx.fill();
            break;

          case "OPPORTUNITY":
            // 황금 코인 - 글로우 + 반짝임
            const gradient = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r * 1.5);
            gradient.addColorStop(0, "rgba(248, 216, 112, 0.5)");
            gradient.addColorStop(1, "transparent");
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(cx, cy, r * 1.5, 0, Math.PI * 2);
            ctx.fill();

            // 코인 본체
            ctx.fillStyle = p.primary;
            ctx.beginPath();
            ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = p.dark;
            ctx.lineWidth = 2;
            ctx.stroke();

            // 하이라이트
            ctx.fillStyle = p.highlight;
            ctx.beginPath();
            ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.35, 0, Math.PI * 2);
            ctx.fill();

            // $ 표시
            ctx.fillStyle = p.dark;
            ctx.font = `bold ${r * 0.8}px sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("$", cx, cy);

            // 반짝임 효과
            ctx.fillStyle = "#ffffff";
            for (let i = 0; i < 4; i++) {
              const angle = time * 0.5 + i * 1.57;
              const dist = r + Math.sin(time * 2 + i) * 3;
              const sx = cx + Math.cos(angle) * dist;
              const sy = cy + Math.sin(angle) * dist;
              ctx.fillRect(sx - 1, sy - 3, 2, 6);
              ctx.fillRect(sx - 3, sy - 1, 6, 2);
            }
            break;

          case "OVERHEAT":
            // 용암 골렘 - 보스 오라 + 뿔
            const aura = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 2);
            aura.addColorStop(0, "rgba(128, 64, 160, 0.4)");
            aura.addColorStop(1, "transparent");
            ctx.fillStyle = aura;
            ctx.beginPath();
            ctx.arc(cx, cy, r * 2, 0, Math.PI * 2);
            ctx.fill();

            // 본체 (거대한 각진 형태)
            ctx.fillStyle = p.primary;
            ctx.beginPath();
            ctx.moveTo(cx - r * 0.6, cy - r);
            ctx.lineTo(cx + r * 0.6, cy - r);
            ctx.lineTo(cx + r, cy - r * 0.4);
            ctx.lineTo(cx + r, cy + r * 0.6);
            ctx.lineTo(cx + r * 0.4, cy + r);
            ctx.lineTo(cx - r * 0.4, cy + r);
            ctx.lineTo(cx - r, cy + r * 0.6);
            ctx.lineTo(cx - r, cy - r * 0.4);
            ctx.closePath();
            ctx.fill();

            // 갑각 패턴
            ctx.fillStyle = p.secondary;
            ctx.fillRect(cx - r * 0.4, cy - r * 0.8, r * 0.8, r * 0.3);
            ctx.fillRect(cx - r * 0.6, cy - r * 0.3, r * 0.3, r * 0.6);
            ctx.fillRect(cx + r * 0.3, cy - r * 0.3, r * 0.3, r * 0.6);

            // 하이라이트
            ctx.fillStyle = p.highlight;
            ctx.beginPath();
            ctx.arc(cx - r * 0.3, cy - r * 0.5, r * 0.2, 0, Math.PI * 2);
            ctx.fill();

            // 뿔 (2개)
            ctx.fillStyle = p.dark;
            ctx.beginPath();
            ctx.moveTo(cx - r * 0.5, cy - r);
            ctx.lineTo(cx - r * 0.3, cy - r * 1.4);
            ctx.lineTo(cx - r * 0.2, cy - r);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(cx + r * 0.2, cy - r);
            ctx.lineTo(cx + r * 0.3, cy - r * 1.4);
            ctx.lineTo(cx + r * 0.5, cy - r);
            ctx.closePath();
            ctx.fill();

            // 눈 (빨간 타오르는 눈)
            ctx.fillStyle = "#ff4040";
            ctx.beginPath();
            ctx.arc(cx - r * 0.3, cy - r * 0.4, r * 0.18, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(cx + r * 0.3, cy - r * 0.4, r * 0.18, 0, Math.PI * 2);
            ctx.fill();

            // 화염 파티클 (HP 50% 이상)
            if (hpRatio > 0.5) {
              ctx.fillStyle = "#f0a050";
              for (let i = 0; i < 3; i++) {
                const fx = cx + Math.sin(time + i * 2) * r * 0.8;
                const fy = cy - r - 4 - (time + i * 5) % 10;
                ctx.fillRect(fx - 2, fy - 2, 4, 4);
              }
            }
            break;
        }

        // HP 바
        const hpBarWidth = r * 2.5;
        const hpBarHeight = 4;
        const hpBarX = cx - hpBarWidth / 2;
        const hpBarY = cy - r - 12;

        ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
        ctx.fillRect(hpBarX - 1, hpBarY - 1, hpBarWidth + 2, hpBarHeight + 2);

        const hpColor = hpRatio > 0.5 ? "#22c55e" : hpRatio > 0.25 ? "#fbbf24" : "#ef4444";
        ctx.fillStyle = hpColor;
        ctx.fillRect(hpBarX, hpBarY, hpBarWidth * hpRatio, hpBarHeight);

        // 타입 아이콘 (OVERHEAT와 OPPORTUNITY는 별도 처리됨)
        if (enemy.type === "VOLATILITY" || enemy.type === "BAD_NEWS") {
          ctx.fillStyle = p.dark;
          ctx.font = `bold ${r * 0.5}px sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(enemy.type === "VOLATILITY" ? "V" : "N", cx, cy + r * 0.4);
        }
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
   * 플레이어 영웅 그리기 (스프라이트 애니메이션 지원)
   */
  const drawPlayerHero = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const state = usePlayerHeroStore.getState();
      if (!state.heroClass || !state.isAlive) return;

      const heroDef = getHeroByClass(state.heroClass);
      if (!heroDef) return;

      const { x, y, hp, maxHp, rotation, activeAction } = state;
      const heroSize = 48; // 스프라이트 렌더링 크기 (32x32 -> 48x48로 확대)

      // 스프라이트 중심점 계산 (발 위치 = y)
      // drawHero는 중심점 기준으로 렌더링 (anchor 0.5, 0.5)
      // 스프라이트 중심 Y = 발 위치 - 높이의 절반
      const spriteCenterX = x;
      const spriteCenterY = y - heroSize / 2;

      // 그림자 (발 바로 아래)
      ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
      ctx.beginPath();
      ctx.ellipse(x, y + 2, heroSize / 3, heroSize / 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // 액션에 따른 회전 적용
      const shouldRotate = activeAction?.type === "skill_W" && rotation !== 0;

      ctx.save();
      if (shouldRotate) {
        ctx.translate(spriteCenterX, spriteCenterY);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.translate(-spriteCenterX, -spriteCenterY);
      }

      // 스프라이트 애니메이션 렌더링 시도
      const controller = heroAnimControllerRef.current;
      if (controller && animationInitializedRef.current) {
        // 스프라이트 그리기 (중심점 기준)
        gameAnimationManager.drawHero(
          ctx,
          "player_hero",
          spriteCenterX,
          spriteCenterY,
          heroSize
        );
      } else {
        // Fallback: 기존 원형 렌더링 (스프라이트 중심에 표시)
        ctx.fillStyle = heroDef.color;
        ctx.beginPath();
        ctx.arc(spriteCenterX, spriteCenterY, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 16px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(heroDef.icon, spriteCenterX, spriteCenterY);
      }

      ctx.restore();

      // HP 바 (스프라이트 위쪽에 표시)
      const hpBarWidth = 36;
      const hpBarHeight = 4;
      const hpBarX = x - hpBarWidth / 2;
      const hpBarY = y - heroSize - 8; // 발 위치 기준으로 재계산
      const hpRatio = hp / maxHp;

      ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
      ctx.fillRect(hpBarX - 1, hpBarY - 1, hpBarWidth + 2, hpBarHeight + 2);

      const hpColor = hpRatio > 0.5 ? "#22c55e" : hpRatio > 0.25 ? "#fbbf24" : "#ef4444";
      ctx.fillStyle = hpColor;
      ctx.fillRect(hpBarX, hpBarY, hpBarWidth * hpRatio, hpBarHeight);
    },
    []
  );

  /**
   * 스킬 이펙트 그리기
   */
  const drawSkillEffects = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const effects = usePlayerHeroStore.getState().visualEffects;
      const now = performance.now();

      for (const effect of effects) {
        const age = now - effect.startTime;
        const progress = Math.min(1, age / effect.duration);
        const fadeOut = 1 - progress;

        ctx.save();
        ctx.globalAlpha = fadeOut;

        switch (effect.type) {
          case "dash": {
            // 돌진 궤적
            ctx.strokeStyle = effect.color;
            ctx.lineWidth = 4;
            ctx.setLineDash([8, 4]);
            ctx.beginPath();
            ctx.arc(effect.x, effect.y, 20 + progress * 30, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            break;
          }
          case "aoe": {
            // 범위 공격 효과
            const radius = effect.radius || 50;
            const gradient = ctx.createRadialGradient(
              effect.x, effect.y, 0,
              effect.x, effect.y, radius * (0.5 + progress * 0.5)
            );
            gradient.addColorStop(0, effect.color + "80");
            gradient.addColorStop(1, "transparent");
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case "fireball": {
            // 화염구 폭발
            const radius = effect.radius || 40;
            for (let i = 0; i < 8; i++) {
              const angle = (i / 8) * Math.PI * 2 + progress * 2;
              const dist = radius * progress;
              ctx.fillStyle = i % 2 === 0 ? "#FF6B00" : "#FFAA00";
              ctx.beginPath();
              ctx.arc(
                effect.x + Math.cos(angle) * dist,
                effect.y + Math.sin(angle) * dist,
                6 * (1 - progress),
                0, Math.PI * 2
              );
              ctx.fill();
            }
            break;
          }
          case "frostzone": {
            // 냉기 장판
            const radius = effect.radius || 80;
            ctx.fillStyle = effect.color + "40";
            ctx.beginPath();
            ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
            ctx.fill();

            // 눈송이 파티클
            ctx.fillStyle = "#FFFFFF";
            for (let i = 0; i < 6; i++) {
              const angle = (i / 6) * Math.PI * 2 + now / 1000;
              const dist = radius * 0.6;
              ctx.beginPath();
              ctx.arc(
                effect.x + Math.cos(angle) * dist,
                effect.y + Math.sin(angle) * dist,
                3, 0, Math.PI * 2
              );
              ctx.fill();
            }
            break;
          }
          case "meteor_warning": {
            // 메테오 경고 표시
            const radius = effect.radius || 100;
            ctx.strokeStyle = "#FF4500";
            ctx.lineWidth = 3;
            ctx.setLineDash([10, 5]);
            ctx.beginPath();
            ctx.arc(effect.x, effect.y, radius * (0.5 + progress * 0.5), 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);

            // 경고 텍스트
            ctx.fillStyle = "#FF4500";
            ctx.font = "bold 14px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("⚠", effect.x, effect.y);
            break;
          }
          case "meteor_impact": {
            // 메테오 충돌
            const radius = effect.radius || 100;
            const gradient = ctx.createRadialGradient(
              effect.x, effect.y, 0,
              effect.x, effect.y, radius
            );
            gradient.addColorStop(0, "#FF4500");
            gradient.addColorStop(0.5, "#FF6B0080");
            gradient.addColorStop(1, "transparent");
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(effect.x, effect.y, radius * (0.3 + progress * 0.7), 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case "melee_swing": {
            // 근접 공격 휘두르기 효과 (호 모양)
            const swingRadius = 25 + progress * 15;
            const startAngle = -Math.PI * 0.6 - progress * 0.5;
            const endAngle = Math.PI * 0.6 + progress * 0.5;

            ctx.strokeStyle = effect.color;
            ctx.lineWidth = 6 - progress * 4;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.arc(effect.x, effect.y, swingRadius, startAngle, endAngle);
            ctx.stroke();

            // 내부 슬래시 라인
            for (let i = 0; i < 3; i++) {
              const angle = startAngle + (endAngle - startAngle) * (i + 0.5) / 3;
              const innerR = swingRadius * 0.4;
              const outerR = swingRadius;
              ctx.strokeStyle = `${effect.color}${Math.floor((1 - progress) * 200).toString(16).padStart(2, '0')}`;
              ctx.lineWidth = 3 - progress * 2;
              ctx.beginPath();
              ctx.moveTo(
                effect.x + Math.cos(angle) * innerR,
                effect.y + Math.sin(angle) * innerR
              );
              ctx.lineTo(
                effect.x + Math.cos(angle) * outerR,
                effect.y + Math.sin(angle) * outerR
              );
              ctx.stroke();
            }
            break;
          }

          // ============================================
          // 궁수 스킬 이펙트
          // ============================================
          case "multishot_arrow": {
            // 연사 화살 (여러 방향으로 발사)
            const arrowAngle = ((effect.angle || 0) * Math.PI) / 180 - Math.PI / 2; // 위쪽 기준
            const arrowLength = 30 + progress * 80;
            const endX = effect.x + Math.cos(arrowAngle) * arrowLength;
            const endY = effect.y + Math.sin(arrowAngle) * arrowLength;

            // 화살 궤적
            const trailGradient = ctx.createLinearGradient(effect.x, effect.y, endX, endY);
            trailGradient.addColorStop(0, "transparent");
            trailGradient.addColorStop(0.5, effect.color + "80");
            trailGradient.addColorStop(1, effect.color);
            ctx.strokeStyle = trailGradient;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(effect.x, effect.y);
            ctx.lineTo(endX, endY);
            ctx.stroke();

            // 화살촉
            ctx.fillStyle = effect.color;
            ctx.beginPath();
            ctx.arc(endX, endY, 4 * (1 - progress * 0.5), 0, Math.PI * 2);
            ctx.fill();
            break;
          }

          case "piercing_arrow": {
            // 관통화살 (강력한 황금 레이저)
            const length = effect.radius || 350;
            const beamWidth = 12 * (1 - progress * 0.3); // 더 굵은 빔
            const angle = (effect.angle || -90) * (Math.PI / 180); // degrees to radians

            ctx.save();
            ctx.translate(effect.x, effect.y);
            ctx.rotate(angle + Math.PI / 2); // 회전 적용

            // 외곽 글로우
            ctx.shadowColor = "#FFD700";
            ctx.shadowBlur = 20;

            // 빔 본체 (그라데이션)
            const beamGradient = ctx.createLinearGradient(0, 0, 0, -length);
            beamGradient.addColorStop(0, "#FFD700");
            beamGradient.addColorStop(0.2, "#FFFF00");
            beamGradient.addColorStop(0.5, "#FFD700CC");
            beamGradient.addColorStop(1, "transparent");
            ctx.fillStyle = beamGradient;
            ctx.fillRect(-beamWidth / 2, -length, beamWidth, length);

            // 화살촉 (삼각형)
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.moveTo(0, -length - 15);
            ctx.lineTo(-8, -length + 5);
            ctx.lineTo(8, -length + 5);
            ctx.closePath();
            ctx.fill();

            // 중앙 밝은 라인
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 3;
            ctx.globalAlpha = fadeOut;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -length * 0.9);
            ctx.stroke();

            // 파티클 효과 (양쪽으로 퍼지는)
            ctx.fillStyle = "#FFD700";
            for (let i = 0; i < 8; i++) {
              const py = -length * (0.1 + i * 0.1) * (0.3 + progress * 0.7);
              const px = Math.sin(now / 80 + i * 1.5) * (8 + progress * 10);
              ctx.globalAlpha = fadeOut * 0.6;
              ctx.beginPath();
              ctx.arc(px, py, 3, 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.shadowBlur = 0;
            ctx.restore();
            break;
          }

          case "trap": {
            // 덫 (바닥에 설치)
            const trapRadius = effect.radius || 50;

            // 덫 범위 표시
            ctx.strokeStyle = effect.color + "80";
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.arc(effect.x, effect.y, trapRadius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);

            // 덫 본체 (톱니 모양)
            ctx.fillStyle = effect.color;
            ctx.strokeStyle = "#654321";
            ctx.lineWidth = 2;
            const teeth = 8;
            ctx.beginPath();
            for (let i = 0; i < teeth; i++) {
              const angle = (i / teeth) * Math.PI * 2;
              const nextAngle = ((i + 1) / teeth) * Math.PI * 2;
              const innerR = 15;
              const outerR = 25;

              if (i === 0) {
                ctx.moveTo(
                  effect.x + Math.cos(angle) * outerR,
                  effect.y + Math.sin(angle) * outerR
                );
              }
              ctx.lineTo(
                effect.x + Math.cos((angle + nextAngle) / 2) * innerR,
                effect.y + Math.sin((angle + nextAngle) / 2) * innerR
              );
              ctx.lineTo(
                effect.x + Math.cos(nextAngle) * outerR,
                effect.y + Math.sin(nextAngle) * outerR
              );
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // 중앙 원
            ctx.fillStyle = "#8B0000";
            ctx.beginPath();
            ctx.arc(effect.x, effect.y, 8, 0, Math.PI * 2);
            ctx.fill();

            // 활성화 표시 (깜빡임)
            if (Math.floor(now / 500) % 2 === 0) {
              ctx.fillStyle = "#FF0000";
              ctx.beginPath();
              ctx.arc(effect.x, effect.y, 4, 0, Math.PI * 2);
              ctx.fill();
            }
            break;
          }

          case "trap_explosion": {
            // 덫 폭발 이펙트
            const explosionRadius = effect.radius || 60;
            const expandProgress = Math.min(1, progress * 2); // 빠르게 확장
            const currentRadius = explosionRadius * expandProgress;

            // 외곽 충격파
            ctx.strokeStyle = `rgba(255, 69, 0, ${fadeOut})`;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(effect.x, effect.y, currentRadius, 0, Math.PI * 2);
            ctx.stroke();

            // 내부 폭발 (그라데이션)
            const explosionGradient = ctx.createRadialGradient(
              effect.x, effect.y, 0,
              effect.x, effect.y, currentRadius
            );
            explosionGradient.addColorStop(0, `rgba(255, 255, 200, ${fadeOut * 0.8})`);
            explosionGradient.addColorStop(0.3, `rgba(255, 165, 0, ${fadeOut * 0.6})`);
            explosionGradient.addColorStop(0.6, `rgba(255, 69, 0, ${fadeOut * 0.4})`);
            explosionGradient.addColorStop(1, "transparent");
            ctx.fillStyle = explosionGradient;
            ctx.beginPath();
            ctx.arc(effect.x, effect.y, currentRadius, 0, Math.PI * 2);
            ctx.fill();

            // 파편 효과
            ctx.fillStyle = "#8B4513";
            for (let i = 0; i < 12; i++) {
              const fragAngle = (i / 12) * Math.PI * 2;
              const fragDist = currentRadius * (0.3 + Math.random() * 0.7);
              const fx = effect.x + Math.cos(fragAngle) * fragDist;
              const fy = effect.y + Math.sin(fragAngle) * fragDist;
              ctx.globalAlpha = fadeOut * 0.8;
              ctx.beginPath();
              ctx.arc(fx, fy, 3 + Math.random() * 2, 0, Math.PI * 2);
              ctx.fill();
            }

            // 불꽃 파티클
            ctx.fillStyle = "#FF4500";
            for (let i = 0; i < 8; i++) {
              const fireAngle = (i / 8) * Math.PI * 2 + progress * 3;
              const fireDist = currentRadius * (0.5 + progress * 0.5);
              const fx = effect.x + Math.cos(fireAngle) * fireDist;
              const fy = effect.y + Math.sin(fireAngle) * fireDist - progress * 20;
              ctx.globalAlpha = fadeOut * 0.6;
              ctx.beginPath();
              ctx.arc(fx, fy, 4 - progress * 3, 0, Math.PI * 2);
              ctx.fill();
            }
            break;
          }
        }

        ctx.restore();
      }
    },
    []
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

  /**
   * 영웅 발사체 그리기 (frostbolt, arrow 등)
   */
  const drawHeroProjectiles = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const heroProjectiles = usePlayerHeroStore.getState().projectiles;

      for (const proj of heroProjectiles) {
        // 발사체 방향 계산
        const dx = proj.targetX - proj.x;
        const dy = proj.targetY - proj.y;
        const angle = Math.atan2(dy, dx);

        ctx.save();
        ctx.translate(proj.x, proj.y);
        ctx.rotate(angle);

        switch (proj.type) {
          case "frostbolt": {
            // 냉기 화살 (파란색 + 빛 효과)
            // 꼬리 효과
            const gradient = ctx.createLinearGradient(-20, 0, 5, 0);
            gradient.addColorStop(0, "transparent");
            gradient.addColorStop(0.5, "#87CEEB80");
            gradient.addColorStop(1, "#00CED1");
            ctx.strokeStyle = gradient;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(-20, 0);
            ctx.lineTo(5, 0);
            ctx.stroke();

            // 코어 (밝은 푸른색)
            ctx.fillStyle = "#00CED1";
            ctx.beginPath();
            ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
            ctx.fill();

            // 내부 빛
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.ellipse(2, -1, 3, 2, 0, 0, Math.PI * 2);
            ctx.fill();

            // 얼음 조각 파티클
            ctx.fillStyle = "#87CEEB";
            for (let i = 0; i < 3; i++) {
              const offsetX = -5 - i * 4;
              const offsetY = Math.sin(Date.now() / 100 + i) * 3;
              ctx.beginPath();
              ctx.arc(offsetX, offsetY, 2, 0, Math.PI * 2);
              ctx.fill();
            }
            break;
          }
          case "arrow": {
            // 화살 (갈색 + 깃털)
            // 화살대
            ctx.strokeStyle = "#8B4513";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-15, 0);
            ctx.lineTo(5, 0);
            ctx.stroke();

            // 화살촉
            ctx.fillStyle = "#C0C0C0";
            ctx.beginPath();
            ctx.moveTo(10, 0);
            ctx.lineTo(5, -3);
            ctx.lineTo(5, 3);
            ctx.closePath();
            ctx.fill();

            // 깃털
            ctx.fillStyle = "#DC143C";
            ctx.beginPath();
            ctx.moveTo(-15, 0);
            ctx.lineTo(-18, -4);
            ctx.lineTo(-12, 0);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-15, 0);
            ctx.lineTo(-18, 4);
            ctx.lineTo(-12, 0);
            ctx.closePath();
            ctx.fill();
            break;
          }
          default: {
            // 기본 발사체 (보라색 구체)
            ctx.fillStyle = "#A855F7";
            ctx.beginPath();
            ctx.arc(0, 0, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.arc(2, -2, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.restore();
      }
    },
    []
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

      // 플레이어 영웅 상태 표시 (전투 중)
      if (phase === "combat") {
        const heroState = usePlayerHeroStore.getState();
        if (heroState.heroClass) {
          ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
          ctx.fillRect(208, canvasHeight - 42, 94, 34);
          ctx.strokeStyle = "#5a5a6e";
          ctx.lineWidth = 2;
          ctx.strokeRect(208, canvasHeight - 42, 94, 34);

          const statusText = heroState.isAlive
            ? `HP ${heroState.hp}/${heroState.maxHp}`
            : "💀 DEAD";
          const statusColor = heroState.isAlive ? "#22c55e" : "#ef4444";

          ctx.fillStyle = statusColor;
          ctx.font = "bold 12px sans-serif";
          ctx.textAlign = "left";
          ctx.fillText(statusText, 218, canvasHeight - 25);
        }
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

  /**
   * 상점 그리기
   */
  const drawShops = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const storeShops = useGameStore.getState().shops;
      const storeNearbyShop = useGameStore.getState().nearbyShop;

      // 상점 타입별 스타일 정의
      const shopStyles: Record<string, { color: string; glowColor: string; icon: string }> = {
        HERO_CHANGE: { color: "#10b981", glowColor: "rgba(16, 185, 129, 0.5)", icon: "🔄" },
        GEAR: { color: "#f59e0b", glowColor: "rgba(251, 191, 36, 0.5)", icon: "⚔️" },
        SKILL: { color: "#7c3aed", glowColor: "rgba(168, 85, 247, 0.5)", icon: "⚡" },
      };

      for (const shop of storeShops) {
        const isNearby = storeNearbyShop?.id === shop.id;
        const style = shopStyles[shop.type] || shopStyles.GEAR;

        // 상점 배경 원
        ctx.save();
        ctx.translate(shop.x, shop.y);

        // 상점 범위 표시 (항상 보이는 반투명 원)
        ctx.fillStyle = style.glowColor.replace("0.5", "0.15");
        ctx.beginPath();
        ctx.arc(0, 0, shop.radius, 0, Math.PI * 2);
        ctx.fill();

        // 범위 테두리 (점선)
        ctx.strokeStyle = style.color;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        // 글로우 효과 (근처일 때)
        if (isNearby) {
          const glow = ctx.createRadialGradient(0, 0, 15, 0, 0, 35);
          glow.addColorStop(0, style.glowColor);
          glow.addColorStop(1, "transparent");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(0, 0, 35, 0, Math.PI * 2);
          ctx.fill();
        }

        // 상점 아이콘 배경
        ctx.fillStyle = style.color;
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fill();

        // 테두리
        ctx.strokeStyle = isNearby ? "#ffffff" : "#000000";
        ctx.lineWidth = isNearby ? 3 : 2;
        ctx.stroke();

        // 아이콘
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 14px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(style.icon, 0, 1);

        // 상점 이름 (항상 표시, 근처일 때 강조)
        ctx.fillStyle = isNearby ? "rgba(0, 0, 0, 0.9)" : "rgba(0, 0, 0, 0.6)";
        ctx.fillRect(-45, 25, 90, 18);
        ctx.fillStyle = isNearby ? "#ffffff" : "#cccccc";
        ctx.font = isNearby ? "bold 10px sans-serif" : "9px sans-serif";
        ctx.fillText(shop.name, 0, 34);

        // Enter 키 힌트 (근처일 때만)
        if (isNearby) {
          ctx.fillStyle = "#fbbf24";
          ctx.font = "bold 9px sans-serif";
          ctx.fillText("[ Enter ]", 0, 50);
        }

        ctx.restore();
      }
    },
    []
  );

  /**
   * 일시정지 오버레이
   */
  const drawPauseOverlay = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const storeIsPaused = useGameStore.getState().isPaused;
      const storeOpenShop = useGameStore.getState().openShop;

      if (!storeIsPaused) return;

      // 상점이 열려있으면 오버레이만 (텍스트 없음)
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      if (!storeOpenShop) {
        // 일시정지 UI
        ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
        ctx.fillRect(canvasWidth / 2 - 100, canvasHeight / 2 - 40, 200, 80);
        ctx.strokeStyle = "#6366f1";
        ctx.lineWidth = 3;
        ctx.strokeRect(canvasWidth / 2 - 100, canvasHeight / 2 - 40, 200, 80);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 24px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("⏸ PAUSED", canvasWidth / 2, canvasHeight / 2 - 10);

        ctx.font = "12px sans-serif";
        ctx.fillStyle = "#9ca3af";
        ctx.fillText("P로 재개 | Space로 스탯 확인", canvasWidth / 2, canvasHeight / 2 + 20);
      }
    },
    [canvasWidth, canvasHeight]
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

        // 준비 페이즈에서도 애니메이션 업데이트
        gameAnimationManager.update(deltaTime);

        drawBackground(ctx);
        drawPath(ctx);
        drawDecosBehind(ctx);
        drawShops(ctx);  // 상점 렌더링
        drawTowerSlots(ctx, currentTime);
        drawCore(ctx, deltaTime);
        drawPlayerHero(ctx); // 준비 페이즈에서도 영웅 표시
        drawDecosForeground(ctx);
        drawUI(ctx);
        drawPauseOverlay(ctx);  // 일시정지 오버레이
      } else if (currentPhase === "combat") {
        updateGame(deltaTime, currentTime);

        // 플레이어 영웅 업데이트
        const gameCanvasWidth = useGameStore.getState().canvasWidth;
        const gameCanvasHeight = useGameStore.getState().canvasHeight;
        const storeShops = useGameStore.getState().shops;
        const storeSetNearbyShop = useGameStore.getState().setNearbyShop;
        const storeIsPaused = useGameStore.getState().isPaused;

        // 일시정지 상태가 아닐 때만 플레이어 영웅 업데이트
        if (!storeIsPaused) {
          // 영웅 이동 업데이트
          const prevX = usePlayerHeroStore.getState().x;
          const prevY = usePlayerHeroStore.getState().y;

          usePlayerHeroStore.getState().updatePosition(deltaTime, {
            width: gameCanvasWidth,
            height: gameCanvasHeight,
          });

          // 스프라이트 애니메이션 업데이트
          gameAnimationManager.update(deltaTime);

          // 영웅 이동에 따른 애니메이션 상태 업데이트
          const newX = usePlayerHeroStore.getState().x;
          const newY = usePlayerHeroStore.getState().y;
          const vx = (newX - prevX) / (deltaTime / 1000); // pixels per second
          const vy = (newY - prevY) / (deltaTime / 1000);

          // 속도 변화 시에만 애니메이션 상태 업데이트
          if (heroAnimControllerRef.current) {
            const lastVel = lastHeroVelocityRef.current;
            const velocityChanged = Math.abs(vx - lastVel.vx) > 5 || Math.abs(vy - lastVel.vy) > 5;

            if (velocityChanged || (vx !== 0 || vy !== 0)) {
              heroAnimControllerRef.current.updateMovement(vx, vy);
              lastHeroVelocityRef.current = { vx, vy };
            }
          }

          // 쿨다운 업데이트
          usePlayerHeroStore.getState().updateCooldowns(deltaTime);

          // 액션 시스템 업데이트 (전사 전용)
          usePlayerHeroStore.getState().updateAction(currentTime, deltaTime);
          usePlayerHeroStore.getState().updateFacingDirection();

          // 이펙트 업데이트
          usePlayerHeroStore.getState().updateEffects(currentTime);

          // 자동공격 로직
          const heroState = usePlayerHeroStore.getState();
          const storeEnemies = useGameStore.getState().enemies;

          if (heroState.heroClass && heroState.isAlive && heroState.autoAttack) {
            const heroDef = getHeroByClass(heroState.heroClass);
            if (!heroDef) return;

            const attackRange = heroDef.attackRange;

            // 현재 타겟이 유효한지 + 사거리 내인지 체크
            let validTarget: { enemy: typeof storeEnemies[0]; dist: number } | null = null;
            if (heroState.targetId) {
              const targetEnemy = storeEnemies.find((e) => e.id === heroState.targetId);
              if (targetEnemy && targetEnemy.hp > 0) {
                const dx = targetEnemy.x - heroState.x;
                const dy = targetEnemy.y - heroState.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist <= attackRange) {
                  validTarget = { enemy: targetEnemy, dist };
                }
              }
            }

            // 타겟이 없거나 사거리 밖이면 사거리 내 가장 가까운 적 자동 타겟
            if (!validTarget && storeEnemies.length > 0) {
              let closest: { enemy: typeof storeEnemies[0]; dist: number } | null = null;
              for (const enemy of storeEnemies) {
                const dx = enemy.x - heroState.x;
                const dy = enemy.y - heroState.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                // 사거리 내의 가장 가까운 적만 타겟팅
                if (dist <= attackRange && (!closest || dist < closest.dist)) {
                  closest = { enemy, dist };
                }
              }
              if (closest) {
                usePlayerHeroStore.getState().setTarget(closest.enemy.id);
                validTarget = closest;
              }
            }

            // 사거리 내 타겟이 있으면 공격 시도
            if (validTarget) {
              const attackResult = usePlayerHeroStore.getState().tryBasicAttack(currentTime);
              if (attackResult) {
                const targetEnemy = validTarget.enemy;
                const isMelee = attackRange <= 80; // 근접 공격 판정

                // 공격 애니메이션 트리거 + 타겟 방향으로 회전
                if (heroAnimControllerRef.current) {
                  heroAnimControllerRef.current.setFacingDirection(
                    targetEnemy.x, targetEnemy.y, heroState.x, heroState.y
                  );
                  heroAnimControllerRef.current.triggerAttack();
                }

                if (isMelee) {
                  // 근접 공격: 즉시 데미지 + 히트 이펙트
                  useGameStore.getState().damageEnemy(attackResult.targetId, attackResult.damage, "HERO");

                  // 근접 공격 이펙트 추가
                  usePlayerHeroStore.getState().addVisualEffect({
                    type: "melee_swing",
                    x: heroState.x + (targetEnemy.x - heroState.x) * 0.5,
                    y: heroState.y + (targetEnemy.y - heroState.y) * 0.5,
                    duration: 200,
                    color: heroDef.color,
                  });

                  // 히트 이펙트
                  useGameStore.getState().addHitEffect({
                    x: targetEnemy.x,
                    y: targetEnemy.y,
                    type: "crit", // 기본 공격도 작은 이펙트
                    duration: 200,
                    value: attackResult.damage,
                  });

                  console.log(`[Hero] Melee attack: ${attackResult.damage} damage to ${targetEnemy.id.slice(0,8)}`);
                } else {
                  // 원거리 공격: 발사체 생성
                  usePlayerHeroStore.getState().addProjectile({
                    x: heroState.x,
                    y: heroState.y,
                    targetX: targetEnemy.x,
                    targetY: targetEnemy.y,
                    speed: 400,
                    damage: attackResult.damage,
                    type: heroState.heroClass === "mage" ? "frostbolt" : "arrow",
                  });

                  console.log(`[Hero] Ranged attack: projectile created -> ${targetEnemy.id.slice(0,8)}`);
                }
              }
            }
          }

          // ============================================
          // 영웅 발사체 업데이트 및 충돌 처리
          // ============================================
          const completedProjectiles = usePlayerHeroStore.getState().updateProjectiles(deltaTime);
          for (const proj of completedProjectiles) {
            // 발사체가 목표에 도달하면 데미지 적용
            const targetEnemy = storeEnemies.find(e => {
              const dx = e.x - proj.targetX;
              const dy = e.y - proj.targetY;
              return Math.sqrt(dx * dx + dy * dy) < 30; // 30px 범위 내 적 탐색
            });

            if (targetEnemy) {
              useGameStore.getState().damageEnemy(targetEnemy.id, proj.damage, "HERO");

              // 히트 이펙트
              useGameStore.getState().addHitEffect({
                x: targetEnemy.x,
                y: targetEnemy.y,
                type: "crit",
                duration: 250,
                value: proj.damage,
              });

              console.log(`[Hero] Projectile hit: ${proj.damage} damage to ${targetEnemy.id.slice(0,8)}`);
            }
          }

          // ============================================
          // 스킬 데미지 처리
          // ============================================
          const pendingDamages = usePlayerHeroStore.getState().getPendingSkillDamages();
          const gameDamageEnemy = useGameStore.getState().damageEnemy;
          const gameEnemies = useGameStore.getState().enemies;
          const addHitEffect = useGameStore.getState().addHitEffect;

          for (const skillDmg of pendingDamages) {
            // 딜레이가 있는 스킬 (meteor 등) 체크
            const elapsed = currentTime - skillDmg.createdAt;
            if (skillDmg.delay && elapsed < skillDmg.delay) continue;

            // 이미 처리된 스킬 스킵
            if (skillDmg.processed) continue;

            // ============================================
            // 덫 특수 처리: 몬스터가 밟을 때까지 대기
            // ============================================
            if (skillDmg.type === "trap" && skillDmg.trapTriggered === false) {
              const trapElapsed = currentTime - skillDmg.createdAt;
              const trapDuration = skillDmg.trapDuration || 30000;

              // 30초 경과 시 덫 제거
              if (trapElapsed >= trapDuration) {
                usePlayerHeroStore.setState((state) => ({
                  pendingSkillDamages: state.pendingSkillDamages.map((d) =>
                    d.id === skillDmg.id ? { ...d, processed: true } : d
                  ),
                }));
                // 덫 이펙트 제거
                usePlayerHeroStore.setState((state) => ({
                  visualEffects: state.visualEffects.filter(e =>
                    !(e.type === "trap" && Math.abs(e.x - skillDmg.x) < 5 && Math.abs(e.y - skillDmg.y) < 5)
                  ),
                }));
                console.log(`[Trap] Expired after ${trapDuration / 1000}s`);
                continue;
              }

              // 몬스터가 덫 위를 지나가는지 체크
              const trapRadius = skillDmg.radius || 60;
              for (const enemy of gameEnemies) {
                const dx = enemy.x - skillDmg.x;
                const dy = enemy.y - skillDmg.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist <= trapRadius) {
                  // 덫 폭발!
                  console.log(`[Trap] TRIGGERED by enemy ${enemy.id}! Dealing ${skillDmg.damage} damage`);

                  // 범위 내 모든 적에게 데미지
                  for (const targetEnemy of gameEnemies) {
                    const tdx = targetEnemy.x - skillDmg.x;
                    const tdy = targetEnemy.y - skillDmg.y;
                    const tdist = Math.sqrt(tdx * tdx + tdy * tdy);

                    if (tdist <= trapRadius) {
                      gameDamageEnemy(targetEnemy.id, skillDmg.damage, "HERO");
                      addHitEffect({
                        x: targetEnemy.x,
                        y: targetEnemy.y,
                        type: "crit",
                        duration: 400,
                        value: skillDmg.damage,
                      });
                    }
                  }

                  // 폭발 이펙트 추가
                  usePlayerHeroStore.getState().addVisualEffect({
                    type: "trap_explosion",
                    x: skillDmg.x,
                    y: skillDmg.y,
                    radius: trapRadius,
                    duration: 500,
                    color: "#FF4500",
                  });

                  // 덫 제거 (trapTriggered = true로 표시)
                  usePlayerHeroStore.setState((state) => ({
                    pendingSkillDamages: state.pendingSkillDamages.map((d) =>
                      d.id === skillDmg.id ? { ...d, trapTriggered: true, processed: true } : d
                    ),
                    visualEffects: state.visualEffects.filter(e =>
                      !(e.type === "trap" && Math.abs(e.x - skillDmg.x) < 5 && Math.abs(e.y - skillDmg.y) < 5)
                    ),
                  }));
                  break; // 한 번만 터짐
                }
              }
              continue; // 덫은 여기서 처리 완료, 다음 스킬로
            }

            // 스킬 타입별 데미지 처리
            const { type, x, y, damage, radius, bonusThreshold } = skillDmg;

            // ============================================
            // 궁수 스킬 특수 처리
            // ============================================
            if (type === "multishot") {
              // 연사: 가장 가까운 적 3명에게 각각 데미지
              const sortedEnemies = [...gameEnemies]
                .map(e => ({
                  enemy: e,
                  dist: Math.sqrt((e.x - x) ** 2 + (e.y - y) ** 2)
                }))
                .filter(e => e.dist <= 250) // 250px 사거리
                .sort((a, b) => a.dist - b.dist)
                .slice(0, 3); // 최대 3명

              for (const { enemy } of sortedEnemies) {
                gameDamageEnemy(enemy.id, damage, "HERO");
                addHitEffect({
                  x: enemy.x,
                  y: enemy.y,
                  type: "crit",
                  duration: 200,
                  value: damage,
                });
              }
            }
            else if (type === "piercing") {
              // 관통화살: 방향 기반 직선상 모든 적 관통
              const pierceLength = radius || 350;
              const pierceWidth = 50; // 좌우 50px 범위 (더 넓게)
              const direction = skillDmg.direction ?? -Math.PI / 2; // 기본값: 위쪽
              const hitEnemies = skillDmg.hitEnemies || [];

              for (const enemy of gameEnemies) {
                // 이미 맞은 적은 스킵
                if (hitEnemies.includes(enemy.id)) continue;

                // 발사 위치에서 적까지의 벡터
                const dx = enemy.x - x;
                const dy = enemy.y - y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                // 사거리 체크
                if (dist > pierceLength) continue;
                if (dist < 10) continue; // 너무 가까운 경우 스킵

                // 발사 방향의 단위 벡터
                const dirX = Math.cos(direction);
                const dirY = Math.sin(direction);

                // 적이 발사 방향 쪽에 있는지 체크 (내적 > 0)
                const dotProduct = dx * dirX + dy * dirY;
                if (dotProduct <= 0) continue; // 반대 방향이면 스킵

                // 발사선에서 적까지의 수직 거리
                const crossProduct = Math.abs(dx * dirY - dy * dirX);
                if (crossProduct > pierceWidth) continue;

                // 관통 피해!
                gameDamageEnemy(enemy.id, damage, "HERO");
                addHitEffect({
                  x: enemy.x,
                  y: enemy.y,
                  type: "crit",
                  duration: 300,
                  value: damage,
                });
                hitEnemies.push(enemy.id);
                console.log(`[Piercing] Hit enemy ${enemy.id}, total hits: ${hitEnemies.length}`);
              }

              // hitEnemies 업데이트
              usePlayerHeroStore.setState((state) => ({
                pendingSkillDamages: state.pendingSkillDamages.map((d) =>
                  d.id === skillDmg.id ? { ...d, hitEnemies } : d
                ),
              }));
            }
            // 범위 내 적 찾기 및 데미지 적용 (일반 스킬)
            else if (damage > 0) {
              for (const enemy of gameEnemies) {
                const dx = enemy.x - x;
                const dy = enemy.y - y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                // 범위 스킬 (aoe, fireball, meteor, frostzone)
                if (radius && dist <= radius) {
                  let finalDamage = damage;

                  // execute 보너스 (HP 30% 이하 적에게 2배)
                  if (type === "execute" && bonusThreshold) {
                    const hpRatio = enemy.hp / (enemy.maxHp || enemy.hp);
                    if (hpRatio <= bonusThreshold) {
                      finalDamage = damage * 2;
                    }
                  }

                  gameDamageEnemy(enemy.id, finalDamage, "HERO");
                  addHitEffect({
                    x: enemy.x,
                    y: enemy.y,
                    type: type === "execute" && bonusThreshold && enemy.hp / enemy.maxHp <= bonusThreshold ? "crit" : "splash",
                    duration: 200,
                    value: finalDamage,
                  });
                }
                // 근접 스킬 (dash, execute - 근접 범위)
                else if (!radius && dist <= 60) {
                  let finalDamage = damage;

                  if (type === "execute" && bonusThreshold) {
                    const hpRatio = enemy.hp / (enemy.maxHp || enemy.hp);
                    if (hpRatio <= bonusThreshold) {
                      finalDamage = damage * 2;
                    }
                  }

                  gameDamageEnemy(enemy.id, finalDamage, "HERO");
                  addHitEffect({
                    x: enemy.x,
                    y: enemy.y,
                    type: "crit",
                    duration: 200,
                    value: finalDamage,
                  });
                }
              }
            }

            // 슬로우 효과 적용 (frostzone, trap)
            if (skillDmg.slowPercent && skillDmg.slowDuration) {
              const slowRadius = radius || 50; // trap은 기본 50px
              for (const enemy of gameEnemies) {
                const dx = enemy.x - x;
                const dy = enemy.y - y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist <= slowRadius) {
                  // 슬로우 디버프 추가 (적의 slowDebuffs 배열에)
                  const newDebuff = {
                    id: `heroSlow-${Date.now()}-${Math.random()}`,
                    slowPercent: skillDmg.slowPercent,
                    expiresAt: performance.now() + skillDmg.slowDuration,
                    sourceId: skillDmg.id,
                  };

                  useGameStore.setState((state) => ({
                    enemies: state.enemies.map((e) =>
                      e.id === enemy.id
                        ? { ...e, slowDebuffs: [...e.slowDebuffs, newDebuff] }
                        : e
                    ),
                  }));

                  // 슬로우 이펙트
                  addHitEffect({
                    x: enemy.x,
                    y: enemy.y,
                    type: "slow",
                    duration: 300,
                  });
                }
              }
            }

            // 처리 완료 표시
            usePlayerHeroStore.setState((state) => ({
              pendingSkillDamages: state.pendingSkillDamages.map((d) =>
                d.id === skillDmg.id ? { ...d, processed: true } : d
              ),
            }));
          }

          // 처리 완료된 스킬 데미지 정리
          usePlayerHeroStore.getState().clearProcessedSkillDamages();

          // 근처 상점 탐지
          if (heroState.heroClass && heroState.isAlive) {
            let foundShop: Shop | null = null;
            for (const shop of storeShops) {
              const dx = heroState.x - shop.x;
              const dy = heroState.y - shop.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist <= shop.radius) {
                foundShop = shop;
                break;
              }
            }
            storeSetNearbyShop(foundShop);
          }
        }

        drawBackground(ctx);
        drawPath(ctx);
        drawDecosBehind(ctx);
        drawShops(ctx);  // 상점 렌더링
        drawTowerSlots(ctx, currentTime);
        drawCore(ctx, deltaTime);
        drawPlayerHero(ctx); // 플레이어 영웅 렌더링
        drawSkillEffects(ctx); // 스킬 이펙트 렌더링
        drawEnemies(ctx);
        drawProjectiles(ctx);
        drawHeroProjectiles(ctx); // 영웅 발사체 렌더링
        drawHitEffects(ctx);
        drawDecosForeground(ctx);
        drawUI(ctx);
        drawPauseOverlay(ctx);  // 일시정지 오버레이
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
      drawHeroProjectiles,
      drawPlayerHero,
      drawSkillEffects,
      drawHitEffects,
      drawUI,
      drawIdleScreen,
      drawShops,
      drawPauseOverlay,
      updateGame,
      updatePrepTimer,
      updateRenderCaches,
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
