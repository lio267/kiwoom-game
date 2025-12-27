/**
 * Deco Generator - 데코 오브젝트 배치 및 렌더링
 *
 * 나무, 바위, 덤불, 꽃 등의 장식 오브젝트
 * - 시드 기반 랜덤 배치
 * - 경로/타워슬롯 회피
 * - 레이어 분리 (배경/전경)
 */

import { drawSprite, hasSprite } from "./spriteManager";
import {
  drawTreeFallback,
  drawRockFallback,
  drawBushFallback,
  drawFlowerFallback,
} from "./pixelFallback";

export interface Waypoint {
  x: number;
  y: number;
}

export interface TowerSlot {
  x: number;
  y: number;
}

export type DecoType = "tree" | "rock" | "bush" | "flower";

export interface DecoObject {
  id: string;
  type: DecoType;
  x: number;
  y: number;
  variation: number; // 0 or 1 for trees
  layer: "behind" | "beside" | "foreground";
  scale: number;
}

// 캐시
let decoCache: DecoObject[] = [];
let decoCanvasBehind: OffscreenCanvas | null = null;
let decoCanvasForeground: OffscreenCanvas | null = null;
let cachedSeed = 0;
let cachedWidth = 0;
let cachedHeight = 0;

/**
 * 시드 기반 난수 생성기
 */
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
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
 * 점이 경로에서 일정 거리 이상 떨어져 있는지 확인
 */
function isAwayFromPath(
  x: number,
  y: number,
  waypoints: Waypoint[],
  minDistance: number
): boolean {
  for (let i = 0; i < waypoints.length - 1; i++) {
    const wp1 = waypoints[i];
    const wp2 = waypoints[i + 1];
    const dist = distanceToSegment(x, y, wp1.x, wp1.y, wp2.x, wp2.y);
    if (dist < minDistance) {
      return false;
    }
  }
  return true;
}

/**
 * 점이 타워 슬롯에서 일정 거리 이상 떨어져 있는지 확인
 */
function isAwayFromTowerSlots(
  x: number,
  y: number,
  towerSlots: TowerSlot[],
  minDistance: number
): boolean {
  for (const slot of towerSlots) {
    const dist = Math.sqrt((x - slot.x) ** 2 + (y - slot.y) ** 2);
    if (dist < minDistance) {
      return false;
    }
  }
  return true;
}

/**
 * 다른 데코 오브젝트와 겹치지 않는지 확인
 */
function isAwayFromDecos(
  x: number,
  y: number,
  decos: DecoObject[],
  minDistance: number
): boolean {
  for (const deco of decos) {
    const dist = Math.sqrt((x - deco.x) ** 2 + (y - deco.y) ** 2);
    if (dist < minDistance) {
      return false;
    }
  }
  return true;
}

/**
 * 데코 오브젝트 생성
 */
export function generateDecos(
  width: number,
  height: number,
  waypoints: Waypoint[],
  towerSlots: TowerSlot[],
  seed: number = 42,
  count: number = 25
): DecoObject[] {
  // 캐시 확인
  if (
    decoCache.length > 0 &&
    cachedSeed === seed &&
    cachedWidth === width &&
    cachedHeight === height
  ) {
    return decoCache;
  }

  const random = seededRandom(seed);
  const decos: DecoObject[] = [];

  // 데코 타입별 비율
  const typeWeights: { type: DecoType; weight: number }[] = [
    { type: "tree", weight: 0.35 },
    { type: "rock", weight: 0.2 },
    { type: "bush", weight: 0.25 },
    { type: "flower", weight: 0.2 },
  ];

  const pathClearance = 60; // 경로에서 최소 거리
  const towerClearance = 50; // 타워 슬롯에서 최소 거리
  const decoClearance = 40; // 다른 데코에서 최소 거리
  const margin = 30; // 화면 가장자리 여백

  let attempts = 0;
  const maxAttempts = count * 20;

  while (decos.length < count && attempts < maxAttempts) {
    attempts++;

    // 랜덤 위치
    const x = margin + random() * (width - margin * 2);
    const y = margin + random() * (height - margin * 2);

    // 조건 체크
    if (!isAwayFromPath(x, y, waypoints, pathClearance)) continue;
    if (!isAwayFromTowerSlots(x, y, towerSlots, towerClearance)) continue;
    if (!isAwayFromDecos(x, y, decos, decoClearance)) continue;

    // 타입 선택
    const typeRoll = random();
    let cumulative = 0;
    let selectedType: DecoType = "tree";

    for (const tw of typeWeights) {
      cumulative += tw.weight;
      if (typeRoll <= cumulative) {
        selectedType = tw.type;
        break;
      }
    }

    // 레이어 결정
    let layer: "behind" | "beside" | "foreground" = "beside";
    if (selectedType === "flower" || selectedType === "bush") {
      layer = "behind";
    }
    // 화면 가장자리 나무는 전경
    if (selectedType === "tree" && (y > height - 80 || x < 50 || x > width - 50)) {
      layer = "foreground";
    }

    // 스케일 (약간의 변화)
    const scale = 0.8 + random() * 0.4;

    const deco: DecoObject = {
      id: `deco-${decos.length}`,
      type: selectedType,
      x,
      y,
      variation: Math.floor(random() * 2),
      layer,
      scale,
    };

    decos.push(deco);
  }

  // 캐시 저장
  decoCache = decos;
  cachedSeed = seed;
  cachedWidth = width;
  cachedHeight = height;

  return decos;
}

/**
 * 단일 데코 오브젝트 그리기
 */
function drawSingleDeco(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  deco: DecoObject
): void {
  const ctxReal = ctx as CanvasRenderingContext2D;
  const { type, x, y, variation, scale } = deco;

  switch (type) {
    case "tree": {
      const spriteId = `tree_${variation}`;
      const drawn = hasSprite(spriteId) &&
        drawSprite(ctxReal, spriteId, x, y, { scale });

      if (!drawn) {
        drawTreeFallback(ctxReal, x - 16, y - 24, variation);
      }
      break;
    }

    case "rock": {
      const drawn = hasSprite("rock_0") &&
        drawSprite(ctxReal, "rock_0", x, y, { scale });

      if (!drawn) {
        drawRockFallback(ctxReal, x - 16, y - 16);
      }
      break;
    }

    case "bush": {
      const drawn = hasSprite("bush_0") &&
        drawSprite(ctxReal, "bush_0", x, y, { scale });

      if (!drawn) {
        drawBushFallback(ctxReal, x - 16, y - 16);
      }
      break;
    }

    case "flower": {
      const drawn = hasSprite("flower_0") &&
        drawSprite(ctxReal, "flower_0", x, y, { scale });

      if (!drawn) {
        drawFlowerFallback(ctxReal, x - 16, y - 16);
      }
      break;
    }
  }
}

/**
 * 데코 캐시 렌더링 (behind + foreground 분리)
 */
export function updateDecoCache(
  width: number,
  height: number,
  decos: DecoObject[]
): void {
  // Behind 레이어 (경로 뒤)
  decoCanvasBehind = new OffscreenCanvas(width, height);
  const behindCtx = decoCanvasBehind.getContext("2d");

  if (behindCtx) {
    const behindDecos = decos.filter(
      (d) => d.layer === "behind" || d.layer === "beside"
    );
    // Y 좌표로 정렬 (낮은 것 먼저)
    behindDecos.sort((a, b) => a.y - b.y);

    for (const deco of behindDecos) {
      drawSingleDeco(behindCtx, deco);
    }
  }

  // Foreground 레이어 (유닛 앞)
  decoCanvasForeground = new OffscreenCanvas(width, height);
  const foreCtx = decoCanvasForeground.getContext("2d");

  if (foreCtx) {
    const foregroundDecos = decos.filter((d) => d.layer === "foreground");
    foregroundDecos.sort((a, b) => a.y - b.y);

    for (const deco of foregroundDecos) {
      drawSingleDeco(foreCtx, deco);
    }
  }
}

/**
 * 배경 데코 그리기 (캐시 사용)
 */
export function drawDecoBehind(ctx: CanvasRenderingContext2D): boolean {
  if (!decoCanvasBehind) return false;
  ctx.drawImage(decoCanvasBehind, 0, 0);
  return true;
}

/**
 * 전경 데코 그리기 (캐시 사용)
 */
export function drawDecoForeground(ctx: CanvasRenderingContext2D): boolean {
  if (!decoCanvasForeground) return false;
  ctx.drawImage(decoCanvasForeground, 0, 0);
  return true;
}

/**
 * 데코 직접 그리기 (캐시 없이, 레이어 필터)
 */
export function drawDecos(
  ctx: CanvasRenderingContext2D,
  decos: DecoObject[],
  layer: "behind" | "foreground" | "all" = "all"
): void {
  let filtered = decos;

  if (layer === "behind") {
    filtered = decos.filter((d) => d.layer === "behind" || d.layer === "beside");
  } else if (layer === "foreground") {
    filtered = decos.filter((d) => d.layer === "foreground");
  }

  // Y 좌표로 정렬
  filtered.sort((a, b) => a.y - b.y);

  for (const deco of filtered) {
    drawSingleDeco(ctx, deco);
  }
}

/**
 * 데코 캐시 무효화
 */
export function invalidateDecoCache(): void {
  decoCache = [];
  decoCanvasBehind = null;
  decoCanvasForeground = null;
  cachedSeed = 0;
  cachedWidth = 0;
  cachedHeight = 0;
}
