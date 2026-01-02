/**
 * Animation Controller
 * Handles animation state transitions based on game logic
 * Bridges between game state and animation store
 */

import { useAnimationStore } from './animationStore';
import { HERO_ANIMATION_CONFIGS, getHeroSpriteConfig, getAllHeroSpriteConfigs } from './heroSprites';
import type {
  AnimationState,
  SpriteDirection,
  AnimationEvent,
  RenderableSprite,
  SpriteFrame,
} from './types';
import { velocityToDirection, shouldFlipHorizontal } from './types';

/**
 * Hero Animation Controller
 * Manages a single hero's animation based on game state
 */
export class HeroAnimationController {
  private entityId: string;
  private heroClass: 'warrior' | 'archer' | 'mage';
  private lastVx: number = 0;
  private lastVy: number = 0;
  private isAttacking: boolean = false;
  private isUsingSkill: boolean = false;
  private attackCallback?: () => void;
  private skillCallback?: () => void;

  constructor(entityId: string, heroClass: 'warrior' | 'archer' | 'mage') {
    this.entityId = entityId;
    this.heroClass = heroClass;
  }

  /**
   * Initialize the animation instance
   */
  async initialize(): Promise<void> {
    const store = useAnimationStore.getState();
    const config = getHeroSpriteConfig(this.heroClass);

    if (!config) {
      console.error(`No sprite config for hero class: ${this.heroClass}`);
      return;
    }

    // Register sprite sheet if not already registered
    if (!store.spriteSheets.has(config.id)) {
      try {
        await store.registerSpriteSheet(config);
      } catch (error) {
        console.warn(`Failed to load sprite sheet for ${this.heroClass}:`, error);
        return;
      }
    }

    // Create animation instance
    store.createInstance(this.entityId, this.heroClass, config.id, 'idle', 'down');

    // Set up event listener for attack/skill frame hits
    const animConfig = HERO_ANIMATION_CONFIGS[this.heroClass];
    store.addEventListener((event: AnimationEvent) => {
      if (event.entityId !== this.entityId) return;

      if (event.type === 'frame') {
        if (event.state === 'attack' && event.frame === animConfig.attackFrameHit) {
          this.attackCallback?.();
        } else if (event.state === 'skill' && event.frame === animConfig.skillFrameHit) {
          this.skillCallback?.();
        }
      } else if (event.type === 'complete') {
        if (event.state === 'attack') {
          this.isAttacking = false;
        } else if (event.state === 'skill') {
          this.isUsingSkill = false;
        }
      }
    });
  }

  /**
   * Update animation based on hero movement
   */
  updateMovement(vx: number, vy: number): void {
    const store = useAnimationStore.getState();
    const config = HERO_ANIMATION_CONFIGS[this.heroClass];

    this.lastVx = vx;
    this.lastVy = vy;

    // Don't interrupt attack/skill animations
    if (this.isAttacking || this.isUsingSkill) return;

    const speed = Math.sqrt(vx * vx + vy * vy);

    // Update direction if moving
    if (speed > config.movementThreshold) {
      const direction = velocityToDirection(vx, vy);
      store.setDirection(this.entityId, direction);
      store.setAnimationState(this.entityId, 'walk');
    } else {
      store.setAnimationState(this.entityId, 'idle');
    }
  }

  /**
   * Trigger attack animation
   * @param onHitFrame Callback when the damage frame is reached
   */
  triggerAttack(onHitFrame?: () => void): void {
    if (this.isAttacking || this.isUsingSkill) return;

    const store = useAnimationStore.getState();
    this.isAttacking = true;
    this.attackCallback = onHitFrame;

    store.setAnimationState(this.entityId, 'attack', true, () => {
      this.isAttacking = false;
      this.attackCallback = undefined;
    });
  }

  /**
   * Trigger skill animation
   * @param onHitFrame Callback when the damage frame is reached
   */
  triggerSkill(onHitFrame?: () => void): void {
    if (this.isUsingSkill) return;

    const store = useAnimationStore.getState();
    this.isUsingSkill = true;
    this.skillCallback = onHitFrame;

    // Skill can interrupt attack
    this.isAttacking = false;

    store.setAnimationState(this.entityId, 'skill', true, () => {
      this.isUsingSkill = false;
      this.skillCallback = undefined;
    });
  }

  /**
   * Set facing direction (for targeting)
   */
  setFacingDirection(targetX: number, targetY: number, heroX: number, heroY: number): void {
    const dx = targetX - heroX;
    const dy = targetY - heroY;
    const direction = velocityToDirection(dx, dy);
    useAnimationStore.getState().setDirection(this.entityId, direction);
  }

  /**
   * Get current renderable sprite data
   */
  getRenderData(): RenderableSprite | null {
    const store = useAnimationStore.getState();
    const image = store.getImage(this.entityId);
    const frame = store.getCurrentFrame(this.entityId);
    const instance = store.getInstance(this.entityId);

    if (!image || !frame || !instance) return null;

    return {
      image,
      frame,
      flipX: shouldFlipHorizontal(instance.currentDirection),
      scale: 1,
      opacity: 1,
    };
  }

  /**
   * Cleanup when hero is removed
   */
  destroy(): void {
    useAnimationStore.getState().removeInstance(this.entityId);
  }
}

/**
 * Preload all hero sprite sheets
 */
export async function preloadHeroSprites(): Promise<void> {
  const store = useAnimationStore.getState();
  const configs = getAllHeroSpriteConfigs();

  const promises = configs.map(async (config) => {
    try {
      await store.registerSpriteSheet(config);
    } catch (error) {
      console.warn(`Failed to preload sprite: ${config.id}`, error);
    }
  });

  await Promise.all(promises);
}

/**
 * Draw a sprite frame to canvas
 */
export function drawSpriteFrame(
  ctx: CanvasRenderingContext2D,
  sprite: RenderableSprite,
  x: number,
  y: number,
  width: number = 32,
  height: number = 32
): void {
  ctx.save();

  // Apply transformations
  ctx.translate(x + width / 2, y + height / 2);

  if (sprite.rotation) {
    ctx.rotate(sprite.rotation);
  }

  if (sprite.flipX) {
    ctx.scale(-1, 1);
  }

  if (sprite.flipY) {
    ctx.scale(1, -1);
  }

  if (sprite.opacity !== undefined && sprite.opacity < 1) {
    ctx.globalAlpha = sprite.opacity;
  }

  const scale = sprite.scale ?? 1;
  const drawWidth = width * scale;
  const drawHeight = height * scale;

  // Draw the sprite frame
  ctx.drawImage(
    sprite.image,
    sprite.frame.x,
    sprite.frame.y,
    sprite.frame.width,
    sprite.frame.height,
    -drawWidth / 2,
    -drawHeight / 2,
    drawWidth,
    drawHeight
  );

  ctx.restore();
}

/**
 * Animation state priority (higher = harder to interrupt)
 */
const STATE_PRIORITY: Record<AnimationState, number> = {
  idle: 0,
  walk: 1,
  attack: 3,
  skill: 4,
  hit: 2,
  death: 5,
};

/**
 * Check if a new state can interrupt the current state
 */
export function canInterruptAnimation(
  current: AnimationState,
  next: AnimationState
): boolean {
  return STATE_PRIORITY[next] >= STATE_PRIORITY[current];
}

/**
 * Create a simple fallback sprite renderer for missing sprites
 */
export function drawFallbackSprite(
  ctx: CanvasRenderingContext2D,
  entityType: 'warrior' | 'archer' | 'mage',
  x: number,
  y: number,
  direction: SpriteDirection,
  state: AnimationState,
  frame: number,
  size: number = 32
): void {
  const colors: Record<string, string> = {
    warrior: '#E74C3C',
    archer: '#27AE60',
    mage: '#3498DB',
  };

  const icons: Record<string, string> = {
    warrior: '⚔️',
    archer: '🏹',
    mage: '🔮',
  };

  ctx.save();
  ctx.translate(x + size / 2, y + size / 2);

  // Direction indicator
  const dirAngles: Record<SpriteDirection, number> = {
    up: -Math.PI / 2,
    down: Math.PI / 2,
    left: Math.PI,
    right: 0,
  };
  ctx.rotate(dirAngles[direction]);

  // Base circle
  ctx.fillStyle = colors[entityType];
  ctx.beginPath();
  ctx.arc(0, 0, size / 3, 0, Math.PI * 2);
  ctx.fill();

  // Animation state indicator
  if (state === 'attack') {
    // Attack arc
    ctx.strokeStyle = '#FFF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const arcOffset = (frame / 6) * Math.PI;
    ctx.arc(0, 0, size / 2, -arcOffset, arcOffset);
    ctx.stroke();
  } else if (state === 'skill') {
    // Skill burst
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 3;
    const burstSize = size / 2 + (frame / 8) * size / 4;
    ctx.beginPath();
    ctx.arc(0, 0, burstSize, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Direction indicator triangle
  ctx.fillStyle = '#FFF';
  ctx.beginPath();
  ctx.moveTo(size / 3, 0);
  ctx.lineTo(size / 6, -size / 8);
  ctx.lineTo(size / 6, size / 8);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // Draw icon (stationary)
  ctx.font = `${size / 2}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(icons[entityType], x + size / 2, y + size / 2);
}
