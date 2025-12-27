/**
 * 스틱맨 캔버스 렌더러 (엘리트 기사 버전)
 *
 * Canvas 2D API를 사용한 스프라이트/도형 렌더링
 * - 스프라이트 우선, 없으면 fallback 도형
 * - 4방향 facing 지원
 * - 걷기/공격 애니메이션
 */

import type { StickmanRenderParams, StickmanState, StickmanFacing } from "../types";
import { swingProgressToAngle } from "../types";
import {
  drawSprite,
  hasSprite,
  drawEliteKnightFallback,
} from "@/lib/rendering";

// ============================================
// 스틱맨 크기 설정
// ============================================

const STICKMAN_SIZE = {
  headRadius: 8,
  bodyLength: 16,
  armLength: 12,
  legLength: 14,
  swordLength: 18,
  lineWidth: 3,
};

// ============================================
// 색상 설정
// ============================================

const STICKMAN_COLORS = {
  body: "#FFE4C4", // 살색
  outline: "#8B4513", // 갈색 테두리
  sword: "#C0C0C0", // 은색 칼
  swordHighlight: "#FFFFFF",
  dead: "#666666",
  hpBarBg: "#333333",
  hpBarFill: "#22C55E",
  hpBarLow: "#EF4444",
};

// ============================================
// 메인 렌더 함수
// ============================================

/**
 * 스프라이트 ID 생성
 */
function getKnightSpriteId(
  state: StickmanState,
  facing4: StickmanFacing,
  animFrame: number
): string {
  // 상하만 구분 (좌우는 flipX로 처리)
  const direction = (facing4 === "up") ? "up" : "down";
  const frameIdx = Math.floor(animFrame * 2) % 2; // 0 또는 1

  switch (state) {
    case "idle":
      return `knight_idle_${direction}`;
    case "walk":
    case "move":
      return `knight_walk_${direction}_${frameIdx}`;
    case "attack":
      return `knight_attack_${direction}_${frameIdx}`;
    case "dead":
      return `knight_idle_${direction}`; // 사망 시 idle 스프라이트 사용
    default:
      return `knight_idle_${direction}`;
  }
}

/**
 * 엘리트 기사를 캔버스에 그리기 (스프라이트 우선, fallback 도형)
 */
export function drawStickman(
  ctx: CanvasRenderingContext2D,
  params: StickmanRenderParams
): void {
  const { x, y, facing, facing4, swordAngle, hpRatio, state, animFrame, highlightColor } = params;
  const size = STICKMAN_SIZE;

  // 스프라이트 ID 결정
  const spriteId = getKnightSpriteId(state, facing4, animFrame);

  // flipX 여부 (left일 때 반전)
  const flipX = facing4 === "left";

  // 스프라이트 렌더링 시도
  const spriteDrawn = hasSprite(spriteId) &&
    drawSprite(ctx, spriteId, x, y, { scale: 1.0, flipX, anchorX: 0.5, anchorY: 0.7 });

  if (!spriteDrawn) {
    // Fallback: 픽셀풍 엘리트 기사 도형
    drawEliteKnightFallback(ctx, x, y, facing4, state as "idle" | "walk" | "attack" | "dead", animFrame, hpRatio);
    return; // fallback은 HP바 포함
  }

  // 사망 시 회색 오버레이
  if (state === "dead") {
    ctx.save();
    ctx.globalCompositeOperation = "saturation";
    ctx.fillStyle = "#666666";
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.arc(x, y - 8, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // HP 바 (살아있을 때만)
  if (state !== "dead") {
    drawStickmanHpBar(ctx, x, y - 24, hpRatio);
  }

  // 하이라이트 (선택 시)
  if (highlightColor) {
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/**
 * 레거시 스틱맨 도형 렌더링 (fallback용)
 */
export function drawStickmanLegacy(
  ctx: CanvasRenderingContext2D,
  params: StickmanRenderParams
): void {
  const { x, y, facing, swordAngle, hpRatio, state, highlightColor } = params;
  const size = STICKMAN_SIZE;

  ctx.save();
  ctx.translate(x, y);

  // 방향에 따라 좌우 반전
  if (facing === -1) {
    ctx.scale(-1, 1);
  }

  // 사망 시 회색 처리
  const bodyColor = state === "dead" ? STICKMAN_COLORS.dead : STICKMAN_COLORS.body;
  const outlineColor = state === "dead" ? "#444444" : STICKMAN_COLORS.outline;

  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 1. 그림자
  ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
  ctx.beginPath();
  ctx.ellipse(0, size.bodyLength + size.legLength + 2, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. 다리 (왼쪽)
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = size.lineWidth + 1;
  ctx.beginPath();
  ctx.moveTo(0, size.headRadius + size.bodyLength);
  ctx.lineTo(-6, size.headRadius + size.bodyLength + size.legLength);
  ctx.stroke();

  ctx.strokeStyle = bodyColor;
  ctx.lineWidth = size.lineWidth;
  ctx.beginPath();
  ctx.moveTo(0, size.headRadius + size.bodyLength);
  ctx.lineTo(-6, size.headRadius + size.bodyLength + size.legLength);
  ctx.stroke();

  // 3. 다리 (오른쪽)
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = size.lineWidth + 1;
  ctx.beginPath();
  ctx.moveTo(0, size.headRadius + size.bodyLength);
  ctx.lineTo(6, size.headRadius + size.bodyLength + size.legLength);
  ctx.stroke();

  ctx.strokeStyle = bodyColor;
  ctx.lineWidth = size.lineWidth;
  ctx.beginPath();
  ctx.moveTo(0, size.headRadius + size.bodyLength);
  ctx.lineTo(6, size.headRadius + size.bodyLength + size.legLength);
  ctx.stroke();

  // 4. 몸통
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = size.lineWidth + 1;
  ctx.beginPath();
  ctx.moveTo(0, size.headRadius);
  ctx.lineTo(0, size.headRadius + size.bodyLength);
  ctx.stroke();

  ctx.strokeStyle = bodyColor;
  ctx.lineWidth = size.lineWidth;
  ctx.beginPath();
  ctx.moveTo(0, size.headRadius);
  ctx.lineTo(0, size.headRadius + size.bodyLength);
  ctx.stroke();

  // 5. 팔 (왼쪽 - 뒤)
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = size.lineWidth + 1;
  ctx.beginPath();
  ctx.moveTo(0, size.headRadius + 4);
  ctx.lineTo(-size.armLength, size.headRadius + 8);
  ctx.stroke();

  ctx.strokeStyle = bodyColor;
  ctx.lineWidth = size.lineWidth;
  ctx.beginPath();
  ctx.moveTo(0, size.headRadius + 4);
  ctx.lineTo(-size.armLength, size.headRadius + 8);
  ctx.stroke();

  // 6. 칼을 든 팔 (오른쪽)
  const armEndX = size.armLength;
  const armEndY = size.headRadius + 4;

  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = size.lineWidth + 1;
  ctx.beginPath();
  ctx.moveTo(0, size.headRadius + 4);
  ctx.lineTo(armEndX, armEndY);
  ctx.stroke();

  ctx.strokeStyle = bodyColor;
  ctx.lineWidth = size.lineWidth;
  ctx.beginPath();
  ctx.moveTo(0, size.headRadius + 4);
  ctx.lineTo(armEndX, armEndY);
  ctx.stroke();

  // 7. 칼 (공격 중에만 스윙)
  ctx.save();
  ctx.translate(armEndX, armEndY);
  ctx.rotate((swordAngle * Math.PI) / 180);

  // 칼 본체
  ctx.strokeStyle = "#555555";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size.swordLength, -4);
  ctx.stroke();

  ctx.strokeStyle = STICKMAN_COLORS.sword;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size.swordLength, -4);
  ctx.stroke();

  // 칼 하이라이트
  ctx.strokeStyle = STICKMAN_COLORS.swordHighlight;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(2, -1);
  ctx.lineTo(size.swordLength - 2, -5);
  ctx.stroke();

  // 칼 손잡이
  ctx.fillStyle = "#8B4513";
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // 8. 머리
  // 테두리
  ctx.fillStyle = outlineColor;
  ctx.beginPath();
  ctx.arc(0, 0, size.headRadius + 1, 0, Math.PI * 2);
  ctx.fill();

  // 본체
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.arc(0, 0, size.headRadius, 0, Math.PI * 2);
  ctx.fill();

  // 눈 (살아있을 때만)
  if (state !== "dead") {
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(3, -1, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // 사망 시 X 눈
    ctx.strokeStyle = "#333333";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(1, -3);
    ctx.lineTo(5, 1);
    ctx.moveTo(5, -3);
    ctx.lineTo(1, 1);
    ctx.stroke();
  }

  ctx.restore();

  // 9. HP 바 (살아있을 때만)
  if (state !== "dead") {
    drawStickmanHpBar(ctx, x, y - size.headRadius - 12, hpRatio);
  }

  // 10. 하이라이트 (선택 시)
  if (highlightColor) {
    ctx.strokeStyle = highlightColor;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(x, y + size.bodyLength / 2, 25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

// ============================================
// HP 바
// ============================================

function drawStickmanHpBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hpRatio: number
): void {
  const barWidth = 30;
  const barHeight = 4;
  const barX = x - barWidth / 2;

  // 배경
  ctx.fillStyle = STICKMAN_COLORS.hpBarBg;
  ctx.beginPath();
  ctx.roundRect(barX, y, barWidth, barHeight, 2);
  ctx.fill();

  // HP
  const fillColor = hpRatio > 0.3 ? STICKMAN_COLORS.hpBarFill : STICKMAN_COLORS.hpBarLow;
  ctx.fillStyle = fillColor;
  ctx.beginPath();
  ctx.roundRect(barX, y, barWidth * hpRatio, barHeight, 2);
  ctx.fill();
}

// ============================================
// 스윙 이펙트
// ============================================

/**
 * 칼 스윙 궤적 이펙트 (선택적)
 */
export function drawSwingTrail(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: 1 | -1,
  swingProgress: number
): void {
  if (swingProgress <= 0 || swingProgress >= 1) return;

  const startAngle = -60;
  const currentAngle = swingProgressToAngle(swingProgress);
  const armX = x + facing * 12;
  const armY = y + 12;
  const swordLength = 18;

  // 궤적 호
  ctx.save();
  ctx.translate(armX, armY);
  if (facing === -1) {
    ctx.scale(-1, 1);
  }

  ctx.strokeStyle = `rgba(192, 192, 192, ${0.5 * (1 - swingProgress)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(
    0,
    0,
    swordLength,
    (startAngle * Math.PI) / 180,
    (currentAngle * Math.PI) / 180
  );
  ctx.stroke();

  ctx.restore();
}

// ============================================
// 스틱맨 사망 이펙트
// ============================================

/**
 * 사망 시 파티클 이펙트 (선택적)
 */
export function drawDeathEffect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  progress: number // 0~1
): void {
  const particleCount = 6;
  const maxRadius = 40;

  for (let i = 0; i < particleCount; i++) {
    const angle = (i / particleCount) * Math.PI * 2;
    const dist = progress * maxRadius;
    const alpha = 1 - progress;
    const px = x + Math.cos(angle) * dist;
    const py = y + Math.sin(angle) * dist;

    ctx.fillStyle = `rgba(255, 228, 196, ${alpha * 0.8})`;
    ctx.beginPath();
    ctx.arc(px, py, 3 * (1 - progress * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
}

// ============================================
// 유틸리티
// ============================================

/**
 * 스틱맨 유닛에서 렌더 파라미터 추출
 */
export function getStickmanRenderParams(
  stickman: {
    x: number;
    y: number;
    hp: number;
    maxHp: number;
    state: StickmanState;
    swingProgress: number;
    waypointIndex: number;
    facing?: StickmanFacing;
    animFrame?: number;
  },
  waypoints: { x: number; y: number }[],
  highlight?: string
): StickmanRenderParams {
  // 4방향 facing (스토어에서 가져옴)
  const facing4: StickmanFacing = stickman.facing || "right";

  // 레거시 facing (1 = 오른쪽, -1 = 왼쪽)
  const facing: 1 | -1 = (facing4 === "left") ? -1 : 1;

  return {
    x: stickman.x,
    y: stickman.y,
    facing,
    facing4,
    swordAngle: swingProgressToAngle(stickman.swingProgress),
    hpRatio: stickman.hp / stickman.maxHp,
    state: stickman.state,
    animFrame: stickman.animFrame || 0,
    highlightColor: highlight,
  };
}
