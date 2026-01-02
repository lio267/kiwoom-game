/**
 * Sprite Animation System
 *
 * A complete animation system for 32x32 pixel art sprites.
 * Designed for top-down RPG-style games with support for:
 * - Frame-based sprite sheet animations
 * - Direction-based sprite variants (4 or 8 directions)
 * - Animation state machine (idle, walk, attack, skill, etc.)
 * - Game loop integration
 * - React hooks for component integration
 *
 * Usage:
 *
 * 1. Initialize in your game setup:
 *    ```ts
 *    import { gameAnimationManager } from '@/lib/spriteAnimation';
 *    await gameAnimationManager.initialize();
 *    ```
 *
 * 2. Create hero animation in your game:
 *    ```ts
 *    const heroAnim = gameAnimationManager.createHeroAnimation('player', 'warrior');
 *    ```
 *
 * 3. Update each frame:
 *    ```ts
 *    gameAnimationManager.update(deltaTime);
 *    ```
 *
 * 4. Draw in render loop:
 *    ```ts
 *    gameAnimationManager.drawHero(ctx, 'player', hero.x, hero.y, 48);
 *    ```
 *
 * 5. Trigger animations based on game events:
 *    ```ts
 *    heroAnim.updateMovement(vx, vy);
 *    heroAnim.triggerAttack(() => applyDamage());
 *    heroAnim.triggerSkill(() => castSpell());
 *    ```
 */

// Types
export type {
  Direction,
  SpriteDirection,
  AnimationState,
  AnimatedEntityType,
  AnimationDefinition,
  SpriteSheetConfig,
  AnimationInstance,
  SpriteFrame,
  RenderableSprite,
  AnimationEvent,
  AnimationEventCallback,
  HeroAnimationConfig,
} from './types';

export {
  velocityToDirection,
  simplifyDirection,
  shouldFlipHorizontal,
} from './types';

// Animation Store
export {
  useAnimationStore,
  useAnimationInstance,
  useSpriteSheet,
} from './animationStore';

// Hero Sprite Configurations
export {
  WARRIOR_SPRITE_CONFIG,
  ARCHER_SPRITE_CONFIG,
  MAGE_SPRITE_CONFIG,
  HERO_ANIMATION_CONFIGS,
  ENEMY_SPRITE_CONFIGS,
  getHeroSpriteConfig,
  getAllHeroSpriteConfigs,
  createSimpleSpriteConfig,
} from './heroSprites';

// Animation Controller
export {
  HeroAnimationController,
  preloadHeroSprites,
  drawSpriteFrame,
  canInterruptAnimation,
  drawFallbackSprite,
} from './animationController';

// React Hooks & Game Loop Integration
export {
  useHeroAnimation,
  useAnimationUpdate,
  initializeHeroAnimations,
  GameLoopAnimationManager,
  gameAnimationManager,
} from './useHeroAnimation';

// Convenience re-exports
export { drawSpriteFrameDirect, drawSpriteSheetFrame } from '../rendering/spriteManager';
