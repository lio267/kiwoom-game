/**
 * 차트 API 서킷브레이커
 *
 * 연속 실패 시 업스트림 호출을 차단하여:
 * 1. 키움 API 부하 감소
 * 2. 캐시/stale 데이터로 graceful degradation
 * 3. 자동 복구 (half-open 상태에서 성공 시 closed로 전환)
 */

import type { CircuitState, CircuitBreakerStatus } from "./chart-types";

// ─────────────────────────────────────────────────────────────
// 설정
// ─────────────────────────────────────────────────────────────

interface CircuitBreakerConfig {
  /** 서킷 오픈 임계 실패 횟수 */
  failureThreshold: number;
  /** 실패 카운트 윈도우 (ms) */
  failureWindowMs: number;
  /** 서킷 오픈 유지 시간 (ms) */
  openDurationMs: number;
  /** Half-open 상태에서 허용할 테스트 요청 수 */
  halfOpenRequests: number;
}

const DEFAULT_CONFIG: CircuitBreakerConfig = {
  failureThreshold: 3,        // 3회 실패 시 오픈 (리스크 최소화: 5→3)
  failureWindowMs: 60_000,    // 60초 윈도우
  openDurationMs: 30 * 60_000, // 30분간 오픈 유지 (리스크 최소화: 30초→30분)
  halfOpenRequests: 1,        // 1개 테스트 요청 허용 (리스크 최소화: 2→1)
};

// ─────────────────────────────────────────────────────────────
// 상태 저장소
// ─────────────────────────────────────────────────────────────

interface CircuitData {
  state: CircuitState;
  failures: number[];          // 실패 타임스탬프 배열
  openUntil: number | null;
  halfOpenAttempts: number;
}

const circuitMap = new Map<string, CircuitData>();

// 글로벌 서킷 (전체 차트 API)
const GLOBAL_CIRCUIT_KEY = "__global__";

// ─────────────────────────────────────────────────────────────
// 핵심 함수
// ─────────────────────────────────────────────────────────────

function getCircuit(key: string = GLOBAL_CIRCUIT_KEY): CircuitData {
  let circuit = circuitMap.get(key);
  if (!circuit) {
    circuit = {
      state: "closed",
      failures: [],
      openUntil: null,
      halfOpenAttempts: 0,
    };
    circuitMap.set(key, circuit);
  }
  return circuit;
}

/**
 * 서킷 상태 확인 및 요청 허용 여부 반환
 */
export function canMakeRequest(
  key: string = GLOBAL_CIRCUIT_KEY,
  config: Partial<CircuitBreakerConfig> = {}
): { allowed: boolean; state: CircuitState; retryAfterMs?: number } {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const circuit = getCircuit(key);
  const now = Date.now();

  // 윈도우 밖 실패 기록 정리
  circuit.failures = circuit.failures.filter(
    (ts) => now - ts < cfg.failureWindowMs
  );

  switch (circuit.state) {
    case "closed":
      return { allowed: true, state: "closed" };

    case "open":
      // 오픈 시간이 지났으면 half-open으로 전환
      if (circuit.openUntil && now >= circuit.openUntil) {
        circuit.state = "half_open";
        circuit.halfOpenAttempts = 0;
        return { allowed: true, state: "half_open" };
      }
      // 아직 오픈 중 - 요청 차단
      return {
        allowed: false,
        state: "open",
        retryAfterMs: circuit.openUntil ? circuit.openUntil - now : cfg.openDurationMs,
      };

    case "half_open":
      // half-open에서는 제한된 수의 요청만 허용
      if (circuit.halfOpenAttempts < cfg.halfOpenRequests) {
        circuit.halfOpenAttempts++;
        return { allowed: true, state: "half_open" };
      }
      return {
        allowed: false,
        state: "half_open",
        retryAfterMs: 5_000, // 5초 후 재시도
      };

    default:
      return { allowed: true, state: "closed" };
  }
}

/**
 * 요청 성공 기록
 */
export function recordSuccess(
  key: string = GLOBAL_CIRCUIT_KEY
): void {
  const circuit = getCircuit(key);

  if (circuit.state === "half_open") {
    // half-open에서 성공 → closed로 전환
    circuit.state = "closed";
    circuit.failures = [];
    circuit.openUntil = null;
    circuit.halfOpenAttempts = 0;
    console.info(`[CircuitBreaker] Circuit ${key} closed (recovered)`);
  }

  // closed 상태에서 성공 시 실패 기록 유지 (윈도우 내)
}

/**
 * 요청 실패 기록
 */
export function recordFailure(
  key: string = GLOBAL_CIRCUIT_KEY,
  config: Partial<CircuitBreakerConfig> = {}
): { circuitOpened: boolean; retryAfterMs?: number } {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const circuit = getCircuit(key);
  const now = Date.now();

  // 실패 기록 추가
  circuit.failures.push(now);

  // 윈도우 밖 기록 정리
  circuit.failures = circuit.failures.filter(
    (ts) => now - ts < cfg.failureWindowMs
  );

  if (circuit.state === "half_open") {
    // half-open에서 실패 → 다시 open
    circuit.state = "open";
    circuit.openUntil = now + cfg.openDurationMs;
    console.warn(`[CircuitBreaker] Circuit ${key} reopened (half-open failure)`);
    return { circuitOpened: true, retryAfterMs: cfg.openDurationMs };
  }

  if (circuit.state === "closed" && circuit.failures.length >= cfg.failureThreshold) {
    // 임계치 도달 → open
    circuit.state = "open";
    circuit.openUntil = now + cfg.openDurationMs;
    console.warn(
      `[CircuitBreaker] Circuit ${key} opened (${circuit.failures.length} failures in ${cfg.failureWindowMs}ms)`
    );
    return { circuitOpened: true, retryAfterMs: cfg.openDurationMs };
  }

  return { circuitOpened: false };
}

/**
 * 서킷 상태 조회
 */
export function getCircuitStatus(
  key: string = GLOBAL_CIRCUIT_KEY
): CircuitBreakerStatus {
  const circuit = getCircuit(key);
  const now = Date.now();

  // 윈도우 밖 실패 기록 정리
  circuit.failures = circuit.failures.filter(
    (ts) => now - ts < DEFAULT_CONFIG.failureWindowMs
  );

  return {
    state: circuit.state,
    failureCount: circuit.failures.length,
    lastFailureAt: circuit.failures.length > 0
      ? circuit.failures[circuit.failures.length - 1]
      : null,
    openUntil: circuit.openUntil,
  };
}

/**
 * 특정 서킷 리셋 (테스트/디버깅용)
 */
export function resetCircuit(key: string = GLOBAL_CIRCUIT_KEY): void {
  circuitMap.delete(key);
  console.info(`[CircuitBreaker] Circuit ${key} reset`);
}

/**
 * 전체 서킷 리셋 (테스트/디버깅용)
 */
export function resetAllCircuits(): void {
  circuitMap.clear();
  console.info("[CircuitBreaker] All circuits reset");
}

/**
 * 서킷 통계 (디버깅용)
 */
export function getCircuitStats(): Record<string, CircuitBreakerStatus> {
  const stats: Record<string, CircuitBreakerStatus> = {};
  for (const key of circuitMap.keys()) {
    stats[key] = getCircuitStatus(key);
  }
  return stats;
}
