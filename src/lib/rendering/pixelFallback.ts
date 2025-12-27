/**
 * Pixel Fallback Renderer - 스프라이트 없을 때 픽셀풍 도형 렌더링
 *
 * 90년대 RPG 감성의 픽셀 아트 스타일 fallback
 * - 리소스 없이도 게임 동작 보장
 * - 오리지널 픽셀 디자인
 */

const TILE_SIZE = 32;

/**
 * 잔디 타일 그리기 (fallback)
 */
export function drawGrassTileFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  variation: number = 0
): void {
  // 기본 잔디 색
  const baseColors = ["#2d5a27", "#3d6b32", "#2f5f29"];
  const baseColor = baseColors[variation % 3];

  // 베이스
  ctx.fillStyle = baseColor;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

  // 밝은 점 (풀잎 하이라이트)
  ctx.fillStyle = "#4a8f42";
  const seed = (x * 7 + y * 13 + variation * 23) % 1000;

  // 시드 기반 랜덤 풀잎 점
  for (let i = 0; i < 4; i++) {
    const px = ((seed + i * 127) % 28) + 2;
    const py = ((seed + i * 89) % 28) + 2;
    ctx.fillRect(x + px, y + py, 2, 2);
  }

  // 어두운 점 (그림자)
  ctx.fillStyle = "#1f4a1a";
  for (let i = 0; i < 2; i++) {
    const px = ((seed + i * 173 + 50) % 28) + 2;
    const py = ((seed + i * 61 + 30) % 28) + 2;
    ctx.fillRect(x + px, y + py, 2, 2);
  }

  // variation 2: 더 밝은 잔디
  if (variation === 2) {
    ctx.fillStyle = "#5fa055";
    const px = ((seed + 200) % 24) + 4;
    const py = ((seed + 150) % 24) + 4;
    ctx.fillRect(x + px, y + py, 3, 3);
  }
}

/**
 * 흙길 타일 그리기 (fallback)
 */
export function drawDirtTileFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number
): void {
  // 베이스 흙 색
  ctx.fillStyle = "#8B7355";
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

  // 밝은 점 (자갈)
  const seed = (x * 11 + y * 17) % 1000;
  ctx.fillStyle = "#a8916d";
  for (let i = 0; i < 5; i++) {
    const px = ((seed + i * 97) % 28) + 2;
    const py = ((seed + i * 113) % 28) + 2;
    const size = ((seed + i * 31) % 2) + 2;
    ctx.fillRect(x + px, y + py, size, size);
  }

  // 어두운 점 (그림자/틈)
  ctx.fillStyle = "#6b5a45";
  for (let i = 0; i < 3; i++) {
    const px = ((seed + i * 67 + 100) % 28) + 2;
    const py = ((seed + i * 83 + 50) % 28) + 2;
    ctx.fillRect(x + px, y + py, 2, 1);
  }
}

/**
 * 나무 그리기 (fallback) - 32x48 크기 (타일 1.5배 높이)
 */
export function drawTreeFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  variation: number = 0
): void {
  const treeColors = variation === 0
    ? { trunk: "#5c4033", leaves: "#2d7a2d", highlight: "#3d9a3d" }
    : { trunk: "#6b4423", leaves: "#3d6b32", highlight: "#4d8b42" };

  // 줄기 (갈색)
  ctx.fillStyle = treeColors.trunk;
  ctx.fillRect(x + 12, y + 28, 8, 16);

  // 줄기 하이라이트
  ctx.fillStyle = "#7d5a43";
  ctx.fillRect(x + 12, y + 28, 2, 16);

  // 나뭇잎 원형들
  ctx.fillStyle = treeColors.leaves;

  // 하단 잎
  ctx.beginPath();
  ctx.arc(x + 16, y + 22, 12, 0, Math.PI * 2);
  ctx.fill();

  // 좌측 잎
  ctx.beginPath();
  ctx.arc(x + 10, y + 14, 8, 0, Math.PI * 2);
  ctx.fill();

  // 우측 잎
  ctx.beginPath();
  ctx.arc(x + 22, y + 14, 8, 0, Math.PI * 2);
  ctx.fill();

  // 상단 잎
  ctx.beginPath();
  ctx.arc(x + 16, y + 8, 7, 0, Math.PI * 2);
  ctx.fill();

  // 하이라이트
  ctx.fillStyle = treeColors.highlight;
  ctx.beginPath();
  ctx.arc(x + 13, y + 10, 4, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * 바위 그리기 (fallback)
 */
export function drawRockFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number
): void {
  // 바위 베이스 (회색)
  ctx.fillStyle = "#6b6b6b";

  // 바위 형태 (다각형)
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 28);
  ctx.lineTo(x + 2, y + 20);
  ctx.lineTo(x + 6, y + 12);
  ctx.lineTo(x + 14, y + 8);
  ctx.lineTo(x + 24, y + 10);
  ctx.lineTo(x + 28, y + 18);
  ctx.lineTo(x + 26, y + 28);
  ctx.closePath();
  ctx.fill();

  // 하이라이트 (왼쪽 상단)
  ctx.fillStyle = "#8a8a8a";
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 12);
  ctx.lineTo(x + 14, y + 8);
  ctx.lineTo(x + 18, y + 14);
  ctx.lineTo(x + 10, y + 16);
  ctx.closePath();
  ctx.fill();

  // 그림자 (오른쪽 하단)
  ctx.fillStyle = "#4a4a4a";
  ctx.beginPath();
  ctx.moveTo(x + 24, y + 10);
  ctx.lineTo(x + 28, y + 18);
  ctx.lineTo(x + 26, y + 28);
  ctx.lineTo(x + 20, y + 24);
  ctx.lineTo(x + 22, y + 16);
  ctx.closePath();
  ctx.fill();
}

/**
 * 덤불 그리기 (fallback)
 */
export function drawBushFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number
): void {
  const bushColor = "#3d6b32";
  const highlight = "#4d8b42";
  const shadow = "#2d5a27";

  // 덤불 베이스
  ctx.fillStyle = bushColor;

  // 좌측 둥근 부분
  ctx.beginPath();
  ctx.arc(x + 10, y + 22, 8, 0, Math.PI * 2);
  ctx.fill();

  // 중앙 둥근 부분
  ctx.beginPath();
  ctx.arc(x + 16, y + 18, 10, 0, Math.PI * 2);
  ctx.fill();

  // 우측 둥근 부분
  ctx.beginPath();
  ctx.arc(x + 22, y + 22, 7, 0, Math.PI * 2);
  ctx.fill();

  // 하이라이트
  ctx.fillStyle = highlight;
  ctx.beginPath();
  ctx.arc(x + 14, y + 14, 4, 0, Math.PI * 2);
  ctx.fill();

  // 그림자
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.arc(x + 20, y + 24, 3, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * 꽃 그리기 (fallback)
 */
export function drawFlowerFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number
): void {
  // 줄기
  ctx.fillStyle = "#3d6b32";
  ctx.fillRect(x + 15, y + 18, 2, 10);

  // 잎
  ctx.beginPath();
  ctx.ellipse(x + 12, y + 24, 4, 2, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // 꽃잎들 (노란색)
  ctx.fillStyle = "#f4d03f";
  const petalOffsets = [
    [0, -5], [5, 0], [0, 5], [-5, 0],
    [3, -3], [3, 3], [-3, 3], [-3, -3],
  ];

  for (const [ox, oy] of petalOffsets) {
    ctx.beginPath();
    ctx.arc(x + 16 + ox, y + 14 + oy, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // 꽃 중심 (주황)
  ctx.fillStyle = "#e67e22";
  ctx.beginPath();
  ctx.arc(x + 16, y + 14, 3, 0, Math.PI * 2);
  ctx.fill();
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
 * 기지/코어 그리기 (fallback) - 64x64 크기 성문/요새 + 수정탑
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

  // 펄스 스케일 (1.0 ~ 1.05)
  const pulseScale = 1 + Math.sin(pulsePhase * Math.PI * 2) * 0.03;
  ctx.scale(pulseScale, pulseScale);

  // HP에 따른 색상
  const crystalColor = hpRatio > 0.5 ? "#6366f1" : hpRatio > 0.25 ? "#fbbf24" : "#ef4444";
  const glowColor = hpRatio > 0.5 ? "rgba(99, 102, 241, 0.5)" :
                    hpRatio > 0.25 ? "rgba(251, 191, 36, 0.5)" : "rgba(239, 68, 68, 0.5)";

  // 1. 성문 기초 (돌담)
  ctx.fillStyle = "#4a4a5e";
  ctx.fillRect(-28, 4, 56, 24);

  // 돌담 밝은 라인
  ctx.fillStyle = "#6a6a7e";
  ctx.fillRect(-28, 4, 56, 4);

  // 돌담 어두운 라인
  ctx.fillStyle = "#3a3a4e";
  ctx.fillRect(-28, 24, 56, 4);

  // 2. 성문 아치
  ctx.fillStyle = "#2a2a3e";
  ctx.beginPath();
  ctx.arc(0, 14, 14, Math.PI, 0, false);
  ctx.fillRect(-14, 14, 28, 14);
  ctx.fill();

  // 아치 하이라이트
  ctx.strokeStyle = "#5a5a6e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 14, 12, Math.PI, 0, false);
  ctx.stroke();

  // 3. 좌우 탑
  // 좌측 탑
  ctx.fillStyle = "#5a5a6e";
  ctx.fillRect(-32, -20, 12, 44);
  ctx.fillStyle = "#6a6a7e";
  ctx.fillRect(-32, -20, 3, 44);
  ctx.fillStyle = "#3a3a4e";
  ctx.fillRect(-23, -20, 3, 44);

  // 좌측 탑 지붕
  ctx.fillStyle = "#2d7a2d";
  ctx.beginPath();
  ctx.moveTo(-34, -20);
  ctx.lineTo(-26, -32);
  ctx.lineTo(-18, -20);
  ctx.closePath();
  ctx.fill();

  // 우측 탑
  ctx.fillStyle = "#5a5a6e";
  ctx.fillRect(20, -20, 12, 44);
  ctx.fillStyle = "#6a6a7e";
  ctx.fillRect(20, -20, 3, 44);
  ctx.fillStyle = "#3a3a4e";
  ctx.fillRect(29, -20, 3, 44);

  // 우측 탑 지붕
  ctx.fillStyle = "#2d7a2d";
  ctx.beginPath();
  ctx.moveTo(18, -20);
  ctx.lineTo(26, -32);
  ctx.lineTo(34, -20);
  ctx.closePath();
  ctx.fill();

  // 4. 중앙 수정탑
  ctx.fillStyle = "#4a4a5e";
  ctx.fillRect(-8, -28, 16, 32);
  ctx.fillStyle = "#5a5a6e";
  ctx.fillRect(-8, -28, 4, 32);

  // 5. 빛나는 수정
  // 수정 글로우
  const pulseAlpha = 0.3 + Math.sin(pulsePhase * Math.PI * 2) * 0.2;
  const gradient = ctx.createRadialGradient(0, -36, 2, 0, -36, 18);
  gradient.addColorStop(0, glowColor.replace("0.5", String(pulseAlpha + 0.3)));
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, -36, 18, 0, Math.PI * 2);
  ctx.fill();

  // 수정 본체
  ctx.fillStyle = crystalColor;
  ctx.beginPath();
  ctx.moveTo(0, -48);
  ctx.lineTo(8, -36);
  ctx.lineTo(6, -24);
  ctx.lineTo(-6, -24);
  ctx.lineTo(-8, -36);
  ctx.closePath();
  ctx.fill();

  // 수정 하이라이트
  ctx.fillStyle = "#ffffff";
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.lineTo(3, -38);
  ctx.lineTo(0, -30);
  ctx.lineTo(-2, -38);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // 6. 성문 장식 (철문 격자)
  ctx.fillStyle = "#1a1a2e";
  for (let i = -10; i <= 10; i += 5) {
    ctx.fillRect(i - 1, 8, 2, 18);
  }

  ctx.restore();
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
 * STABILITY 타워 (안정형) - 파란색 석조 성채 + 방패 문양 + 얼음 오라
 */
export function drawTowerStabilityFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number = 1,
  level: number = 1
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 얼음 오라 (레벨에 따라 강해짐)
  const auraAlpha = 0.15 + level * 0.02;
  const gradient = ctx.createRadialGradient(0, 0, 8, 0, 0, 22);
  gradient.addColorStop(0, `rgba(135, 206, 250, ${auraAlpha})`);
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();

  // 석조 기반
  ctx.fillStyle = "#4a5a7a";
  ctx.fillRect(-10, -8, 20, 20);

  // 석조 밝은 면
  ctx.fillStyle = "#6a7a9a";
  ctx.fillRect(-10, -8, 4, 20);

  // 석조 어두운 면
  ctx.fillStyle = "#3a4a6a";
  ctx.fillRect(6, -8, 4, 20);

  // 지붕 (삼각형)
  ctx.fillStyle = "#3B82F6"; // 파랑
  ctx.beginPath();
  ctx.moveTo(-14, -8);
  ctx.lineTo(0, -22);
  ctx.lineTo(14, -8);
  ctx.closePath();
  ctx.fill();

  // 지붕 하이라이트
  ctx.fillStyle = "#60A5FA";
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.lineTo(0, -20);
  ctx.lineTo(0, -8);
  ctx.closePath();
  ctx.fill();

  // 방패 문양
  ctx.fillStyle = "#1E3A5F";
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(5, 0);
  ctx.lineTo(5, 6);
  ctx.lineTo(0, 10);
  ctx.lineTo(-5, 6);
  ctx.lineTo(-5, 0);
  ctx.closePath();
  ctx.fill();

  // 방패 내부 십자
  ctx.fillStyle = "#3B82F6";
  ctx.fillRect(-1, -2, 2, 10);
  ctx.fillRect(-3, 2, 6, 2);

  // 레벨 표시 (상단 보석)
  if (level > 1) {
    ctx.fillStyle = "#87CEEB";
    ctx.beginPath();
    ctx.arc(0, -14, 2 + Math.min(level, 5) * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * GROWTH 타워 (성장형) - 초록색 나무 기둥 + 덩굴 + 잎사귀
 */
export function drawTowerGrowthFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number = 1,
  level: number = 1,
  stacks: number = 0
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 스택에 따른 발광 효과
  if (stacks > 0) {
    const stackAlpha = Math.min(0.4, stacks * 0.015);
    const gradient = ctx.createRadialGradient(0, 0, 5, 0, 0, 25);
    gradient.addColorStop(0, `rgba(34, 197, 94, ${stackAlpha})`);
    gradient.addColorStop(1, "transparent");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.fill();
  }

  // 나무 기둥
  ctx.fillStyle = "#5c4033";
  ctx.fillRect(-6, -6, 12, 18);

  // 기둥 밝은 면
  ctx.fillStyle = "#7d5a43";
  ctx.fillRect(-6, -6, 3, 18);

  // 덩굴
  ctx.strokeStyle = "#10B981";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, 8);
  ctx.quadraticCurveTo(-10, 0, -6, -6);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(6, 8);
  ctx.quadraticCurveTo(10, -2, 6, -8);
  ctx.stroke();

  // 나뭇잎 왕관
  ctx.fillStyle = "#10B981";
  ctx.beginPath();
  ctx.arc(-6, -10, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(6, -10, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -14, 8, 0, Math.PI * 2);
  ctx.fill();

  // 잎 하이라이트
  ctx.fillStyle = "#34D399";
  ctx.beginPath();
  ctx.arc(-3, -14, 4, 0, Math.PI * 2);
  ctx.fill();

  // 스택 카운터 표시
  if (stacks > 0) {
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`+${stacks}`, 0, 18);
  }

  // 레벨 표시 (꽃)
  if (level > 1) {
    const flowerCount = Math.min(level - 1, 3);
    for (let i = 0; i < flowerCount; i++) {
      const fx = -4 + i * 4;
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.arc(fx, -20, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * AGGRESSIVE 타워 (기회추구형) - 주황/빨강 화염 기둥 + 위험 표시
 */
export function drawTowerAggressiveFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number = 1,
  level: number = 1
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // 화염 오라
  const time = Date.now() / 200;
  const flicker = 0.7 + Math.sin(time) * 0.3;
  const gradient = ctx.createRadialGradient(0, -4, 5, 0, -4, 20);
  gradient.addColorStop(0, `rgba(249, 115, 22, ${0.3 * flicker})`);
  gradient.addColorStop(0.5, `rgba(239, 68, 68, ${0.2 * flicker})`);
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, -4, 20, 0, Math.PI * 2);
  ctx.fill();

  // 어두운 기둥
  ctx.fillStyle = "#2D1F1F";
  ctx.fillRect(-8, -6, 16, 18);

  // 기둥 균열
  ctx.strokeStyle = "#F97316";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-3, -6);
  ctx.lineTo(-2, 0);
  ctx.lineTo(-4, 6);
  ctx.lineTo(-2, 12);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(3, -4);
  ctx.lineTo(4, 2);
  ctx.lineTo(2, 8);
  ctx.stroke();

  // 화염 상단
  ctx.fillStyle = "#F97316";
  ctx.beginPath();
  ctx.moveTo(-10, -6);
  ctx.lineTo(-4, -16);
  ctx.lineTo(0, -10);
  ctx.lineTo(4, -18);
  ctx.lineTo(10, -6);
  ctx.closePath();
  ctx.fill();

  // 화염 내부
  ctx.fillStyle = "#FBBF24";
  ctx.beginPath();
  ctx.moveTo(-6, -6);
  ctx.lineTo(-2, -12);
  ctx.lineTo(0, -8);
  ctx.lineTo(2, -14);
  ctx.lineTo(6, -6);
  ctx.closePath();
  ctx.fill();

  // 위험 표시 (삼각형 경고)
  ctx.fillStyle = "#EF4444";
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(5, 6);
  ctx.lineTo(-5, 6);
  ctx.closePath();
  ctx.fill();

  // 느낌표
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(-1, 0, 2, 4);
  ctx.fillRect(-1, 5, 2, 2);

  // 레벨 표시 (화염 강도)
  if (level > 1) {
    ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + level * 0.1})`;
    ctx.beginPath();
    ctx.arc(0, -14, 2 + level * 0.5, 0, Math.PI * 2);
    ctx.fill();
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
