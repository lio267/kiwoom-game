/**
 * Seeded Random Number Generator
 * Mulberry32 알고리즘 사용 - 결정적이고 재현 가능한 난수 생성
 */

export class SeededRNG {
  private state: number;

  constructor(seed?: number) {
    this.state = seed ?? Date.now();
  }

  /**
   * 0~1 사이의 난수 반환
   */
  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /**
   * min~max 사이의 정수 반환 (포함)
   */
  nextInt(min: number, max: number): number {
    // 안전성 검사: min이 max보다 크면 swap
    if (min > max) {
      [min, max] = [max, min];
    }
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  /**
   * 배열에서 랜덤 요소 선택
   * @throws Error if array is empty
   */
  pick<T>(array: T[]): T {
    if (!array || array.length === 0) {
      throw new Error("[RNG] Cannot pick from empty array");
    }
    const index = this.nextInt(0, array.length - 1);
    return array[index];
  }

  /**
   * 배열에서 랜덤 요소 선택 (안전한 버전 - undefined 반환 가능)
   */
  pickSafe<T>(array: T[]): T | undefined {
    if (!array || array.length === 0) {
      return undefined;
    }
    const index = this.nextInt(0, array.length - 1);
    return array[index];
  }

  /**
   * 확률 기반 선택
   * @param weights - 각 인덱스의 가중치 (합이 1일 필요 없음)
   * @returns 선택된 인덱스
   */
  weightedPick(weights: number[]): number {
    if (!weights || weights.length === 0) {
      return 0;
    }

    const total = weights.reduce((a, b) => a + b, 0);
    if (total <= 0) {
      return 0;
    }

    let r = this.next() * total;

    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) return i;
    }

    return weights.length - 1;
  }

  /**
   * 현재 시드 상태 저장 (재현용)
   */
  getState(): number {
    return this.state;
  }

  /**
   * 시드 상태 복원
   */
  setState(state: number): void {
    this.state = state;
  }
}

// 글로벌 RNG 인스턴스 (가챠용)
let globalRNG: SeededRNG | null = null;

export function getGachaRNG(): SeededRNG {
  if (!globalRNG) {
    globalRNG = new SeededRNG();
  }
  return globalRNG;
}

export function resetGachaRNG(seed?: number): void {
  globalRNG = new SeededRNG(seed);
}
