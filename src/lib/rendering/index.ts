/**
 * Rendering Module - 90년대 픽셀 RPG 감성 렌더링 시스템
 *
 * 32x32 타일 기반 배경, 경로, 데코 오브젝트
 * 오프스크린 캔버스 캐싱으로 성능 최적화
 */

// Sprite Manager
export {
  loadSprite,
  preloadSprites,
  getSprite,
  drawSprite,
  hasSprite,
  isSpriteLoaded,
  isAllLoaded,
  getLoadProgress,
  clearSpriteCache,
  getSpriteCacheDebug,
  DEFAULT_SPRITE_MANIFEST,
  type SpriteManifest,
  type DrawSpriteOptions,
} from "./spriteManager";

// Tile Renderer
export {
  updateBackgroundCache,
  drawBackgroundFromCache,
  drawPathFromCache,
  invalidateTileCache,
  isCacheValid,
  TILE_SIZE,
} from "./tileRenderer";

// Deco Generator
export {
  generateDecos,
  updateDecoCache,
  drawDecoBehind,
  drawDecoForeground,
  drawDecos,
  invalidateDecoCache,
  type DecoObject,
  type DecoType,
} from "./decoGenerator";

// Pixel Fallback
export {
  drawGrassTileFallback,
  drawDirtTileFallback,
  drawTreeFallback,
  drawRockFallback,
  drawBushFallback,
  drawFlowerFallback,
  drawTowerArcherFallback,
  drawArrowFallback,
  drawBaseCoreBlockFallback,
  drawEliteKnightFallback,
  // Tower Type Fallbacks
  drawTowerStabilityFallback,
  drawTowerGrowthFallback,
  drawTowerAggressiveFallback,
  // Projectile Type Fallbacks
  drawProjectileStabilityFallback,
  drawProjectileGrowthFallback,
  drawProjectileAggressiveFallback,
  TILE_SIZE_CONST,
} from "./pixelFallback";
