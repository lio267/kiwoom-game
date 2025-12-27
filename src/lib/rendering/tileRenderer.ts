/**
 * Tile Renderer - 32x32 타일 기반 배경/경로 렌더링
 *
 * 오프스크린 캔버스 캐싱으로 성능 최적화
 * - 배경(잔디), 경로(흙길)를 한 번 렌더 후 재사용
 * - 맵/경로 변경 시에만 캐시 갱신
 */

import { drawSprite, hasSprite } from "./spriteManager";
import {
  drawGrassTileFallback,
  drawDirtTileFallback,
  TILE_SIZE_CONST,
} from "./pixelFallback";

const TILE_SIZE = TILE_SIZE_CONST;

export interface Waypoint {
  x: number;
  y: number;
}

// 캐시 관리
let backgroundCache: OffscreenCanvas | null = null;
let pathCache: OffscreenCanvas | null = null;
let cachedWidth = 0;
let cachedHeight = 0;
let cachedWaypointsHash = "";

/**
 * 시드 기반 해시 함수 (타일 variation용)
 */
function tileHash(x: number, y: number, seed: number = 12345): number {
  const h = (x * 374761393 + y * 668265263 + seed) | 0;
  return Math.abs(((h ^ (h >> 13)) * 1274126177) | 0) % 1000;
}

/**
 * 웨이포인트 해시 생성 (캐시 무효화 감지용)
 */
function waypointsToHash(waypoints: Waypoint[]): string {
  return waypoints.map((wp) => `${wp.x.toFixed(0)},${wp.y.toFixed(0)}`).join("|");
}

/**
 * 점과 선분 사이의 거리 계산
 */
function distanceToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSq = dx * dx + dy * dy;

  if (lengthSq === 0) {
    return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2);
  }

  let t = ((px - x1) * dx + (py - y1) * dy) / lengthSq;
  t = Math.max(0, Math.min(1, t));

  const closestX = x1 + t * dx;
  const closestY = y1 + t * dy;

  return Math.sqrt((px - closestX) ** 2 + (py - closestY) ** 2);
}

/**
 * 점이 경로 위에 있는지 확인
 */
function isPointOnPath(
  px: number,
  py: number,
  waypoints: Waypoint[],
  pathWidth: number
): boolean {
  for (let i = 0; i < waypoints.length - 1; i++) {
    const wp1 = waypoints[i];
    const wp2 = waypoints[i + 1];
    const dist = distanceToSegment(px, py, wp1.x, wp1.y, wp2.x, wp2.y);
    if (dist <= pathWidth / 2) {
      return true;
    }
  }
  return false;
}

/**
 * 배경 레이어 렌더링 (잔디 타일)
 */
function renderBackgroundLayer(
  ctx: OffscreenCanvasRenderingContext2D,
  width: number,
  height: number,
  waypoints: Waypoint[],
  pathWidth: number
): void {
  const cols = Math.ceil(width / TILE_SIZE);
  const rows = Math.ceil(height / TILE_SIZE);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * TILE_SIZE;
      const y = row * TILE_SIZE;
      const centerX = x + TILE_SIZE / 2;
      const centerY = y + TILE_SIZE / 2;

      // 경로 위의 타일은 건너뜀 (나중에 경로 레이어에서 그림)
      if (isPointOnPath(centerX, centerY, waypoints, pathWidth + TILE_SIZE)) {
        continue;
      }

      // 타일 variation (0, 1, 2)
      const variation = tileHash(col, row, 12345) % 3;
      const spriteId = `grass_${variation}`;

      // 스프라이트 시도, 실패 시 fallback
      const drawn = hasSprite(spriteId) &&
        drawSprite(ctx as unknown as CanvasRenderingContext2D, spriteId, x + TILE_SIZE / 2, y + TILE_SIZE / 2);

      if (!drawn) {
        drawGrassTileFallback(
          ctx as unknown as CanvasRenderingContext2D,
          x,
          y,
          variation
        );
      }
    }
  }
}

/**
 * 경로 레이어 렌더링 (흙길 타일)
 */
function renderPathLayer(
  ctx: OffscreenCanvasRenderingContext2D,
  width: number,
  height: number,
  waypoints: Waypoint[],
  pathWidth: number
): void {
  const cols = Math.ceil(width / TILE_SIZE);
  const rows = Math.ceil(height / TILE_SIZE);

  // 먼저 경로 아래 잔디 깔기
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * TILE_SIZE;
      const y = row * TILE_SIZE;
      const centerX = x + TILE_SIZE / 2;
      const centerY = y + TILE_SIZE / 2;

      if (isPointOnPath(centerX, centerY, waypoints, pathWidth + TILE_SIZE)) {
        // 배경 잔디 먼저
        const variation = tileHash(col, row, 12345) % 3;
        drawGrassTileFallback(
          ctx as unknown as CanvasRenderingContext2D,
          x,
          y,
          variation
        );
      }
    }
  }

  // 경로 타일 그리기
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * TILE_SIZE;
      const y = row * TILE_SIZE;
      const centerX = x + TILE_SIZE / 2;
      const centerY = y + TILE_SIZE / 2;

      // 경로 위의 타일만 그리기
      if (isPointOnPath(centerX, centerY, waypoints, pathWidth)) {
        const drawn = hasSprite("dirt_0") &&
          drawSprite(ctx as unknown as CanvasRenderingContext2D, "dirt_0", x + TILE_SIZE / 2, y + TILE_SIZE / 2);

        if (!drawn) {
          drawDirtTileFallback(
            ctx as unknown as CanvasRenderingContext2D,
            x,
            y
          );
        }
      }
    }
  }

  // 경로 가장자리 음영 (입체감)
  const ctxReal = ctx as unknown as CanvasRenderingContext2D;
  ctxReal.strokeStyle = "rgba(60, 40, 30, 0.4)";
  ctxReal.lineWidth = 3;
  ctxReal.lineCap = "round";
  ctxReal.lineJoin = "round";

  if (waypoints.length >= 2) {
    ctxReal.beginPath();
    ctxReal.moveTo(waypoints[0].x, waypoints[0].y);
    for (let i = 1; i < waypoints.length; i++) {
      ctxReal.lineTo(waypoints[i].x, waypoints[i].y);
    }
    ctxReal.stroke();
  }
}

/**
 * 배경 캐시 생성/갱신
 */
export function updateBackgroundCache(
  width: number,
  height: number,
  waypoints: Waypoint[],
  pathWidth: number = 45
): void {
  const waypointsHash = waypointsToHash(waypoints);

  // 크기나 웨이포인트 변경 시에만 갱신
  if (
    backgroundCache &&
    pathCache &&
    cachedWidth === width &&
    cachedHeight === height &&
    cachedWaypointsHash === waypointsHash
  ) {
    return;
  }

  // 배경 캔버스 생성
  backgroundCache = new OffscreenCanvas(width, height);
  const bgCtx = backgroundCache.getContext("2d");
  if (bgCtx) {
    renderBackgroundLayer(bgCtx, width, height, waypoints, pathWidth);
  }

  // 경로 캔버스 생성
  pathCache = new OffscreenCanvas(width, height);
  const pathCtx = pathCache.getContext("2d");
  if (pathCtx) {
    renderPathLayer(pathCtx, width, height, waypoints, pathWidth);
  }

  cachedWidth = width;
  cachedHeight = height;
  cachedWaypointsHash = waypointsHash;
}

/**
 * 배경 캐시 그리기
 */
export function drawBackgroundFromCache(
  ctx: CanvasRenderingContext2D
): boolean {
  if (!backgroundCache) return false;
  ctx.drawImage(backgroundCache, 0, 0);
  return true;
}

/**
 * 경로 캐시 그리기
 */
export function drawPathFromCache(ctx: CanvasRenderingContext2D): boolean {
  if (!pathCache) return false;
  ctx.drawImage(pathCache, 0, 0);
  return true;
}

/**
 * 캐시 무효화
 */
export function invalidateTileCache(): void {
  backgroundCache = null;
  pathCache = null;
  cachedWidth = 0;
  cachedHeight = 0;
  cachedWaypointsHash = "";
}

/**
 * 캐시 여부 확인
 */
export function isCacheValid(
  width: number,
  height: number,
  waypoints: Waypoint[]
): boolean {
  const waypointsHash = waypointsToHash(waypoints);
  return (
    backgroundCache !== null &&
    pathCache !== null &&
    cachedWidth === width &&
    cachedHeight === height &&
    cachedWaypointsHash === waypointsHash
  );
}

export { TILE_SIZE };
