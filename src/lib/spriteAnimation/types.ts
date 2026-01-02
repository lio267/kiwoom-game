/**
 * Sprite Animation System Types
 * For 32x32 pixel art top-down RPG-style sprites
 */

// Direction for top-down view (8-directional support)
export type Direction = 'up' | 'down' | 'left' | 'right' | 'up-left' | 'up-right' | 'down-left' | 'down-right';

// Simplified 4-direction for sprite sheets
export type SpriteDirection = 'up' | 'down' | 'left' | 'right';

// Animation states matching the sprite sheet rows
export type AnimationState = 'idle' | 'walk' | 'attack' | 'skill' | 'hit' | 'death';

// Entity types that can be animated
export type AnimatedEntityType = 'warrior' | 'archer' | 'mage' | 'enemy' | 'tower';

/**
 * Single animation definition
 */
export interface AnimationDefinition {
  name: AnimationState;
  frameCount: number;
  frameDuration: number; // ms per frame
  loop: boolean;
  row: number; // row index in sprite sheet (0-indexed)
}

/**
 * Sprite sheet configuration
 */
export interface SpriteSheetConfig {
  id: string;
  imagePath: string;
  frameWidth: number;  // typically 32
  frameHeight: number; // typically 32
  columns: number;     // frames per row
  animations: Record<AnimationState, AnimationDefinition>;
  directions?: Record<SpriteDirection, number>; // direction -> row offset
}

/**
 * Active animation instance state
 */
export interface AnimationInstance {
  entityId: string;
  entityType: AnimatedEntityType;
  spriteSheetId: string;
  currentState: AnimationState;
  currentFrame: number;
  currentDirection: SpriteDirection;
  elapsedTime: number; // ms since frame started
  isPlaying: boolean;
  onComplete?: () => void; // callback for non-looping animations
  queuedState?: AnimationState; // next state to play after current completes
}

/**
 * Frame data for rendering
 */
export interface SpriteFrame {
  x: number;      // x position in sprite sheet
  y: number;      // y position in sprite sheet
  width: number;  // frame width
  height: number; // frame height
}

/**
 * Rendered sprite info passed to canvas
 */
export interface RenderableSprite {
  image: HTMLImageElement;
  frame: SpriteFrame;
  flipX?: boolean;
  flipY?: boolean;
  scale?: number;
  opacity?: number;
  rotation?: number;
}

/**
 * Animation event for syncing effects
 */
export interface AnimationEvent {
  type: 'frame' | 'complete' | 'loop';
  entityId: string;
  state: AnimationState;
  frame: number;
  timestamp: number;
}

/**
 * Animation event callback
 */
export type AnimationEventCallback = (event: AnimationEvent) => void;

/**
 * Hero animation configuration
 * Maps hero class to sprite sheet and behavior
 */
export interface HeroAnimationConfig {
  heroClass: 'warrior' | 'archer' | 'mage';
  spriteSheetId: string;
  attackFrameHit: number; // frame index when damage should apply
  skillFrameHit: number;  // frame index when skill damage should apply
  movementThreshold: number; // min speed to trigger walk animation
}

/**
 * Direction utility: convert velocity to sprite direction
 */
export function velocityToDirection(vx: number, vy: number): SpriteDirection {
  const absX = Math.abs(vx);
  const absY = Math.abs(vy);

  // Determine primary direction (4-way)
  if (absX > absY) {
    return vx > 0 ? 'right' : 'left';
  } else if (absY > 0) {
    return vy > 0 ? 'down' : 'up';
  }
  return 'down'; // default facing
}

/**
 * Direction utility: convert 8-way to 4-way
 */
export function simplifyDirection(dir: Direction): SpriteDirection {
  if (dir === 'up' || dir === 'up-left' || dir === 'up-right') return 'up';
  if (dir === 'down' || dir === 'down-left' || dir === 'down-right') return 'down';
  if (dir === 'left') return 'left';
  return 'right';
}

/**
 * Check if direction requires horizontal flip
 * (for sprite sheets that only have right-facing sprites)
 */
export function shouldFlipHorizontal(dir: SpriteDirection): boolean {
  return dir === 'left';
}
