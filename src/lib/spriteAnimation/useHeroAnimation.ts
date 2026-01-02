/**
 * React Hook for Hero Animation Integration
 * Connects the animation system to the game loop and hero store
 */

import { useEffect, useRef, useCallback } from 'react';
import { useAnimationStore } from './animationStore';
import { HeroAnimationController, preloadHeroSprites, drawSpriteFrame, drawFallbackSprite } from './animationController';
import { getHeroSpriteConfig } from './heroSprites';
import { velocityToDirection } from './types';
import type { SpriteDirection, AnimationState, RenderableSprite } from './types';
import { drawSpriteFrameDirect } from '../rendering/spriteManager';

interface UseHeroAnimationOptions {
  heroClass: 'warrior' | 'archer' | 'mage';
  entityId?: string;
}

interface HeroAnimationAPI {
  // Update based on movement
  updateMovement: (vx: number, vy: number) => void;

  // Trigger animations
  triggerAttack: (onHitFrame?: () => void) => void;
  triggerSkill: (onHitFrame?: () => void) => void;

  // Set direction (for facing target)
  setFacingDirection: (targetX: number, targetY: number, heroX: number, heroY: number) => void;

  // Get current render data
  getRenderData: () => RenderableSprite | null;

  // Get current state for debugging
  getCurrentState: () => { state: AnimationState; direction: SpriteDirection; frame: number } | null;

  // Draw to canvas
  draw: (ctx: CanvasRenderingContext2D, x: number, y: number, size?: number) => void;

  // Check if ready
  isReady: boolean;
}

/**
 * Hook to manage a hero's animation
 */
export function useHeroAnimation(options: UseHeroAnimationOptions): HeroAnimationAPI {
  const { heroClass, entityId = `hero_${heroClass}` } = options;

  const controllerRef = useRef<HeroAnimationController | null>(null);
  const isReadyRef = useRef(false);

  // Initialize controller
  useEffect(() => {
    const controller = new HeroAnimationController(entityId, heroClass);
    controllerRef.current = controller;

    controller.initialize().then(() => {
      isReadyRef.current = true;
    });

    return () => {
      controller.destroy();
      controllerRef.current = null;
      isReadyRef.current = false;
    };
  }, [entityId, heroClass]);

  const updateMovement = useCallback((vx: number, vy: number) => {
    controllerRef.current?.updateMovement(vx, vy);
  }, []);

  const triggerAttack = useCallback((onHitFrame?: () => void) => {
    controllerRef.current?.triggerAttack(onHitFrame);
  }, []);

  const triggerSkill = useCallback((onHitFrame?: () => void) => {
    controllerRef.current?.triggerSkill(onHitFrame);
  }, []);

  const setFacingDirection = useCallback((
    targetX: number,
    targetY: number,
    heroX: number,
    heroY: number
  ) => {
    controllerRef.current?.setFacingDirection(targetX, targetY, heroX, heroY);
  }, []);

  const getRenderData = useCallback(() => {
    return controllerRef.current?.getRenderData() ?? null;
  }, []);

  const getCurrentState = useCallback(() => {
    const store = useAnimationStore.getState();
    const instance = store.getInstance(entityId);
    if (!instance) return null;

    return {
      state: instance.currentState,
      direction: instance.currentDirection,
      frame: instance.currentFrame,
    };
  }, [entityId]);

  const draw = useCallback((
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number = 32
  ) => {
    const renderData = controllerRef.current?.getRenderData();
    const state = getCurrentState();

    if (renderData && renderData.image) {
      drawSpriteFrameDirect(
        ctx,
        renderData.image,
        x,
        y,
        renderData.frame,
        {
          flipX: renderData.flipX,
          scale: size / renderData.frame.width,
          opacity: renderData.opacity,
        }
      );
    } else if (state) {
      // Draw fallback
      drawFallbackSprite(
        ctx,
        heroClass,
        x,
        y,
        state.direction,
        state.state,
        state.frame,
        size
      );
    }
  }, [heroClass, getCurrentState]);

  return {
    updateMovement,
    triggerAttack,
    triggerSkill,
    setFacingDirection,
    getRenderData,
    getCurrentState,
    draw,
    get isReady() {
      return isReadyRef.current;
    },
  };
}

/**
 * Hook to update animations each frame (call in game loop)
 */
export function useAnimationUpdate() {
  const update = useAnimationStore((state) => state.update);
  return update;
}

/**
 * Initialize and preload all hero sprites
 * Call this once when the game loads
 */
export async function initializeHeroAnimations(): Promise<void> {
  await preloadHeroSprites();
}

/**
 * Standalone animation renderer for use in canvas game loop
 * This doesn't use React hooks - for direct game loop integration
 */
export class GameLoopAnimationManager {
  private controllers: Map<string, HeroAnimationController> = new Map();
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    await preloadHeroSprites();
    this.initialized = true;
  }

  async createHeroAnimation(
    entityId: string,
    heroClass: 'warrior' | 'archer' | 'mage'
  ): Promise<HeroAnimationController> {
    if (this.controllers.has(entityId)) {
      return this.controllers.get(entityId)!;
    }

    const controller = new HeroAnimationController(entityId, heroClass);
    await controller.initialize();
    this.controllers.set(entityId, controller);
    return controller;
  }

  removeHeroAnimation(entityId: string): void {
    const controller = this.controllers.get(entityId);
    if (controller) {
      controller.destroy();
      this.controllers.delete(entityId);
    }
  }

  /**
   * Call this each frame with deltaTime in ms
   */
  update(deltaTime: number): void {
    useAnimationStore.getState().update(deltaTime);
  }

  /**
   * Draw a hero with current animation state
   */
  drawHero(
    ctx: CanvasRenderingContext2D,
    entityId: string,
    x: number,
    y: number,
    size: number = 32
  ): void {
    const controller = this.controllers.get(entityId);
    if (!controller) {
      // Debug: no controller
      return;
    }

    const renderData = controller.getRenderData();
    const store = useAnimationStore.getState();
    const instance = store.getInstance(entityId);

    if (renderData && renderData.image) {
      drawSpriteFrameDirect(
        ctx,
        renderData.image,
        x,
        y,
        renderData.frame,
        {
          flipX: renderData.flipX,
          scale: size / renderData.frame.width,
          opacity: renderData.opacity,
        }
      );
    } else if (instance) {
      // Fallback rendering
      const heroClass = instance.entityType as 'warrior' | 'archer' | 'mage';
      drawFallbackSprite(
        ctx,
        heroClass,
        x,
        y,
        instance.currentDirection,
        instance.currentState,
        instance.currentFrame,
        size
      );
    }
  }

  /**
   * Get a controller by entity ID
   */
  getController(entityId: string): HeroAnimationController | undefined {
    return this.controllers.get(entityId);
  }

  /**
   * Reset all animations
   */
  reset(): void {
    for (const controller of this.controllers.values()) {
      controller.destroy();
    }
    this.controllers.clear();
    useAnimationStore.getState().reset();
  }
}

// Singleton instance for game loop integration
export const gameAnimationManager = new GameLoopAnimationManager();
