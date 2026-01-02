/**
 * Sprite Manager - 32x32 타일/스프라이트 로딩 및 캐싱
 *
 * 90년대 픽셀 RPG 감성을 위한 스프라이트 관리 시스템
 * - 이미지 사전 로딩 및 캐싱
 * - 로딩 실패 시 null 반환 (fallback 렌더링용)
 * - 회전, 스케일, 앵커 포인트 지원
 */

export interface SpriteManifest {
  id: string;
  path: string;
}

export interface DrawSpriteOptions {
  angle?: number;        // 회전 (라디안)
  scale?: number;        // 스케일 (1.0 = 원본)
  anchorX?: number;      // 앵커 X (0-1, 0.5 = 중앙)
  anchorY?: number;      // 앵커 Y (0-1, 0.5 = 중앙)
  opacity?: number;      // 불투명도 (0-1)
  flipX?: boolean;       // 좌우 반전
}

// 스프라이트 캐시
const spriteCache = new Map<string, HTMLImageElement | null>();
const loadingPromises = new Map<string, Promise<HTMLImageElement | null>>();

// 로드 상태 추적
let loadedCount = 0;
let totalCount = 0;

/**
 * 단일 스프라이트 로딩
 */
export async function loadSprite(id: string, path: string): Promise<HTMLImageElement | null> {
  // 이미 캐시된 경우
  if (spriteCache.has(id)) {
    return spriteCache.get(id) ?? null;
  }

  // 이미 로딩 중인 경우
  if (loadingPromises.has(id)) {
    return loadingPromises.get(id)!;
  }

  // 새로 로딩
  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();

    img.onload = () => {
      spriteCache.set(id, img);
      loadedCount++;
      resolve(img);
    };

    img.onerror = () => {
      // 로딩 실패 - null 캐싱하여 재시도 방지
      spriteCache.set(id, null);
      loadedCount++;
      resolve(null);
    };

    img.src = path;
  });

  loadingPromises.set(id, promise);
  totalCount++;

  return promise;
}

/**
 * 여러 스프라이트 사전 로딩
 */
export async function preloadSprites(manifest: SpriteManifest[]): Promise<void> {
  const promises = manifest.map(({ id, path }) => loadSprite(id, path));
  await Promise.all(promises);
}

/**
 * 스프라이트 가져오기 (동기)
 */
export function getSprite(id: string): HTMLImageElement | null {
  return spriteCache.get(id) ?? null;
}

/**
 * 스프라이트가 로드되었는지 확인
 */
export function isSpriteLoaded(id: string): boolean {
  return spriteCache.has(id);
}

/**
 * 스프라이트가 존재하는지 확인 (로드 성공)
 */
export function hasSprite(id: string): boolean {
  return spriteCache.get(id) !== null && spriteCache.has(id);
}

/**
 * 로딩 진행률 (0-1)
 */
export function getLoadProgress(): number {
  if (totalCount === 0) return 1;
  return loadedCount / totalCount;
}

/**
 * 모든 스프라이트 로딩 완료 여부
 */
export function isAllLoaded(): boolean {
  return loadedCount >= totalCount;
}

/**
 * 스프라이트 그리기 (옵션 지원)
 * @returns 그리기 성공 여부 (false면 fallback 필요)
 */
export function drawSprite(
  ctx: CanvasRenderingContext2D,
  id: string,
  x: number,
  y: number,
  options: DrawSpriteOptions = {}
): boolean {
  const sprite = getSprite(id);
  if (!sprite) return false;

  const {
    angle = 0,
    scale = 1,
    anchorX = 0.5,
    anchorY = 0.5,
    opacity = 1,
    flipX = false,
  } = options;

  const width = sprite.width * scale;
  const height = sprite.height * scale;
  const offsetX = width * anchorX;
  const offsetY = height * anchorY;

  ctx.save();

  if (opacity !== 1) {
    ctx.globalAlpha = opacity;
  }

  ctx.translate(x, y);

  if (angle !== 0) {
    ctx.rotate(angle);
  }

  if (flipX) {
    ctx.scale(-1, 1);
  }

  ctx.drawImage(sprite, -offsetX, -offsetY, width, height);

  ctx.restore();

  return true;
}

/**
 * 기본 스프라이트 매니페스트 (게임에서 사용)
 */
export const DEFAULT_SPRITE_MANIFEST: SpriteManifest[] = [
  // 타일 - 잔디 (3종 변주)
  { id: "grass_0", path: "/sprites/tiles/grass_0.png" },
  { id: "grass_1", path: "/sprites/tiles/grass_1.png" },
  { id: "grass_2", path: "/sprites/tiles/grass_2.png" },

  // 타일 - 흙길
  { id: "dirt_0", path: "/sprites/tiles/dirt_0.png" },

  // 데코 - 나무 (2종)
  { id: "tree_0", path: "/sprites/deco/tree_0.png" },
  { id: "tree_1", path: "/sprites/deco/tree_1.png" },

  // 데코 - 바위
  { id: "rock_0", path: "/sprites/deco/rock_0.png" },

  // 데코 - 덤불
  { id: "bush_0", path: "/sprites/deco/bush_0.png" },

  // 데코 - 꽃
  { id: "flower_0", path: "/sprites/deco/flower_0.png" },

  // 타워 - 아처
  { id: "tower_archer", path: "/sprites/towers/tower_archer_0.png" },

  // 발사체 - 화살
  { id: "arrow", path: "/sprites/projectiles/arrow_0.png" },

  // 기지/코어
  { id: "base_core", path: "/sprites/base/base_core_0.png" },

  // 엘리트 기사 스프라이트 (32x32)
  // Idle
  { id: "knight_idle_down", path: "/sprites/units/elite_knight/idle_down_0.png" },
  { id: "knight_idle_up", path: "/sprites/units/elite_knight/idle_up_0.png" },
  // Walk (2프레임)
  { id: "knight_walk_down_0", path: "/sprites/units/elite_knight/walk_down_0.png" },
  { id: "knight_walk_down_1", path: "/sprites/units/elite_knight/walk_down_1.png" },
  { id: "knight_walk_up_0", path: "/sprites/units/elite_knight/walk_up_0.png" },
  { id: "knight_walk_up_1", path: "/sprites/units/elite_knight/walk_up_1.png" },
  // Attack (2프레임)
  { id: "knight_attack_down_0", path: "/sprites/units/elite_knight/attack_down_0.png" },
  { id: "knight_attack_down_1", path: "/sprites/units/elite_knight/attack_down_1.png" },
  { id: "knight_attack_up_0", path: "/sprites/units/elite_knight/attack_up_0.png" },
  { id: "knight_attack_up_1", path: "/sprites/units/elite_knight/attack_up_1.png" },
];

/**
 * 캐시 클리어 (개발용)
 */
export function clearSpriteCache(): void {
  spriteCache.clear();
  loadingPromises.clear();
  loadedCount = 0;
  totalCount = 0;
}

/**
 * 디버깅: 캐시 상태 반환
 */
export function getSpriteCacheDebug(): {
  cacheSize: number;
  loadedCount: number;
  totalCount: number;
  entries: { id: string; loaded: boolean }[];
} {
  const entries: { id: string; loaded: boolean }[] = [];
  spriteCache.forEach((value, key) => {
    entries.push({ id: key, loaded: value !== null });
  });
  return {
    cacheSize: spriteCache.size,
    loadedCount,
    totalCount,
    entries,
  };
}

// ============================================================
// Sprite Sheet Support (for animation system)
// ============================================================

export interface SpriteSheetFrame {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DrawSpriteSheetOptions extends DrawSpriteOptions {
  frame: SpriteSheetFrame;
  destWidth?: number;
  destHeight?: number;
}

/**
 * 스프라이트 시트에서 특정 프레임 그리기
 * @returns 그리기 성공 여부
 */
export function drawSpriteSheetFrame(
  ctx: CanvasRenderingContext2D,
  id: string,
  x: number,
  y: number,
  options: DrawSpriteSheetOptions
): boolean {
  const sprite = getSprite(id);
  if (!sprite) return false;

  const {
    frame,
    angle = 0,
    scale = 1,
    anchorX = 0.5,
    anchorY = 0.5,
    opacity = 1,
    flipX = false,
    destWidth,
    destHeight,
  } = options;

  const width = (destWidth ?? frame.width) * scale;
  const height = (destHeight ?? frame.height) * scale;
  const offsetX = width * anchorX;
  const offsetY = height * anchorY;

  ctx.save();

  if (opacity !== 1) {
    ctx.globalAlpha = opacity;
  }

  ctx.translate(x, y);

  if (angle !== 0) {
    ctx.rotate(angle);
  }

  if (flipX) {
    ctx.scale(-1, 1);
  }

  ctx.drawImage(
    sprite,
    frame.x,
    frame.y,
    frame.width,
    frame.height,
    -offsetX,
    -offsetY,
    width,
    height
  );

  ctx.restore();

  return true;
}

/**
 * 스프라이트 시트에서 이미지 직접 그리기 (이미지 객체 전달)
 */
export function drawSpriteFrameDirect(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  frame: SpriteSheetFrame,
  options: DrawSpriteOptions & { destWidth?: number; destHeight?: number } = {}
): void {
  const {
    angle = 0,
    scale = 1,
    anchorX = 0.5,
    anchorY = 0.5,
    opacity = 1,
    flipX = false,
    destWidth,
    destHeight,
  } = options;

  const width = (destWidth ?? frame.width) * scale;
  const height = (destHeight ?? frame.height) * scale;
  const offsetX = width * anchorX;
  const offsetY = height * anchorY;

  ctx.save();

  if (opacity !== 1) {
    ctx.globalAlpha = opacity;
  }

  ctx.translate(x, y);

  if (angle !== 0) {
    ctx.rotate(angle);
  }

  if (flipX) {
    ctx.scale(-1, 1);
  }

  ctx.drawImage(
    image,
    frame.x,
    frame.y,
    frame.width,
    frame.height,
    -offsetX,
    -offsetY,
    width,
    height
  );

  ctx.restore();
}

/**
 * Hero sprite sheet manifest
 */
export const HERO_SPRITE_MANIFEST: SpriteManifest[] = [
  { id: "hero_warrior", path: "/sprites/heroes/warrior.png" },
  { id: "hero_archer", path: "/sprites/heroes/archer.png" },
  { id: "hero_mage", path: "/sprites/heroes/mage.png" },
];

/**
 * Enemy sprite sheet manifest
 */
export const ENEMY_SPRITE_MANIFEST: SpriteManifest[] = [
  { id: "enemy_volatility", path: "/sprites/enemies/volatility.png" },
  { id: "enemy_bad_news", path: "/sprites/enemies/bad_news.png" },
  { id: "enemy_opportunity", path: "/sprites/enemies/opportunity.png" },
  { id: "enemy_overheat", path: "/sprites/enemies/overheat.png" },
];
