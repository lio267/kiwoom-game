/**
 * Pixel Fallback Renderer - 스프라이트 없을 때 픽셀풍 도형 렌더링
 *
 * 고퀄리티 레트로 RPG 스타일 픽셀 아트
 * - 참조: 90년대 RPG Maker 스타일
 * - 디더링, 다층 레이어, 섬세한 음영
 */

const TILE_SIZE = 32;

// ============================================================
// 색상 팔레트 - 따뜻한 자연 톤
// ============================================================
export const PIXEL_ART_PALETTE = {
  // 잔디 계열 (따뜻한 녹색)
  grass: {
    base: "#5a8f46",
    light: "#7ab356",
    mid: "#4a7a38",
    dark: "#3d6830",
    accent: "#8fc46e",
  },
  // 흙길 계열 (따뜻한 갈색)
  dirt: {
    base: "#a67c52",
    light: "#c9a66b",
    mid: "#8f6840",
    dark: "#6b4a2f",
    pebble: "#d4b896",
  },
  // 나무 계열
  tree: {
    trunk: "#5c4033",
    trunkLight: "#7d5a43",
    trunkDark: "#3d2a22",
    leaves: "#3d7a3d",
    leavesLight: "#5a9a4d",
    leavesDark: "#2d5a2d",
  },
  // 바위 계열
  rock: {
    base: "#7a7a7a",
    light: "#9a9a9a",
    mid: "#606060",
    dark: "#4a4a4a",
    moss: "#6a8a5a",
  },
  // 물 계열
  water: {
    deep: "#2a5a8a",
    mid: "#4a7aa8",
    surface: "#6a9ac8",
    foam: "#c8dae8",
  },
  // 꽃/식물 계열
  flower: {
    red: "#d84040",
    yellow: "#f4d03f",
    white: "#f0f0e8",
    purple: "#9060c0",
    stem: "#4a7a38",
  },
};

// 타워 팔레트 (게임 메커닉 연계)
export const TOWER_PALETTE = {
  STABILITY: {
    primary: "#4a7aaa",
    secondary: "#6a9aca",
    accent: "#8ac0e8",
    dark: "#2a5a7a",
  },
  GROWTH: {
    primary: "#4a8a4a",
    secondary: "#6aaa5a",
    accent: "#8aca6a",
    dark: "#2a5a2a",
  },
  AGGRESSIVE: {
    primary: "#c06030",
    secondary: "#e08040",
    accent: "#f0a050",
    dark: "#803020",
  },
};

// 적 팔레트
export const ENEMY_PALETTE = {
  VOLATILITY: {
    primary: "#c04040",
    secondary: "#e06060",
    highlight: "#f08080",
    dark: "#802020",
  },
  BAD_NEWS: {
    primary: "#606080",
    secondary: "#808090",
    highlight: "#a0a0b0",
    dark: "#404050",
  },
  OPPORTUNITY: {
    primary: "#d0a030",
    secondary: "#e8c050",
    highlight: "#f0d870",
    dark: "#a07820",
  },
  OVERHEAT: {
    primary: "#8040a0",
    secondary: "#a060c0",
    highlight: "#c080e0",
    dark: "#502060",
  },
};

// ============================================================
// 유틸리티 함수
// ============================================================

/**
 * 시드 기반 의사 난수 생성 (결정적)
 */
function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * 타일 해시 (위치 기반 시드 생성)
 */
function tileHash(x: number, y: number, variation: number = 0): number {
  return Math.abs((x * 7 + y * 13 + variation * 23) % 10000);
}

/**
 * 픽셀 스타일 원 그리기 (채워진)
 */
function drawPixelCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
): void {
  const r = Math.floor(radius);
  for (let py = -r; py <= r; py++) {
    for (let px = -r; px <= r; px++) {
      if (px * px + py * py <= r * r) {
        ctx.fillRect(Math.floor(cx + px), Math.floor(cy + py), 1, 1);
      }
    }
  }
}

/**
 * 픽셀 스타일 타원 그리기
 */
function drawPixelEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number
): void {
  for (let py = -ry; py <= ry; py++) {
    for (let px = -rx; px <= rx; px++) {
      if ((px * px) / (rx * rx) + (py * py) / (ry * ry) <= 1) {
        ctx.fillRect(Math.floor(cx + px), Math.floor(cy + py), 1, 1);
      }
    }
  }
}

/**
 * 잔디 타일 그리기 (개선된 버전)
 * - 디더링 패턴으로 부드러운 색상 전환
 * - 풀잎 디테일과 그림자
 * - 선택적 작은 꽃/클로버
 */
export function drawGrassTileFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  variation: number = 0
): void {
  const p = PIXEL_ART_PALETTE.grass;
  const seed = tileHash(x, y, variation);

  // 1. 베이스 레이어
  ctx.fillStyle = p.base;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

  // 2. 디더링 패턴 (체크보드 스타일)
  ctx.fillStyle = p.mid;
  for (let py = 0; py < TILE_SIZE; py += 2) {
    for (let px = py % 4 === 0 ? 0 : 1; px < TILE_SIZE; px += 2) {
      if (pseudoRandom(seed + px * 100 + py) > 0.5) {
        ctx.fillRect(x + px, y + py, 1, 1);
      }
    }
  }

  // 3. 밝은 풀잎 (4~6개)
  ctx.fillStyle = p.light;
  const bladeCount = 4 + (seed % 3);
  for (let i = 0; i < bladeCount; i++) {
    const bx = (seed + i * 127) % 28 + 2;
    const by = (seed + i * 89) % 24 + 4;
    // 풀잎 형태 (세로 2-3px)
    if (i % 2 === 0) {
      ctx.fillRect(x + bx, y + by, 2, 1);
      ctx.fillRect(x + bx, y + by - 1, 1, 1);
      ctx.fillRect(x + bx + 1, y + by + 1, 1, 1);
    } else {
      ctx.fillRect(x + bx, y + by, 1, 3);
      ctx.fillRect(x + bx - 1, y + by, 1, 1);
    }
  }

  // 4. 밝은 하이라이트 점
  ctx.fillStyle = p.accent;
  for (let i = 0; i < 2; i++) {
    const hx = (seed + i * 211 + 100) % 26 + 3;
    const hy = (seed + i * 157 + 50) % 26 + 3;
    ctx.fillRect(x + hx, y + hy, 1, 1);
  }

  // 5. 어두운 그림자 점 (2~3개)
  ctx.fillStyle = p.dark;
  const shadowCount = 2 + (seed % 2);
  for (let i = 0; i < shadowCount; i++) {
    const sx = (seed + i * 173 + 50) % 26 + 3;
    const sy = (seed + i * 61 + 30) % 26 + 3;
    ctx.fillRect(x + sx, y + sy, 2, 1);
  }

  // 6. 특수 variation: 작은 꽃 또는 클로버
  if (variation === 2 && seed % 5 === 0) {
    // 작은 노란 꽃
    ctx.fillStyle = PIXEL_ART_PALETTE.flower.yellow;
    const fx = (seed + 200) % 20 + 6;
    const fy = (seed + 150) % 20 + 6;
    ctx.fillRect(x + fx, y + fy, 2, 2);
    ctx.fillStyle = PIXEL_ART_PALETTE.flower.stem;
    ctx.fillRect(x + fx, y + fy + 2, 1, 2);
  }
}

/**
 * 흙길 타일 그리기 (개선된 버전)
 * - 자갈 텍스처와 균열 패턴
 * - 디더링으로 부드러운 질감
 */
export function drawDirtTileFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number
): void {
  const p = PIXEL_ART_PALETTE.dirt;
  const seed = tileHash(x, y, 0);

  // 1. 베이스 흙
  ctx.fillStyle = p.base;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

  // 2. 디더링 (흙 질감)
  ctx.fillStyle = p.mid;
  for (let py = 0; py < TILE_SIZE; py += 2) {
    for (let px = 0; px < TILE_SIZE; px += 2) {
      if (pseudoRandom(seed + px * 7 + py * 11) > 0.55) {
        ctx.fillRect(x + px, y + py, 1, 1);
      }
    }
  }

  // 3. 밝은 부분 (마른 흙)
  ctx.fillStyle = p.light;
  for (let py = 1; py < TILE_SIZE; py += 3) {
    for (let px = 1; px < TILE_SIZE; px += 3) {
      if (pseudoRandom(seed + px * 17 + py * 23) > 0.7) {
        ctx.fillRect(x + px, y + py, 2, 1);
      }
    }
  }

  // 4. 밝은 자갈 (6~9개)
  ctx.fillStyle = p.pebble;
  const pebbleCount = 6 + (seed % 4);
  for (let i = 0; i < pebbleCount; i++) {
    const px = (seed + i * 97) % 26 + 3;
    const py = (seed + i * 113) % 26 + 3;
    const size = 1 + (seed + i * 31) % 2;
    // 불규칙한 자갈 형태
    ctx.fillRect(x + px, y + py, size, 1);
    if (size > 1 && (seed + i) % 3 === 0) {
      ctx.fillRect(x + px + 1, y + py + 1, 1, 1);
    }
  }

  // 5. 어두운 균열/그림자
  ctx.fillStyle = p.dark;
  for (let i = 0; i < 4; i++) {
    const cx = (seed + i * 67 + 100) % 24 + 4;
    const cy = (seed + i * 83 + 50) % 24 + 4;
    // 불규칙한 균열 라인
    ctx.fillRect(x + cx, y + cy, 3, 1);
    if ((seed + i) % 2 === 0) {
      ctx.fillRect(x + cx + 1, y + cy + 1, 1, 1);
    }
  }

  // 6. 매우 어두운 점 (깊은 틈)
  ctx.fillStyle = "#4a3a25";
  for (let i = 0; i < 2; i++) {
    const dx = (seed + i * 137 + 200) % 24 + 4;
    const dy = (seed + i * 149 + 150) % 24 + 4;
    ctx.fillRect(x + dx, y + dy, 1, 1);
  }
}

/**
 * 나무 그리기 (개선된 버전) - 32x48 크기
 * - 다층 잎 레이어로 입체감
 * - 줄기 나무결 텍스처
 * - variation으로 다양한 나무 스타일
 */
export function drawTreeFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  variation: number = 0
): void {
  const p = PIXEL_ART_PALETTE.tree;
  const seed = tileHash(x, y, variation);

  // variation 2: 소나무 스타일
  if (variation === 2) {
    drawPineTree(ctx, x, y, seed);
    return;
  }

  const scale = variation === 1 ? 1.2 : 1.0;

  // 1. 그림자 (나무 아래)
  ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
  drawPixelEllipse(ctx, x + 16, y + 44, 10, 4);

  // 2. 줄기 (나무결 텍스처)
  const trunkW = Math.floor(8 * scale);
  const trunkH = Math.floor(16 * scale);
  const trunkX = x + 16 - trunkW / 2;
  const trunkY = y + 28;

  ctx.fillStyle = p.trunk;
  ctx.fillRect(trunkX, trunkY, trunkW, trunkH);

  // 줄기 하이라이트 (왼쪽)
  ctx.fillStyle = p.trunkLight;
  ctx.fillRect(trunkX, trunkY, 2, trunkH);

  // 줄기 그림자 (오른쪽)
  ctx.fillStyle = p.trunkDark;
  ctx.fillRect(trunkX + trunkW - 2, trunkY, 2, trunkH);

  // 나무결 디테일
  ctx.fillStyle = p.trunkDark;
  for (let i = 0; i < 3; i++) {
    const ky = trunkY + 3 + i * 5;
    ctx.fillRect(trunkX + 2, ky, trunkW - 4, 1);
  }

  // 3. 잎 레이어들 (아래서 위로, 그림자 먼저)
  const leafCenters = [
    { ox: 0, oy: 22, r: Math.floor(12 * scale) },   // 하단 메인
    { ox: -6, oy: 14, r: Math.floor(8 * scale) },   // 좌측
    { ox: 6, oy: 14, r: Math.floor(8 * scale) },    // 우측
    { ox: 0, oy: 8, r: Math.floor(7 * scale) },     // 상단
  ];

  // 그림자 레이어
  for (const lc of leafCenters) {
    ctx.fillStyle = p.leavesDark;
    drawPixelCircle(ctx, x + 16 + lc.ox, y + lc.oy + 2, lc.r);
  }

  // 메인 레이어
  for (const lc of leafCenters) {
    ctx.fillStyle = p.leaves;
    drawPixelCircle(ctx, x + 16 + lc.ox, y + lc.oy, lc.r);
  }

  // 하이라이트 레이어
  for (const lc of leafCenters) {
    ctx.fillStyle = p.leavesLight;
    drawPixelCircle(ctx, x + 16 + lc.ox - 2, y + lc.oy - 2, Math.floor(lc.r * 0.4));
  }

  // 4. 개별 잎 디테일 (하이라이트 점)
  ctx.fillStyle = p.leavesLight;
  for (let i = 0; i < 5; i++) {
    const lx = x + 8 + (seed + i * 17) % 16;
    const ly = y + 4 + (seed + i * 13) % 18;
    ctx.fillRect(lx, ly, 2, 2);
  }

  // 5. 열매 (variation 1: 사과나무)
  if (variation === 1) {
    ctx.fillStyle = PIXEL_ART_PALETTE.flower.red;
    const fruitPos = [
      { fx: 10, fy: 18 },
      { fx: 20, fy: 16 },
      { fx: 14, fy: 24 },
    ];
    for (const fp of fruitPos) {
      ctx.fillRect(x + fp.fx, y + fp.fy, 3, 3);
      ctx.fillStyle = "#ff8080";
      ctx.fillRect(x + fp.fx, y + fp.fy, 1, 1);
      ctx.fillStyle = PIXEL_ART_PALETTE.flower.red;
    }
  }
}

/**
 * 소나무 그리기 (삼각형 형태)
 */
function drawPineTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  seed: number
): void {
  const p = PIXEL_ART_PALETTE.tree;

  // 그림자
  ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
  drawPixelEllipse(ctx, x + 16, y + 44, 8, 3);

  // 줄기
  ctx.fillStyle = p.trunk;
  ctx.fillRect(x + 14, y + 36, 4, 8);
  ctx.fillStyle = p.trunkLight;
  ctx.fillRect(x + 14, y + 36, 1, 8);

  // 삼각형 잎 레이어들 (3단)
  const layers = [
    { y: 32, w: 16, h: 10 },
    { y: 22, w: 12, h: 12 },
    { y: 10, w: 8, h: 14 },
  ];

  for (const layer of layers) {
    // 그림자
    ctx.fillStyle = p.leavesDark;
    ctx.beginPath();
    ctx.moveTo(x + 16, y + layer.y - layer.h);
    ctx.lineTo(x + 16 + layer.w / 2 + 1, y + layer.y + 1);
    ctx.lineTo(x + 16 - layer.w / 2 - 1, y + layer.y + 1);
    ctx.closePath();
    ctx.fill();

    // 메인
    ctx.fillStyle = p.leaves;
    ctx.beginPath();
    ctx.moveTo(x + 16, y + layer.y - layer.h);
    ctx.lineTo(x + 16 + layer.w / 2, y + layer.y);
    ctx.lineTo(x + 16 - layer.w / 2, y + layer.y);
    ctx.closePath();
    ctx.fill();

    // 하이라이트 (왼쪽)
    ctx.fillStyle = p.leavesLight;
    ctx.beginPath();
    ctx.moveTo(x + 16, y + layer.y - layer.h);
    ctx.lineTo(x + 16 - layer.w / 4, y + layer.y - 2);
    ctx.lineTo(x + 16 - layer.w / 2 + 2, y + layer.y);
    ctx.closePath();
    ctx.fill();
  }
}

/**
 * 바위 그리기 (개선된 버전)
 * - 입체감 있는 다각형
 * - 이끼 포인트
 * - 크기 variation
 */
export function drawRockFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: "small" | "medium" | "large" = "medium"
): void {
  const p = PIXEL_ART_PALETTE.rock;
  const scale = size === "small" ? 0.6 : size === "large" ? 1.3 : 1.0;
  const seed = tileHash(x, y, 0);

  // 그림자
  ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
  drawPixelEllipse(
    ctx,
    x + 16,
    y + 28 + 2 * scale,
    Math.floor(12 * scale),
    Math.floor(4 * scale)
  );

  // 바위 형태 정의 (다각형 포인트)
  const basePoints = [
    { px: 4, py: 28 },
    { px: 2, py: 20 },
    { px: 6, py: 12 },
    { px: 14, py: 8 },
    { px: 24, py: 10 },
    { px: 28, py: 18 },
    { px: 26, py: 28 },
  ];

  // 스케일 적용
  const points = basePoints.map((pt) => ({
    px: x + 16 + (pt.px - 16) * scale,
    py: y + 28 - (28 - pt.py) * scale,
  }));

  // 1. 베이스 바위
  ctx.fillStyle = p.base;
  ctx.beginPath();
  ctx.moveTo(points[0].px, points[0].py);
  points.slice(1).forEach((pt) => ctx.lineTo(pt.px, pt.py));
  ctx.closePath();
  ctx.fill();

  // 2. 상단 하이라이트 면
  ctx.fillStyle = p.light;
  ctx.beginPath();
  ctx.moveTo(points[2].px, points[2].py);
  ctx.lineTo(points[3].px, points[3].py);
  ctx.lineTo(points[3].px + 4 * scale, points[3].py + 6 * scale);
  ctx.lineTo(points[2].px + 4 * scale, points[2].py + 4 * scale);
  ctx.closePath();
  ctx.fill();

  // 3. 우측 그림자 면
  ctx.fillStyle = p.dark;
  ctx.beginPath();
  ctx.moveTo(points[4].px, points[4].py);
  ctx.lineTo(points[5].px, points[5].py);
  ctx.lineTo(points[6].px, points[6].py);
  ctx.lineTo(points[4].px - 4 * scale, points[4].py + 8 * scale);
  ctx.closePath();
  ctx.fill();

  // 4. 균열 디테일
  ctx.fillStyle = p.dark;
  const crackX = x + 14 * scale;
  const crackY = y + 14;
  ctx.fillRect(crackX, crackY, 1, Math.floor(6 * scale));
  ctx.fillRect(crackX + 1, crackY + Math.floor(4 * scale), 2, 1);

  // 5. 이끼 포인트 (중간/큰 바위)
  if (size !== "small" && seed % 3 !== 0) {
    ctx.fillStyle = p.moss;
    const mossX = x + 6 + (seed % 8);
    const mossY = y + 16 + (seed % 6);
    ctx.fillRect(mossX, mossY, 3, 2);
    ctx.fillRect(mossX + 1, mossY + 2, 2, 1);
  }

  // 6. 밝은 하이라이트 점
  ctx.fillStyle = "#b0b0b0";
  ctx.fillRect(x + 10 * scale, y + 10, 2, 1);
}

/**
 * 덤불 그리기 (개선된 버전)
 * - 레이어드 원형 디자인
 * - 선택적 꽃 추가
 * - 다양한 크기
 */
export function drawBushFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hasFlowers: boolean = false
): void {
  const p = PIXEL_ART_PALETTE.grass;
  const seed = tileHash(x, y, 0);

  // 그림자
  ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
  drawPixelEllipse(ctx, x + 16, y + 28, 10, 3);

  // 3개의 겹치는 원형 덤불
  const bushParts = [
    { ox: 10, oy: 22, r: 8 },
    { ox: 16, oy: 18, r: 10 },
    { ox: 22, oy: 22, r: 7 },
  ];

  // 그림자 레이어
  for (const bp of bushParts) {
    ctx.fillStyle = p.dark;
    drawPixelCircle(ctx, x + bp.ox, y + bp.oy + 2, bp.r);
  }

  // 메인 레이어
  for (const bp of bushParts) {
    ctx.fillStyle = p.mid;
    drawPixelCircle(ctx, x + bp.ox, y + bp.oy, bp.r);
  }

  // 하이라이트 레이어
  for (const bp of bushParts) {
    ctx.fillStyle = p.light;
    drawPixelCircle(ctx, x + bp.ox - 2, y + bp.oy - 2, Math.floor(bp.r * 0.45));
  }

  // 밝은 점 디테일
  ctx.fillStyle = p.accent;
  for (let i = 0; i < 4; i++) {
    const dx = x + 8 + (seed + i * 23) % 16;
    const dy = y + 14 + (seed + i * 17) % 10;
    ctx.fillRect(dx, dy, 2, 1);
  }

  // 꽃 추가
  if (hasFlowers || seed % 4 === 0) {
    const flowerColors = [
      PIXEL_ART_PALETTE.flower.red,
      PIXEL_ART_PALETTE.flower.yellow,
      PIXEL_ART_PALETTE.flower.white,
    ];
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = flowerColors[i % 3];
      const fx = x + 8 + i * 7 + (seed % 3);
      const fy = y + 12 + (i % 2) * 4 + (seed % 2);
      ctx.fillRect(fx, fy, 3, 3);
      // 꽃 중심
      ctx.fillStyle = PIXEL_ART_PALETTE.flower.yellow;
      ctx.fillRect(fx + 1, fy + 1, 1, 1);
    }
  }
}

/**
 * 꽃 그리기 (개선된 버전)
 * - 데이지, 튤립, 야생화 3종
 * - 디테일한 줄기와 잎
 */
export function drawFlowerFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  type: "daisy" | "tulip" | "wildflower" = "daisy"
): void {
  const stem = PIXEL_ART_PALETTE.flower.stem;
  const seed = tileHash(x, y, 0);

  // 그림자
  ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
  drawPixelEllipse(ctx, x + 16, y + 30, 4, 2);

  // 줄기
  ctx.fillStyle = stem;
  ctx.fillRect(x + 15, y + 18, 2, 12);

  // 잎 (왼쪽)
  ctx.fillStyle = stem;
  ctx.fillRect(x + 11, y + 24, 4, 2);
  ctx.fillRect(x + 12, y + 22, 2, 2);

  // 잎 (오른쪽, 일부 꽃)
  if (type !== "tulip") {
    ctx.fillRect(x + 17, y + 26, 3, 2);
    ctx.fillRect(x + 18, y + 24, 2, 2);
  }

  switch (type) {
    case "daisy":
      // 데이지: 8방향 꽃잎 + 노란 중심
      const petalOffsets = [
        [0, -5],
        [4, -3],
        [5, 0],
        [4, 3],
        [0, 5],
        [-4, 3],
        [-5, 0],
        [-4, -3],
      ];
      // 꽃잎 (흰색)
      ctx.fillStyle = PIXEL_ART_PALETTE.flower.white;
      for (const [ox, oy] of petalOffsets) {
        ctx.fillRect(x + 16 + ox - 1, y + 14 + oy - 1, 3, 3);
      }
      // 중심 (노랑)
      ctx.fillStyle = PIXEL_ART_PALETTE.flower.yellow;
      ctx.fillRect(x + 14, y + 12, 4, 4);
      // 중심 하이라이트
      ctx.fillStyle = "#ffeb80";
      ctx.fillRect(x + 14, y + 12, 2, 2);
      break;

    case "tulip":
      // 튤립: 컵 모양
      ctx.fillStyle = PIXEL_ART_PALETTE.flower.red;
      ctx.fillRect(x + 13, y + 10, 6, 8);
      ctx.fillRect(x + 12, y + 12, 8, 4);
      // 하이라이트
      ctx.fillStyle = "#ff6060";
      ctx.fillRect(x + 14, y + 11, 4, 3);
      // 더 밝은 부분
      ctx.fillStyle = "#ff8080";
      ctx.fillRect(x + 15, y + 12, 2, 2);
      break;

    case "wildflower":
      // 야생화: 보라색 작은 꽃 여러개
      ctx.fillStyle = PIXEL_ART_PALETTE.flower.purple;
      // 메인 꽃
      ctx.fillRect(x + 14, y + 12, 4, 4);
      // 작은 꽃들
      ctx.fillRect(x + 11, y + 14, 3, 3);
      ctx.fillRect(x + 18, y + 13, 3, 3);
      // 중심 (흰색)
      ctx.fillStyle = PIXEL_ART_PALETTE.flower.white;
      ctx.fillRect(x + 15, y + 13, 2, 2);
      ctx.fillRect(x + 12, y + 15, 1, 1);
      ctx.fillRect(x + 19, y + 14, 1, 1);
      break;
  }
}

/**
 * 아처 타워 그리기 (fallback)
 */
export function drawTowerArcherFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number = 1
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 기둥 (갈색)
  ctx.fillStyle = "#5c4033";
  ctx.fillRect(-8, -12, 16, 24);

  // 기둥 라인
  ctx.fillStyle = "#7d5a43";
  ctx.fillRect(-6, -12, 2, 24);
  ctx.fillRect(4, -12, 2, 24);

  // 지붕 (초록)
  ctx.fillStyle = "#2d7a2d";
  ctx.beginPath();
  ctx.moveTo(-12, -12);
  ctx.lineTo(0, -24);
  ctx.lineTo(12, -12);
  ctx.closePath();
  ctx.fill();

  // 지붕 하이라이트
  ctx.fillStyle = "#3d9a3d";
  ctx.beginPath();
  ctx.moveTo(-10, -12);
  ctx.lineTo(0, -22);
  ctx.lineTo(0, -12);
  ctx.closePath();
  ctx.fill();

  // 창문
  ctx.fillStyle = "#1a1a2e";
  ctx.fillRect(-4, -6, 8, 8);

  // 창문 반짝임
  ctx.fillStyle = "#4a90d9";
  ctx.fillRect(-2, -4, 2, 2);

  ctx.restore();
}

/**
 * 화살 그리기 (fallback)
 */
export function drawArrowFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  color: string = "#8B4513"
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // 화살대 (나무)
  ctx.fillStyle = color;
  ctx.fillRect(-10, -1, 14, 2);

  // 화살촉 (금속)
  ctx.fillStyle = "#a0a0a0";
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.lineTo(2, -3);
  ctx.lineTo(3, 0);
  ctx.lineTo(2, 3);
  ctx.closePath();
  ctx.fill();

  // 화살촉 하이라이트
  ctx.fillStyle = "#d0d0d0";
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.lineTo(4, -2);
  ctx.lineTo(4, 0);
  ctx.closePath();
  ctx.fill();

  // 깃털
  ctx.fillStyle = "#c0392b";
  ctx.beginPath();
  ctx.moveTo(-10, -1);
  ctx.lineTo(-12, -4);
  ctx.lineTo(-8, -1);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-10, 1);
  ctx.lineTo(-12, 4);
  ctx.lineTo(-8, 1);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * 길 가장자리 그리기 (음영 효과)
 */
export function drawPathEdge(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number
): void {
  ctx.strokeStyle = "rgba(60, 40, 30, 0.5)";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/**
 * 기지/코어 그리기 (개선된 버전) - 64x64 크기 중세 성문 + 수정탑
 * - 새 팔레트 적용
 * - 디테일한 돌 텍스처
 * - HP 상태별 수정 색상
 */
export function drawBaseCoreBlockFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number = 1,
  pulsePhase: number = 0, // 0~1 펄스 페이즈
  hpRatio: number = 1 // HP 비율
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 펄스 효과
  const pulse = 1 + Math.sin(pulsePhase * Math.PI * 2) * 0.02;
  ctx.scale(pulse, pulse);

  // HP 색상
  const crystalColor = hpRatio > 0.5 ? "#6a7ad4" : hpRatio > 0.25 ? "#d4a040" : "#d44040";
  const glowColor = hpRatio > 0.5
    ? "rgba(106, 122, 212, 0.5)"
    : hpRatio > 0.25
      ? "rgba(212, 160, 64, 0.5)"
      : "rgba(212, 64, 64, 0.5)";

  // 1. 성벽 기초 (돌담)
  ctx.fillStyle = "#5a5a6e";
  ctx.fillRect(-32, 4, 64, 28);

  // 돌 텍스처 (밝은 돌)
  ctx.fillStyle = "#6a6a7e";
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(-30 + i * 16, 6, 14, 6);
    ctx.fillRect(-22 + i * 16, 14, 14, 6);
  }

  // 돌 텍스처 (어두운 틈)
  ctx.fillStyle = "#3a3a4e";
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(-30 + i * 16, 12, 14, 1);
    ctx.fillRect(-22 + i * 16, 20, 14, 1);
  }

  // 그림자 라인
  ctx.fillStyle = "#3a3a4e";
  ctx.fillRect(-32, 28, 64, 4);

  // 2. 성문 아치
  ctx.fillStyle = "#1a1a2e";
  ctx.beginPath();
  ctx.arc(0, 16, 14, Math.PI, 0, false);
  ctx.fillRect(-14, 16, 28, 16);
  ctx.fill();

  // 아치 하이라이트
  ctx.strokeStyle = "#5a5a6e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 16, 12, Math.PI, 0, false);
  ctx.stroke();

  // 아치 내부 어두운 부분
  ctx.fillStyle = "#0a0a1e";
  ctx.beginPath();
  ctx.arc(0, 16, 10, Math.PI, 0, false);
  ctx.fillRect(-10, 16, 20, 14);
  ctx.fill();

  // 철문 격자
  ctx.fillStyle = "#2a2a3e";
  for (let i = -8; i <= 8; i += 4) {
    ctx.fillRect(i - 1, 10, 2, 20);
  }
  // 가로 격자
  ctx.fillRect(-10, 18, 20, 2);
  ctx.fillRect(-8, 24, 16, 2);

  // 3. 좌측 탑
  drawCastleTower(ctx, -26, -24);
  // 4. 우측 탑
  drawCastleTower(ctx, 14, -24);

  // 5. 중앙 수정탑
  ctx.fillStyle = "#4a4a5e";
  ctx.fillRect(-10, -32, 20, 36);
  ctx.fillStyle = "#5a5a6e";
  ctx.fillRect(-10, -32, 5, 36);
  ctx.fillStyle = "#3a3a4e";
  ctx.fillRect(5, -32, 5, 36);

  // 탑 창문
  ctx.fillStyle = "#1a1a2e";
  ctx.fillRect(-4, -20, 8, 10);
  // 창문 하이라이트
  ctx.fillStyle = "#3a3a4e";
  ctx.fillRect(-3, -19, 2, 3);

  // 6. 빛나는 수정
  // 수정 글로우
  const glowAlpha = 0.3 + Math.sin(pulsePhase * Math.PI * 2) * 0.2;
  const gradient = ctx.createRadialGradient(0, -40, 2, 0, -40, 20);
  gradient.addColorStop(0, glowColor.replace("0.5", String(glowAlpha + 0.3)));
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, -40, 20, 0, Math.PI * 2);
  ctx.fill();

  // 수정 본체
  ctx.fillStyle = crystalColor;
  ctx.beginPath();
  ctx.moveTo(0, -54);
  ctx.lineTo(8, -40);
  ctx.lineTo(6, -28);
  ctx.lineTo(-6, -28);
  ctx.lineTo(-8, -40);
  ctx.closePath();
  ctx.fill();

  // 수정 왼쪽 면 (밝은)
  ctx.fillStyle = hpRatio > 0.5 ? "#8a9ae4" : hpRatio > 0.25 ? "#e4c060" : "#e46060";
  ctx.beginPath();
  ctx.moveTo(0, -54);
  ctx.lineTo(-8, -40);
  ctx.lineTo(-6, -28);
  ctx.lineTo(0, -30);
  ctx.closePath();
  ctx.fill();

  // 수정 하이라이트
  ctx.fillStyle = "#ffffff";
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(3, -42);
  ctx.lineTo(0, -32);
  ctx.lineTo(-2, -42);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // 7. 깃발 (HP 상태 표시)
  ctx.fillStyle = hpRatio > 0.5 ? "#4a7a4a" : hpRatio > 0.25 ? "#7a7a4a" : "#7a4a4a";
  // 좌측 깃발
  ctx.fillRect(-28, -36, 2, 14);
  ctx.fillStyle = hpRatio > 0.5 ? "#6aaa6a" : hpRatio > 0.25 ? "#aaaa6a" : "#aa6a6a";
  ctx.beginPath();
  ctx.moveTo(-26, -36);
  ctx.lineTo(-18, -32);
  ctx.lineTo(-26, -28);
  ctx.closePath();
  ctx.fill();
  // 우측 깃발
  ctx.fillStyle = hpRatio > 0.5 ? "#4a7a4a" : hpRatio > 0.25 ? "#7a7a4a" : "#7a4a4a";
  ctx.fillRect(26, -36, 2, 14);
  ctx.fillStyle = hpRatio > 0.5 ? "#6aaa6a" : hpRatio > 0.25 ? "#aaaa6a" : "#aa6a6a";
  ctx.beginPath();
  ctx.moveTo(28, -36);
  ctx.lineTo(36, -32);
  ctx.lineTo(28, -28);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * 성 탑 섹션 그리기 (헬퍼)
 */
function drawCastleTower(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number
): void {
  // 탑 본체
  ctx.fillStyle = "#5a5a6e";
  ctx.fillRect(x, y, 12, 48);

  // 하이라이트 (왼쪽)
  ctx.fillStyle = "#6a6a7e";
  ctx.fillRect(x, y, 3, 48);

  // 그림자 (오른쪽)
  ctx.fillStyle = "#3a3a4e";
  ctx.fillRect(x + 9, y, 3, 48);

  // 창문
  ctx.fillStyle = "#1a1a2e";
  ctx.fillRect(x + 3, y + 10, 6, 8);
  ctx.fillRect(x + 3, y + 26, 6, 8);

  // 창문 하이라이트
  ctx.fillStyle = "#3a3a4e";
  ctx.fillRect(x + 4, y + 11, 2, 3);
  ctx.fillRect(x + 4, y + 27, 2, 3);

  // 지붕
  ctx.fillStyle = PIXEL_ART_PALETTE.tree.leaves;
  ctx.beginPath();
  ctx.moveTo(x - 2, y);
  ctx.lineTo(x + 6, y - 14);
  ctx.lineTo(x + 14, y);
  ctx.closePath();
  ctx.fill();

  // 지붕 하이라이트 (왼쪽)
  ctx.fillStyle = PIXEL_ART_PALETTE.tree.leavesLight;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 6, y - 12);
  ctx.lineTo(x + 6, y);
  ctx.closePath();
  ctx.fill();

  // 지붕 그림자 (오른쪽)
  ctx.fillStyle = PIXEL_ART_PALETTE.tree.leavesDark;
  ctx.beginPath();
  ctx.moveTo(x + 6, y);
  ctx.lineTo(x + 6, y - 12);
  ctx.lineTo(x + 12, y);
  ctx.closePath();
  ctx.fill();
}

/**
 * 엘리트 기사 그리기 (fallback) - 32x32 크기
 * facing: 'up' | 'down' | 'left' | 'right'
 * state: 'idle' | 'walk' | 'attack' | 'dead'
 * walkFrame: 0 | 1 (걷기 애니메이션)
 * attackFrame: 0 | 1 (공격 애니메이션)
 */
export function drawEliteKnightFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: "up" | "down" | "left" | "right",
  state: "idle" | "walk" | "attack" | "dead",
  animFrame: number = 0,
  hpRatio: number = 1
): void {
  ctx.save();
  ctx.translate(x, y);

  // 좌우 반전 처리
  const isLeft = facing === "left";
  if (isLeft) {
    ctx.scale(-1, 1);
  }

  // 사망 시 회색 처리
  const armorColor = state === "dead" ? "#555555" : "#4a6fa5";
  const armorLight = state === "dead" ? "#666666" : "#6a8fc5";
  const armorDark = state === "dead" ? "#444444" : "#2a4f85";
  const skinColor = state === "dead" ? "#777777" : "#ffcc99";
  const shieldColor = state === "dead" ? "#666666" : "#c0392b";
  const swordColor = state === "dead" ? "#888888" : "#c0c0c0";

  // 걷기 애니메이션 오프셋
  const walkBob = state === "walk" ? Math.sin(animFrame * Math.PI) * 2 : 0;
  const legOffset = state === "walk" ? animFrame * 4 - 2 : 0;

  // 공격 애니메이션
  const attackSwing = state === "attack" ? animFrame * 45 - 20 : 0;

  // 1. 그림자
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.beginPath();
  ctx.ellipse(0, 14, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. 다리 (갑옷)
  ctx.fillStyle = armorDark;
  if (facing === "up") {
    ctx.fillRect(-5, 6 - walkBob, 4, 8);
    ctx.fillRect(1, 6 - walkBob, 4, 8);
  } else {
    ctx.fillRect(-5 + legOffset, 6 - walkBob, 4, 8);
    ctx.fillRect(1 - legOffset, 6 - walkBob, 4, 8);
  }

  // 3. 몸통 (갑옷)
  ctx.fillStyle = armorColor;
  ctx.fillRect(-7, -6 - walkBob, 14, 14);

  // 갑옷 하이라이트
  ctx.fillStyle = armorLight;
  ctx.fillRect(-7, -6 - walkBob, 3, 14);

  // 갑옷 그림자
  ctx.fillStyle = armorDark;
  ctx.fillRect(4, -6 - walkBob, 3, 14);

  // 4. 방패 (왼팔/오른팔에 따라)
  if (facing !== "up") {
    ctx.save();
    ctx.translate(-10, 0 - walkBob);

    // 방패 본체
    ctx.fillStyle = shieldColor;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(6, -4);
    ctx.lineTo(6, 6);
    ctx.lineTo(0, 10);
    ctx.lineTo(-6, 6);
    ctx.lineTo(-6, -4);
    ctx.closePath();
    ctx.fill();

    // 방패 장식
    ctx.fillStyle = "#f1c40f";
    ctx.beginPath();
    ctx.arc(0, 2, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // 5. 검 (공격 애니메이션)
  ctx.save();
  ctx.translate(10, -2 - walkBob);
  ctx.rotate((attackSwing * Math.PI) / 180);

  // 검 손잡이
  ctx.fillStyle = "#8b4513";
  ctx.fillRect(-2, -2, 4, 6);

  // 검날
  ctx.fillStyle = swordColor;
  ctx.fillRect(-2, -18, 4, 16);

  // 검날 하이라이트
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(-1, -16, 2, 12);

  // 가드
  ctx.fillStyle = "#ffd700";
  ctx.fillRect(-4, -2, 8, 2);

  ctx.restore();

  // 6. 머리/헬멧
  ctx.save();
  ctx.translate(0, -12 - walkBob);

  // 헬멧 본체
  ctx.fillStyle = armorColor;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();

  // 헬멧 하이라이트
  ctx.fillStyle = armorLight;
  ctx.beginPath();
  ctx.arc(-2, -2, 4, 0, Math.PI * 2);
  ctx.fill();

  // 페이스가드 / 얼굴
  if (facing === "down" || facing === "left" || facing === "right") {
    // T자형 페이스가드
    ctx.fillStyle = armorDark;
    ctx.fillRect(-1, -3, 2, 8);
    ctx.fillRect(-4, -1, 8, 2);

    // 눈 (살아있을 때만)
    if (state !== "dead") {
      ctx.fillStyle = skinColor;
      ctx.fillRect(-4, 1, 3, 3);
      ctx.fillRect(1, 1, 3, 3);

      ctx.fillStyle = "#000000";
      ctx.fillRect(-3, 2, 2, 2);
      ctx.fillRect(2, 2, 2, 2);
    } else {
      // X 눈
      ctx.strokeStyle = "#333";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-4, 1);
      ctx.lineTo(-1, 4);
      ctx.moveTo(-1, 1);
      ctx.lineTo(-4, 4);
      ctx.moveTo(1, 1);
      ctx.lineTo(4, 4);
      ctx.moveTo(4, 1);
      ctx.lineTo(1, 4);
      ctx.stroke();
    }
  }

  // 뒤에서 볼 때
  if (facing === "up") {
    ctx.fillStyle = armorDark;
    ctx.fillRect(-5, 2, 10, 4);
  }

  ctx.restore();

  ctx.restore();

  // 7. HP 바 (살아있을 때만)
  if (state !== "dead") {
    const barWidth = 24;
    const barHeight = 3;
    const barX = x - barWidth / 2;
    const barY = y - 24;

    ctx.fillStyle = "#333333";
    ctx.fillRect(barX - 1, barY - 1, barWidth + 2, barHeight + 2);

    const hpColor = hpRatio > 0.3 ? "#22c55e" : "#ef4444";
    ctx.fillStyle = hpColor;
    ctx.fillRect(barX, barY, barWidth * hpRatio, barHeight);
  }
}

/**
 * STABILITY 타워 (안정형) - 얼음 성채 스타일
 * - 새 팔레트 적용
 * - 레벨별 결정체 추가
 */
export function drawTowerStabilityFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number = 1,
  level: number = 1
): void {
  const p = TOWER_PALETTE.STABILITY;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 1. 얼음 오라 (레벨에 따라 강해짐)
  const auraRadius = 18 + level * 2;
  const auraAlpha = 0.12 + level * 0.03;
  const gradient = ctx.createRadialGradient(0, 0, 5, 0, 0, auraRadius);
  gradient.addColorStop(0, `rgba(138, 192, 232, ${auraAlpha})`);
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
  ctx.fill();

  // 2. 돌 기반
  ctx.fillStyle = "#5a6a7a";
  ctx.fillRect(-10, 0, 20, 12);
  ctx.fillStyle = "#4a5a6a";
  ctx.fillRect(-10, 10, 20, 2);
  // 돌 하이라이트
  ctx.fillStyle = "#6a7a8a";
  ctx.fillRect(-10, 0, 20, 2);

  // 3. 타워 본체 (얼음 블록)
  ctx.fillStyle = p.primary;
  ctx.fillRect(-8, -16, 16, 18);

  // 왼쪽 하이라이트
  ctx.fillStyle = p.secondary;
  ctx.fillRect(-8, -16, 4, 18);

  // 오른쪽 그림자
  ctx.fillStyle = p.dark;
  ctx.fillRect(4, -16, 4, 18);

  // 얼음 질감 (디더링)
  ctx.fillStyle = p.accent;
  for (let py = -14; py < 0; py += 3) {
    for (let px = -6; px < 6; px += 3) {
      if ((px + py) % 6 === 0) {
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }

  // 4. 지붕 (뾰족한 얼음)
  ctx.fillStyle = p.secondary;
  ctx.beginPath();
  ctx.moveTo(-12, -16);
  ctx.lineTo(0, -28);
  ctx.lineTo(12, -16);
  ctx.closePath();
  ctx.fill();

  // 지붕 하이라이트 (왼쪽)
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.moveTo(-10, -16);
  ctx.lineTo(0, -26);
  ctx.lineTo(0, -16);
  ctx.closePath();
  ctx.fill();

  // 5. 방패 문양 (어두운 배경)
  ctx.fillStyle = p.dark;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(4, -8);
  ctx.lineTo(4, -2);
  ctx.lineTo(0, 2);
  ctx.lineTo(-4, -2);
  ctx.lineTo(-4, -8);
  ctx.closePath();
  ctx.fill();

  // 방패 내부 십자 (밝은 색)
  ctx.fillStyle = p.accent;
  ctx.fillRect(-1, -10, 2, 10);
  ctx.fillRect(-3, -6, 6, 2);

  // 6. 레벨별 결정체
  if (level >= 2) {
    ctx.fillStyle = p.accent;
    // 좌우 작은 결정
    ctx.fillRect(-14, -10, 3, 6);
    ctx.fillRect(11, -10, 3, 6);
  }
  if (level >= 3) {
    // 상단 빛나는 결정
    ctx.fillStyle = "#ffffff";
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(2, -28);
    ctx.lineTo(0, -26);
    ctx.lineTo(-2, -28);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

/**
 * GROWTH 타워 (성장형) - 생명의 나무 스타일
 * - 새 팔레트 적용
 * - 레벨별 잎/꽃 추가
 */
export function drawTowerGrowthFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number = 1,
  level: number = 1,
  stacks: number = 0
): void {
  const p = TOWER_PALETTE.GROWTH;
  const treePalette = PIXEL_ART_PALETTE.tree;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 1. 스택에 따른 발광 효과
  if (stacks > 0) {
    const stackAlpha = Math.min(0.35, stacks * 0.012);
    const gradient = ctx.createRadialGradient(0, 0, 4, 0, 0, 24);
    gradient.addColorStop(0, `rgba(138, 202, 106, ${stackAlpha})`);
    gradient.addColorStop(1, "transparent");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. 나무 줄기
  ctx.fillStyle = treePalette.trunk;
  ctx.fillRect(-5, -4, 10, 16);

  // 줄기 하이라이트 (왼쪽)
  ctx.fillStyle = treePalette.trunkLight;
  ctx.fillRect(-5, -4, 3, 16);

  // 줄기 그림자 (오른쪽)
  ctx.fillStyle = treePalette.trunkDark;
  ctx.fillRect(2, -4, 3, 16);

  // 나무결
  ctx.fillStyle = treePalette.trunkDark;
  ctx.fillRect(-2, 0, 4, 1);
  ctx.fillRect(-3, 6, 6, 1);

  // 3. 덩굴 (레벨에 따라 성장)
  ctx.strokeStyle = p.primary;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-5, 8);
  ctx.quadraticCurveTo(-10, 0, -6, -6);
  ctx.stroke();

  if (level >= 2) {
    ctx.beginPath();
    ctx.moveTo(5, 8);
    ctx.quadraticCurveTo(10, -2, 6, -10);
    ctx.stroke();
  }

  // 4. 나뭇잎 왕관 (레이어)
  const leafLayers = [
    { ox: -6, oy: -8, r: 7 },
    { ox: 6, oy: -8, r: 7 },
    { ox: 0, oy: -12, r: 8 },
  ];

  if (level >= 2) {
    leafLayers.push({ ox: -4, oy: -16, r: 5 });
    leafLayers.push({ ox: 4, oy: -16, r: 5 });
  }
  if (level >= 3) {
    leafLayers.push({ ox: 0, oy: -20, r: 6 });
  }

  // 그림자 레이어
  for (const ll of leafLayers) {
    ctx.fillStyle = p.dark;
    drawPixelCircle(ctx, ll.ox, ll.oy + 1, ll.r);
  }

  // 메인 레이어
  for (const ll of leafLayers) {
    ctx.fillStyle = p.primary;
    drawPixelCircle(ctx, ll.ox, ll.oy, ll.r);
  }

  // 하이라이트 레이어
  for (const ll of leafLayers) {
    ctx.fillStyle = p.secondary;
    drawPixelCircle(ctx, ll.ox - 1, ll.oy - 1, Math.floor(ll.r * 0.4));
  }

  // 5. 꽃 (레벨 3+)
  if (level >= 3) {
    const flowerPositions = [
      { ox: -8, oy: -12 },
      { ox: 8, oy: -10 },
      { ox: 0, oy: -22 },
    ];
    for (const fp of flowerPositions) {
      ctx.fillStyle = PIXEL_ART_PALETTE.flower.yellow;
      ctx.fillRect(fp.ox - 1, fp.oy - 1, 3, 3);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(fp.ox, fp.oy, 1, 1);
    }
  }

  // 6. 스택 카운터
  if (stacks > 0) {
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = p.dark;
    ctx.lineWidth = 2;
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeText(`+${stacks}`, 0, 18);
    ctx.fillText(`+${stacks}`, 0, 18);
  }

  ctx.restore();
}

/**
 * AGGRESSIVE 타워 (공격형) - 화염 기둥 스타일
 * - 새 팔레트 적용
 * - 균열/글로우 효과 강화
 */
export function drawTowerAggressiveFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number = 1,
  level: number = 1
): void {
  const p = TOWER_PALETTE.AGGRESSIVE;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 1. 화염 글로우 (애니메이션 flickering)
  const time = Date.now() / 200;
  const flicker = 0.7 + Math.sin(time) * 0.3;
  const glowRadius = 16 + level * 2;
  const gradient = ctx.createRadialGradient(0, -6, 4, 0, -6, glowRadius);
  gradient.addColorStop(0, `rgba(240, 160, 80, ${0.4 * flicker})`);
  gradient.addColorStop(0.5, `rgba(192, 96, 48, ${0.2 * flicker})`);
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, -6, glowRadius, 0, Math.PI * 2);
  ctx.fill();

  // 2. 어두운 기둥 (용암석)
  ctx.fillStyle = "#2D1F1F";
  ctx.fillRect(-8, -4, 16, 16);

  // 기둥 하이라이트 (왼쪽)
  ctx.fillStyle = "#3D2F2F";
  ctx.fillRect(-8, -4, 3, 16);

  // 3. 균열 (용암 빛) - 픽셀 스타일
  ctx.fillStyle = p.primary;
  // 왼쪽 균열
  ctx.fillRect(-6, -2, 1, 8);
  ctx.fillRect(-5, 2, 2, 1);
  ctx.fillRect(-4, 6, 1, 4);
  // 오른쪽 균열
  ctx.fillRect(5, 0, 1, 6);
  ctx.fillRect(3, 4, 2, 1);

  // 레벨별 추가 균열
  if (level >= 2) {
    ctx.fillRect(-2, -2, 1, 10);
    ctx.fillRect(1, 0, 1, 8);
  }
  if (level >= 3) {
    ctx.fillStyle = p.accent;
    ctx.fillRect(0, 2, 1, 6);
  }

  // 4. 화염 상단 (다층 레이어)
  // 외곽 화염 (어두운 주황)
  const flameHeight = 12 + level * 2;
  ctx.fillStyle = p.primary;
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.lineTo(-6, -4 - flameHeight);
  ctx.lineTo(-2, -8);
  ctx.lineTo(0, -4 - flameHeight - 2);
  ctx.lineTo(2, -8);
  ctx.lineTo(6, -4 - flameHeight);
  ctx.lineTo(10, -4);
  ctx.closePath();
  ctx.fill();

  // 중간 화염 (밝은 주황)
  ctx.fillStyle = p.secondary;
  ctx.beginPath();
  ctx.moveTo(-6, -4);
  ctx.lineTo(-4, -4 - flameHeight * 0.7);
  ctx.lineTo(-1, -6);
  ctx.lineTo(0, -4 - flameHeight * 0.8);
  ctx.lineTo(1, -6);
  ctx.lineTo(4, -4 - flameHeight * 0.7);
  ctx.lineTo(6, -4);
  ctx.closePath();
  ctx.fill();

  // 코어 화염 (노랑)
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.moveTo(-3, -4);
  ctx.lineTo(-1, -10);
  ctx.lineTo(0, -6);
  ctx.lineTo(1, -10);
  ctx.lineTo(3, -4);
  ctx.closePath();
  ctx.fill();

  // 5. 경고 표시
  ctx.fillStyle = "#EF4444";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(4, 8);
  ctx.lineTo(-4, 8);
  ctx.closePath();
  ctx.fill();

  // 느낌표
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(-1, 2, 2, 3);
  ctx.fillRect(-1, 6, 2, 1);

  // 6. 레벨 표시 (상단 스파크)
  if (level > 1) {
    ctx.fillStyle = "#ffffff";
    ctx.globalAlpha = 0.5 + level * 0.1;
    const sparkY = -4 - flameHeight - 2;
    ctx.fillRect(-1, sparkY, 2, 2);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

/**
 * STABILITY 발사체 (얼음 파편) - 하늘색
 */
export function drawProjectileStabilityFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // 얼음 코어
  ctx.fillStyle = "#87CEEB";
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.lineTo(0, -4);
  ctx.lineTo(-6, 0);
  ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fill();

  // 얼음 하이라이트
  ctx.fillStyle = "#E0F2FE";
  ctx.beginPath();
  ctx.moveTo(6, 0);
  ctx.lineTo(0, -2);
  ctx.lineTo(-2, 0);
  ctx.lineTo(0, 2);
  ctx.closePath();
  ctx.fill();

  // 얼음 파편
  ctx.fillStyle = "#3B82F6";
  ctx.fillRect(-8, -1, 3, 2);
  ctx.fillRect(-6, -3, 2, 2);
  ctx.fillRect(-6, 1, 2, 2);

  ctx.restore();
}

/**
 * GROWTH 발사체 (씨앗/잎) - 초록색
 */
export function drawProjectileGrowthFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // 씨앗 본체
  ctx.fillStyle = "#10B981";
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // 씨앗 하이라이트
  ctx.fillStyle = "#34D399";
  ctx.beginPath();
  ctx.ellipse(-1, -1, 3, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // 꼬리 잎
  ctx.fillStyle = "#059669";
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.quadraticCurveTo(-10, -3, -12, 0);
  ctx.quadraticCurveTo(-10, 3, -6, 0);
  ctx.fill();

  ctx.restore();
}

/**
 * AGGRESSIVE 발사체 (화염구) - 주황색 (크리 시 빨강+스파클)
 */
export function drawProjectileAggressiveFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  isCrit: boolean = false
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // 크리티컬 글로우
  if (isCrit) {
    const gradient = ctx.createRadialGradient(0, 0, 2, 0, 0, 12);
    gradient.addColorStop(0, "rgba(255, 255, 255, 0.6)");
    gradient.addColorStop(0.5, "rgba(239, 68, 68, 0.4)");
    gradient.addColorStop(1, "transparent");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // 화염 꼬리
  ctx.fillStyle = isCrit ? "#EF4444" : "#F97316";
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(-10, -4);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-10, 4);
  ctx.closePath();
  ctx.fill();

  // 화염구 본체
  ctx.fillStyle = isCrit ? "#EF4444" : "#F97316";
  ctx.beginPath();
  ctx.arc(2, 0, 5, 0, Math.PI * 2);
  ctx.fill();

  // 화염구 코어
  ctx.fillStyle = "#FBBF24";
  ctx.beginPath();
  ctx.arc(2, 0, 3, 0, Math.PI * 2);
  ctx.fill();

  // 크리티컬 스파클
  if (isCrit) {
    ctx.fillStyle = "#FFFFFF";
    const time = Date.now() / 100;
    for (let i = 0; i < 4; i++) {
      const sparkAngle = time + i * 1.57;
      const sx = Math.cos(sparkAngle) * 7;
      const sy = Math.sin(sparkAngle) * 7;
      ctx.fillRect(sx - 1, sy - 1, 2, 2);
    }
  }

  ctx.restore();
}

export const TILE_SIZE_CONST = TILE_SIZE;
