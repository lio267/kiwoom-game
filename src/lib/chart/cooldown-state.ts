/**
 * 8050 쿨다운 상태 관리 (클라이언트 사용 가능)
 *
 * 브라우저에서 8050 에러 응답을 받으면 쿨다운 상태를 설정하고,
 * 이 모듈을 통해 쿨다운 상태를 확인합니다.
 *
 * 참고: 이 상태는 브라우저별로 관리됩니다. 서버 쿨다운과는 별개입니다.
 */

// 8050 쿨다운 상태 (브라우저 메모리)
let clientCooldownUntil = 0;

// 기본 쿨다운 시간 (30분)
const DEFAULT_COOLDOWN_MS = 30 * 60_000;

/**
 * 쿨다운 활성화
 */
export function activate8050Cooldown(durationMs = DEFAULT_COOLDOWN_MS): void {
  const now = Date.now();
  clientCooldownUntil = now + durationMs;

  if (typeof window !== "undefined") {
    console.warn(
      `[8050 Cooldown] Activated until ${new Date(clientCooldownUntil).toISOString()} (${Math.round(durationMs / 60_000)}분)`
    );
  }
}

/**
 * 쿨다운 활성 여부 확인
 */
export function is8050CooldownActive(): boolean {
  return Date.now() < clientCooldownUntil;
}

/**
 * 쿨다운 남은 시간 (ms)
 */
export function get8050CooldownRemainingMs(): number {
  const remaining = clientCooldownUntil - Date.now();
  return remaining > 0 ? remaining : 0;
}

/**
 * 쿨다운 종료 시점 (timestamp)
 */
export function get8050CooldownUntil(): number {
  return clientCooldownUntil;
}

/**
 * 쿨다운 리셋 (디버그/테스트용)
 */
export function reset8050Cooldown(): void {
  clientCooldownUntil = 0;
  if (typeof window !== "undefined") {
    console.info("[8050 Cooldown] Reset");
  }
}
