/**
 * 영웅 어댑터 - 가챠 시스템과 게임 시스템 연동
 *
 * 게임 루프에서 영웅 전투를 처리하기 위한 함수들
 */

import type { DeployedHero, ComputedStats, HeroDefinition } from "../types";
import { useHeroStore } from "../stores/heroStore";
import { getHeroById } from "../data/heroes";

// ============================================
// 타입 정의
// ============================================

/** 영웅 발사체 */
export interface HeroProjectile {
  id: string;
  x: number;
  y: number;
  targetId: string;
  speed: number;
  damage: number;
  heroInstanceId: string;
  isCrit: boolean;
}

/** 영웅 공격 결과 */
export interface HeroAttackResult {
  heroInstanceId: string;
  targetId: string;
  damage: number;
  isCrit: boolean;
  projectile: HeroProjectile;
}

/** 적 정보 (게임 스토어에서 가져옴) */
export interface EnemyInfo {
  id: string;
  x: number;
  y: number;
  hp: number;
  currentWaypointIndex: number;
}

// ============================================
// 영웅 전투 로직
// ============================================

/**
 * 배치된 영웅들의 공격 처리
 *
 * @param deployedHeroes - 현재 배치된 영웅 목록
 * @param enemies - 현재 맵의 적 목록
 * @param currentTime - 현재 시간 (ms)
 * @returns 공격 결과 배열 (발사체 생성용)
 */
export function processHeroAttacks(
  deployedHeroes: DeployedHero[],
  enemies: EnemyInfo[],
  currentTime: number
): HeroAttackResult[] {
  const results: HeroAttackResult[] = [];

  for (const hero of deployedHeroes) {
    const { computedStats, lastAttackTime, x, y, instanceId } = hero;

    // 공격 간격 체크
    if (currentTime - lastAttackTime < computedStats.attackSpeed) {
      continue;
    }

    // 사거리 내 가장 진행된 적 찾기
    let bestTarget: EnemyInfo | null = null;
    let bestProgress = -1;

    for (const enemy of enemies) {
      const dx = enemy.x - x;
      const dy = enemy.y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= computedStats.range && enemy.currentWaypointIndex > bestProgress) {
        bestProgress = enemy.currentWaypointIndex;
        bestTarget = enemy;
      }
    }

    if (!bestTarget) continue;

    // 크리티컬 판정
    const isCrit = Math.random() < computedStats.critChance;
    const damage = isCrit
      ? Math.floor(computedStats.damage * computedStats.critDamage)
      : computedStats.damage;

    // 발사체 생성
    const projectile: HeroProjectile = {
      id: `hero-proj-${instanceId}-${currentTime}`,
      x,
      y,
      targetId: bestTarget.id,
      speed: 12, // 영웅 발사체는 타워보다 빠름
      damage,
      heroInstanceId: instanceId,
      isCrit,
    };

    results.push({
      heroInstanceId: instanceId,
      targetId: bestTarget.id,
      damage,
      isCrit,
      projectile,
    });
  }

  return results;
}

/**
 * 영웅의 마지막 공격 시간 업데이트
 * (heroStore의 deployedHeroes를 직접 업데이트)
 */
export function updateHeroLastAttackTime(instanceId: string, time: number): void {
  const state = useHeroStore.getState();
  const deployedHeroes = state.deployedHeroes.map(hero =>
    hero.instanceId === instanceId
      ? { ...hero, lastAttackTime: time }
      : hero
  );

  // 직접 상태 업데이트 (set 사용 불가하므로 별도 처리 필요)
  // 실제로는 useGameStore에서 처리
}

// ============================================
// 영웅 배치 헬퍼
// ============================================

/**
 * 덱에서 배치 가능한 영웅 목록 가져오기
 */
export function getDeployableHeroes(): Array<{
  heroId: string;
  slotIndex: number;
  def: HeroDefinition;
  stats: ComputedStats;
}> {
  const { deck, ownedHeroes, deployedHeroes } = useHeroStore.getState();
  const result: Array<{
    heroId: string;
    slotIndex: number;
    def: HeroDefinition;
    stats: ComputedStats;
  }> = [];

  deck.forEach((slot, index) => {
    if (!slot.heroId) return;

    // 이미 배치된 영웅은 제외
    if (deployedHeroes.some(d => d.heroId === slot.heroId)) return;

    const owned = ownedHeroes.find(h => h.heroId === slot.heroId);
    const def = getHeroById(slot.heroId);
    if (!owned || !def) return;

    const heroData = useHeroStore.getState().getHeroWithStats(slot.heroId);
    if (!heroData) return;

    result.push({
      heroId: slot.heroId,
      slotIndex: index,
      def: heroData.def,
      stats: heroData.stats,
    });
  });

  return result;
}

/**
 * 영웅 배치 비용 계산 (현재는 무료)
 */
export function getHeroDeployCost(heroId: string): number {
  // 현재 영웅 배치는 무료
  return 0;
}

/**
 * 영웅 배치 시도
 */
export function tryDeployHero(
  heroId: string,
  x: number,
  y: number,
  slotId: string | null,
  spendGold: (amount: number) => boolean
): DeployedHero | null {
  const cost = getHeroDeployCost(heroId);

  // 비용이 있으면 골드 차감
  if (cost > 0 && !spendGold(cost)) {
    return null;
  }

  return useHeroStore.getState().deployHero(heroId, x, y, slotId);
}

// ============================================
// 게임 루프 통합용 함수
// ============================================

/**
 * 게임 루프에서 호출할 영웅 업데이트 함수
 *
 * @example
 * ```ts
 * // useGameStore.updateGame 내부에서:
 * const heroAttacks = updateHeroCombat(
 *   heroStore.deployedHeroes,
 *   enemies,
 *   currentTime
 * );
 *
 * // 영웅 발사체 처리
 * for (const attack of heroAttacks) {
 *   newProjectiles.push({
 *     ...attack.projectile,
 *     // 게임 발사체 형식으로 변환
 *   });
 * }
 * ```
 */
export function updateHeroCombat(
  deployedHeroes: DeployedHero[],
  enemies: EnemyInfo[],
  currentTime: number
): HeroAttackResult[] {
  if (deployedHeroes.length === 0 || enemies.length === 0) {
    return [];
  }

  return processHeroAttacks(deployedHeroes, enemies, currentTime);
}

/**
 * 웨이브 종료 시 영웅 상태 리셋
 */
export function resetHeroesForNewWave(): void {
  // 현재는 배치된 영웅 유지
  // 필요시 여기서 쿨다운 리셋 등 처리
}

/**
 * 게임 오버 시 모든 영웅 회수
 */
export function cleanupHeroesOnGameOver(): void {
  useHeroStore.getState().recallAllHeroes();
}
