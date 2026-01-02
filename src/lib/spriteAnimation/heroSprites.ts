/**
 * Hero Sprite Definitions
 * Configuration for Warrior, Archer, and Mage sprite sheets
 *
 * Sprite Sheet Layout (per character):
 * Row 0: Idle (4 frames) - 128px wide
 * Row 1: Walk (6 frames) - 192px wide
 * Row 2: Basic Attack (6 frames) - 192px wide
 * Row 3: Skill (8 frames) - 256px wide
 *
 * For directional sprites, each animation has 4 direction variants:
 * +0 rows: Down
 * +4 rows: Left (or Right flipped)
 * +8 rows: Right
 * +12 rows: Up
 *
 * Total: 16 rows x 8 columns = 128 frames per character
 * Sheet size: 256 x 512 pixels
 */

import type {
  SpriteSheetConfig,
  AnimationDefinition,
  HeroAnimationConfig,
  AnimationState,
} from './types';

// Frame timings (ms per frame)
const IDLE_FRAME_MS = 200;     // Slow breathing animation
const WALK_FRAME_MS = 100;     // Smooth walking
const ATTACK_FRAME_MS = 80;    // Fast attack swing
const SKILL_FRAME_MS = 60;     // Very fast skill animation

/**
 * Base animations shared by all heroes
 * (without direction rows - those are added per-config)
 *
 * Generated layout:
 * - Rows 0-3: Idle (base row 0)
 * - Rows 4-7: Walk (base row 4)
 * - Rows 8-11: Attack (base row 8)
 * - Rows 12-15: Skill (base row 12)
 */
const createBaseAnimations = (): Record<AnimationState, AnimationDefinition> => ({
  idle: {
    name: 'idle',
    frameCount: 4,
    frameDuration: IDLE_FRAME_MS,
    loop: true,
    row: 0,  // Rows 0-3
  },
  walk: {
    name: 'walk',
    frameCount: 6,
    frameDuration: WALK_FRAME_MS,
    loop: true,
    row: 4,  // Rows 4-7
  },
  attack: {
    name: 'attack',
    frameCount: 6,
    frameDuration: ATTACK_FRAME_MS,
    loop: false,
    row: 8,  // Rows 8-11
  },
  skill: {
    name: 'skill',
    frameCount: 8,
    frameDuration: SKILL_FRAME_MS,
    loop: false,
    row: 12, // Rows 12-15
  },
  hit: {
    name: 'hit',
    frameCount: 2,
    frameDuration: 100,
    loop: false,
    row: 12, // Reuse skill row
  },
  death: {
    name: 'death',
    frameCount: 4,
    frameDuration: 150,
    loop: false,
    row: 12, // Reuse skill row
  },
});

/**
 * Direction row offsets for 4-directional sprite sheets
 * Each direction adds this many rows to the base animation row
 *
 * Generated layout (per animation block of 4 rows):
 * +0: down, +1: left, +2: right, +3: up
 */
const DIRECTION_ROW_OFFSETS = {
  down: 0,
  left: 1,
  right: 2,
  up: 3,
};

/**
 * Warrior Sprite Sheet Configuration
 * Male sword fighter with aggressive stance
 */
export const WARRIOR_SPRITE_CONFIG: SpriteSheetConfig = {
  id: 'hero_warrior',
  imagePath: '/sprites/heroes/warrior.png',
  frameWidth: 32,
  frameHeight: 32,
  columns: 8, // Max frames in a row
  animations: createBaseAnimations(),
  directions: DIRECTION_ROW_OFFSETS,
};

/**
 * Archer Sprite Sheet Configuration
 * Female ranged attacker with bow
 */
export const ARCHER_SPRITE_CONFIG: SpriteSheetConfig = {
  id: 'hero_archer',
  imagePath: '/sprites/heroes/archer.png',
  frameWidth: 32,
  frameHeight: 32,
  columns: 8,
  animations: createBaseAnimations(),
  directions: DIRECTION_ROW_OFFSETS,
};

/**
 * Mage Sprite Sheet Configuration
 * Female spellcaster with staff
 */
export const MAGE_SPRITE_CONFIG: SpriteSheetConfig = {
  id: 'hero_mage',
  imagePath: '/sprites/heroes/mage.png',
  frameWidth: 32,
  frameHeight: 32,
  columns: 8,
  animations: createBaseAnimations(),
  directions: DIRECTION_ROW_OFFSETS,
};

/**
 * Hero Animation Configurations
 * Maps hero classes to their sprite configs and timing
 */
export const HERO_ANIMATION_CONFIGS: Record<string, HeroAnimationConfig> = {
  warrior: {
    heroClass: 'warrior',
    spriteSheetId: 'hero_warrior',
    attackFrameHit: 3,  // Frame 3 of 6 is the impact
    skillFrameHit: 4,   // Frame 4 of 8 is the impact
    movementThreshold: 10, // px/s to trigger walk
  },
  archer: {
    heroClass: 'archer',
    spriteSheetId: 'hero_archer',
    attackFrameHit: 4,  // Frame 4 is arrow release
    skillFrameHit: 5,   // Frame 5 is skill projectile release
    movementThreshold: 10,
  },
  mage: {
    heroClass: 'mage',
    spriteSheetId: 'hero_mage',
    attackFrameHit: 4,  // Frame 4 is spell cast
    skillFrameHit: 5,   // Frame 5 is skill cast
    movementThreshold: 10,
  },
};

/**
 * Get sprite sheet config by hero class
 */
export function getHeroSpriteConfig(heroClass: string): SpriteSheetConfig | null {
  switch (heroClass.toLowerCase()) {
    case 'warrior':
      return WARRIOR_SPRITE_CONFIG;
    case 'archer':
      return ARCHER_SPRITE_CONFIG;
    case 'mage':
      return MAGE_SPRITE_CONFIG;
    default:
      return null;
  }
}

/**
 * Get all hero sprite configs for preloading
 */
export function getAllHeroSpriteConfigs(): SpriteSheetConfig[] {
  return [
    WARRIOR_SPRITE_CONFIG,
    ARCHER_SPRITE_CONFIG,
    MAGE_SPRITE_CONFIG,
  ];
}

/**
 * Simple Single-Direction Sprite Configs
 * For when you only have a single direction sprite sheet
 * Layout: 4 rows (idle, walk, attack, skill), no directional variants
 */
export function createSimpleSpriteConfig(
  id: string,
  imagePath: string
): SpriteSheetConfig {
  return {
    id,
    imagePath,
    frameWidth: 32,
    frameHeight: 32,
    columns: 8,
    animations: {
      idle: {
        name: 'idle',
        frameCount: 4,
        frameDuration: IDLE_FRAME_MS,
        loop: true,
        row: 0,
      },
      walk: {
        name: 'walk',
        frameCount: 6,
        frameDuration: WALK_FRAME_MS,
        loop: true,
        row: 1,
      },
      attack: {
        name: 'attack',
        frameCount: 6,
        frameDuration: ATTACK_FRAME_MS,
        loop: false,
        row: 2,
      },
      skill: {
        name: 'skill',
        frameCount: 8,
        frameDuration: SKILL_FRAME_MS,
        loop: false,
        row: 3,
      },
      hit: {
        name: 'hit',
        frameCount: 2,
        frameDuration: 100,
        loop: false,
        row: 0,
      },
      death: {
        name: 'death',
        frameCount: 4,
        frameDuration: 150,
        loop: false,
        row: 0,
      },
    },
    // No direction offsets - single direction
  };
}

/**
 * Enemy Sprite Configs
 * Can be extended for different enemy types
 */
export const ENEMY_SPRITE_CONFIGS = {
  volatility: createSimpleSpriteConfig('enemy_volatility', '/sprites/enemies/volatility.png'),
  badNews: createSimpleSpriteConfig('enemy_bad_news', '/sprites/enemies/bad_news.png'),
  opportunity: createSimpleSpriteConfig('enemy_opportunity', '/sprites/enemies/opportunity.png'),
  overheat: createSimpleSpriteConfig('enemy_overheat', '/sprites/enemies/overheat.png'),
};
