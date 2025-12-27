/**
 * Sprite Generator - 32x32 픽셀 스타일 스프라이트 PNG 생성
 *
 * Usage: node scripts/generate-sprites.js
 */

const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const TILE_SIZE = 32;

// 출력 디렉토리
const SPRITES_DIR = path.join(__dirname, '..', 'public', 'sprites');

// 디렉토리 생성
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// PNG 저장
function saveCanvas(canvas, filepath) {
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(filepath, buffer);
  console.log(`Created: ${filepath}`);
}

// ============================================
// GRASS TILES (3 variations)
// ============================================
function drawGrassTile(variation = 0) {
  const canvas = createCanvas(TILE_SIZE, TILE_SIZE);
  const ctx = canvas.getContext('2d');

  // 베이스 색상
  const baseColors = ['#4a7c23', '#3d6b1e', '#5a8c2a'];
  ctx.fillStyle = baseColors[variation];
  ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);

  // 풀 텍스처 (작은 점들)
  const grassColors = ['#5a9030', '#3a6a18', '#6aa038', '#4a7820'];

  for (let i = 0; i < 20; i++) {
    const x = Math.floor(Math.random() * TILE_SIZE);
    const y = Math.floor(Math.random() * TILE_SIZE);
    ctx.fillStyle = grassColors[Math.floor(Math.random() * grassColors.length)];
    ctx.fillRect(x, y, 2, 2);
  }

  // 밝은 하이라이트
  for (let i = 0; i < 8; i++) {
    const x = Math.floor(Math.random() * TILE_SIZE);
    const y = Math.floor(Math.random() * TILE_SIZE);
    ctx.fillStyle = '#7ab048';
    ctx.fillRect(x, y, 1, 1);
  }

  // 어두운 그림자
  for (let i = 0; i < 5; i++) {
    const x = Math.floor(Math.random() * TILE_SIZE);
    const y = Math.floor(Math.random() * TILE_SIZE);
    ctx.fillStyle = '#2a5a10';
    ctx.fillRect(x, y, 1, 1);
  }

  return canvas;
}

// ============================================
// DIRT TILE
// ============================================
function drawDirtTile() {
  const canvas = createCanvas(TILE_SIZE, TILE_SIZE);
  const ctx = canvas.getContext('2d');

  // 베이스 흙 색상
  ctx.fillStyle = '#8b6914';
  ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);

  // 흙 텍스처
  const dirtColors = ['#9a7520', '#7a5a10', '#a88530', '#6a4a08'];

  for (let i = 0; i < 25; i++) {
    const x = Math.floor(Math.random() * TILE_SIZE);
    const y = Math.floor(Math.random() * TILE_SIZE);
    ctx.fillStyle = dirtColors[Math.floor(Math.random() * dirtColors.length)];
    ctx.fillRect(x, y, 2, 2);
  }

  // 작은 돌멩이
  for (let i = 0; i < 3; i++) {
    const x = Math.floor(Math.random() * (TILE_SIZE - 4)) + 2;
    const y = Math.floor(Math.random() * (TILE_SIZE - 4)) + 2;
    ctx.fillStyle = '#666';
    ctx.fillRect(x, y, 3, 2);
    ctx.fillStyle = '#888';
    ctx.fillRect(x, y, 2, 1);
  }

  return canvas;
}

// ============================================
// TREE (2 variations)
// ============================================
function drawTree(variation = 0) {
  const canvas = createCanvas(TILE_SIZE, 48); // 나무는 더 크게
  const ctx = canvas.getContext('2d');

  const trunkX = TILE_SIZE / 2;
  const trunkWidth = 8;
  const trunkHeight = 20;

  // 나무 줄기
  ctx.fillStyle = '#5c4033';
  ctx.fillRect(trunkX - trunkWidth / 2, 28, trunkWidth, trunkHeight);

  // 줄기 하이라이트
  ctx.fillStyle = '#6d4c3d';
  ctx.fillRect(trunkX - trunkWidth / 2, 28, 2, trunkHeight);

  // 줄기 그림자
  ctx.fillStyle = '#4a3328';
  ctx.fillRect(trunkX + trunkWidth / 2 - 2, 28, 2, trunkHeight);

  // 나무잎 (variation에 따라 다른 모양)
  if (variation === 0) {
    // 둥근 형태
    const leafColors = ['#2d5a1e', '#3a7025', '#4a8030'];

    // 레이어 1 (뒤)
    ctx.fillStyle = leafColors[0];
    drawPixelCircle(ctx, 16, 18, 14);

    // 레이어 2 (중간)
    ctx.fillStyle = leafColors[1];
    drawPixelCircle(ctx, 16, 16, 12);

    // 레이어 3 (앞)
    ctx.fillStyle = leafColors[2];
    drawPixelCircle(ctx, 16, 14, 10);

    // 하이라이트
    ctx.fillStyle = '#5a9038';
    drawPixelCircle(ctx, 12, 10, 5);
  } else {
    // 삼각형 형태 (소나무 스타일)
    const leafColors = ['#1a4a15', '#2a5a20', '#3a6a28'];

    // 레이어 1
    ctx.fillStyle = leafColors[0];
    drawPixelTriangle(ctx, 16, 4, 28, 28);

    // 레이어 2
    ctx.fillStyle = leafColors[1];
    drawPixelTriangle(ctx, 16, 6, 24, 24);

    // 레이어 3
    ctx.fillStyle = leafColors[2];
    drawPixelTriangle(ctx, 16, 8, 20, 20);

    // 하이라이트
    ctx.fillStyle = '#4a7830';
    drawPixelTriangle(ctx, 14, 10, 8, 10);
  }

  return canvas;
}

function drawPixelCircle(ctx, cx, cy, radius) {
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      if (x * x + y * y <= radius * radius) {
        ctx.fillRect(cx + x, cy + y, 1, 1);
      }
    }
  }
}

function drawPixelTriangle(ctx, cx, top, width, height) {
  for (let y = 0; y < height; y++) {
    const rowWidth = Math.floor((y / height) * width);
    const startX = cx - rowWidth / 2;
    for (let x = 0; x < rowWidth; x++) {
      ctx.fillRect(Math.floor(startX + x), top + y, 1, 1);
    }
  }
}

// ============================================
// ROCK
// ============================================
function drawRock() {
  const canvas = createCanvas(TILE_SIZE, TILE_SIZE);
  const ctx = canvas.getContext('2d');

  // 바위 베이스
  ctx.fillStyle = '#666';

  // 메인 바위 형태
  ctx.beginPath();
  ctx.moveTo(6, 28);
  ctx.lineTo(4, 20);
  ctx.lineTo(8, 12);
  ctx.lineTo(16, 8);
  ctx.lineTo(24, 10);
  ctx.lineTo(28, 18);
  ctx.lineTo(26, 28);
  ctx.closePath();
  ctx.fill();

  // 하이라이트
  ctx.fillStyle = '#888';
  ctx.beginPath();
  ctx.moveTo(8, 24);
  ctx.lineTo(6, 18);
  ctx.lineTo(10, 12);
  ctx.lineTo(16, 10);
  ctx.lineTo(12, 16);
  ctx.lineTo(10, 22);
  ctx.closePath();
  ctx.fill();

  // 그림자
  ctx.fillStyle = '#444';
  ctx.beginPath();
  ctx.moveTo(22, 12);
  ctx.lineTo(26, 16);
  ctx.lineTo(26, 24);
  ctx.lineTo(22, 26);
  ctx.lineTo(24, 20);
  ctx.closePath();
  ctx.fill();

  // 픽셀 디테일
  ctx.fillStyle = '#777';
  ctx.fillRect(12, 14, 2, 2);
  ctx.fillRect(18, 16, 2, 2);
  ctx.fillRect(14, 20, 2, 2);

  return canvas;
}

// ============================================
// BUSH
// ============================================
function drawBush() {
  const canvas = createCanvas(TILE_SIZE, TILE_SIZE);
  const ctx = canvas.getContext('2d');

  // 덤불 베이스
  ctx.fillStyle = '#2a5a18';
  drawPixelCircle(ctx, 16, 20, 12);

  // 중간 레이어
  ctx.fillStyle = '#3a6a25';
  drawPixelCircle(ctx, 14, 18, 9);
  drawPixelCircle(ctx, 20, 19, 8);

  // 밝은 레이어
  ctx.fillStyle = '#4a7a30';
  drawPixelCircle(ctx, 12, 16, 6);
  drawPixelCircle(ctx, 20, 17, 5);

  // 하이라이트
  ctx.fillStyle = '#5a8a38';
  drawPixelCircle(ctx, 10, 14, 3);
  drawPixelCircle(ctx, 18, 15, 2);

  return canvas;
}

// ============================================
// FLOWER
// ============================================
function drawFlower() {
  const canvas = createCanvas(TILE_SIZE, TILE_SIZE);
  const ctx = canvas.getContext('2d');

  // 줄기
  ctx.fillStyle = '#3a6a20';
  ctx.fillRect(15, 18, 2, 12);

  // 잎
  ctx.fillStyle = '#4a7a28';
  ctx.fillRect(12, 22, 4, 2);
  ctx.fillRect(16, 24, 4, 2);

  // 꽃잎 (빨간색/분홍색)
  const petalColor = '#e05080';
  ctx.fillStyle = petalColor;

  // 5개 꽃잎
  drawPixelCircle(ctx, 16, 10, 4); // 위
  drawPixelCircle(ctx, 12, 14, 4); // 왼쪽
  drawPixelCircle(ctx, 20, 14, 4); // 오른쪽
  drawPixelCircle(ctx, 13, 18, 3); // 왼쪽 아래
  drawPixelCircle(ctx, 19, 18, 3); // 오른쪽 아래

  // 꽃 중심
  ctx.fillStyle = '#ffcc00';
  drawPixelCircle(ctx, 16, 14, 3);

  // 중심 하이라이트
  ctx.fillStyle = '#ffee66';
  ctx.fillRect(15, 13, 2, 2);

  return canvas;
}

// ============================================
// TOWER (Archer)
// ============================================
function drawTowerArcher() {
  const canvas = createCanvas(48, 64); // 타워는 더 크게
  const ctx = canvas.getContext('2d');

  const baseX = 24;
  const baseY = 56;

  // 기초
  ctx.fillStyle = '#555';
  ctx.fillRect(baseX - 20, baseY - 8, 40, 12);
  ctx.fillStyle = '#666';
  ctx.fillRect(baseX - 18, baseY - 6, 36, 8);

  // 타워 몸체
  ctx.fillStyle = '#8b7355';
  ctx.fillRect(baseX - 14, baseY - 48, 28, 44);

  // 몸체 하이라이트
  ctx.fillStyle = '#9b8365';
  ctx.fillRect(baseX - 14, baseY - 48, 6, 44);

  // 몸체 그림자
  ctx.fillStyle = '#7b6345';
  ctx.fillRect(baseX + 8, baseY - 48, 6, 44);

  // 창문
  ctx.fillStyle = '#222';
  ctx.fillRect(baseX - 6, baseY - 40, 12, 16);
  ctx.fillStyle = '#4488cc';
  ctx.fillRect(baseX - 4, baseY - 38, 8, 12);

  // 지붕
  ctx.fillStyle = '#cc4444';
  for (let i = 0; i < 12; i++) {
    const width = 28 - i * 2;
    ctx.fillRect(baseX - width / 2, baseY - 48 - 4 - i, width, 1);
  }

  // 지붕 하이라이트
  ctx.fillStyle = '#dd5555';
  for (let i = 0; i < 12; i++) {
    const width = 28 - i * 2;
    ctx.fillRect(baseX - width / 2, baseY - 48 - 4 - i, 3, 1);
  }

  // 깃발
  ctx.fillStyle = '#ffcc00';
  ctx.fillRect(baseX, baseY - 64, 2, 12);
  ctx.fillStyle = '#ff6600';
  ctx.fillRect(baseX + 2, baseY - 64, 10, 6);
  ctx.fillStyle = '#ff8833';
  ctx.fillRect(baseX + 2, baseY - 64, 10, 2);

  return canvas;
}

// ============================================
// ARROW
// ============================================
function drawArrow() {
  const canvas = createCanvas(16, 16);
  const ctx = canvas.getContext('2d');

  // 화살 몸체 (대각선)
  ctx.fillStyle = '#8b6914';
  ctx.fillRect(4, 4, 8, 2);

  // 화살촉
  ctx.fillStyle = '#888';
  ctx.beginPath();
  ctx.moveTo(12, 5);
  ctx.lineTo(16, 5);
  ctx.lineTo(12, 2);
  ctx.lineTo(12, 8);
  ctx.closePath();
  ctx.fill();

  // 화살 깃
  ctx.fillStyle = '#cc4444';
  ctx.fillRect(2, 3, 3, 1);
  ctx.fillRect(2, 6, 3, 1);
  ctx.fillStyle = '#aa3333';
  ctx.fillRect(0, 4, 3, 2);

  return canvas;
}

// ============================================
// MAIN
// ============================================
async function main() {
  console.log('Generating pixel sprites...\n');

  // 디렉토리 생성
  ensureDir(path.join(SPRITES_DIR, 'tiles'));
  ensureDir(path.join(SPRITES_DIR, 'deco'));
  ensureDir(path.join(SPRITES_DIR, 'towers'));
  ensureDir(path.join(SPRITES_DIR, 'projectiles'));

  // 잔디 타일 (3종)
  for (let i = 0; i < 3; i++) {
    const canvas = drawGrassTile(i);
    saveCanvas(canvas, path.join(SPRITES_DIR, 'tiles', `grass_${i}.png`));
  }

  // 흙 타일
  saveCanvas(drawDirtTile(), path.join(SPRITES_DIR, 'tiles', 'dirt_0.png'));

  // 나무 (2종)
  for (let i = 0; i < 2; i++) {
    const canvas = drawTree(i);
    saveCanvas(canvas, path.join(SPRITES_DIR, 'deco', `tree_${i}.png`));
  }

  // 바위
  saveCanvas(drawRock(), path.join(SPRITES_DIR, 'deco', 'rock_0.png'));

  // 덤불
  saveCanvas(drawBush(), path.join(SPRITES_DIR, 'deco', 'bush_0.png'));

  // 꽃
  saveCanvas(drawFlower(), path.join(SPRITES_DIR, 'deco', 'flower_0.png'));

  // 아처 타워
  saveCanvas(drawTowerArcher(), path.join(SPRITES_DIR, 'towers', 'tower_archer_0.png'));

  // 화살
  saveCanvas(drawArrow(), path.join(SPRITES_DIR, 'projectiles', 'arrow_0.png'));

  console.log('\nAll sprites generated successfully!');
}

main().catch(console.error);
