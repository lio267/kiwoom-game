/**
 * 레벨 시스템 유틸리티
 *
 * 경험치 계산, 레벨업 처리, 스탯 성장 계산
 */

import {
  HeroClass,
  MAX_LEVEL,
  MILESTONE_INTERVAL,
  CLASS_GROWTH_CONFIGS,
  ENEMY_EXP_TABLE,
  LevelBonusStats,
  LevelUpResult,
} from "./types";

// ============================================
// 경험치 요구량 계산
// ============================================

/**
 * 레벨별 필요 경험치 계산
 *
 * 설계 의도:
 * - 초반 (1-30): 빠른 레벨업으로 성장 체감
 * - 중반 (31-100): 선형 증가로 안정적 플레이
 * - 후반 (101-200): 가속 증가로 엔드게임 연장
 * - 엔드게임 (201-255): 급격한 증가
 */
export function getRequiredExp(level: number): number {
  if (level >= MAX_LEVEL) return Infinity;

  if (level <= 30) {
    // 초반: 완만한 증가 (17 ~ 205)
    return Math.floor(10 + level * 6.5);
  } else if (level <= 100) {
    // 중반: 선형 증가 (205 ~ 795)
    return Math.floor(200 + (level - 30) * 8.5);
  } else if (level <= 200) {
    // 후반: 가속 증가 (800 ~ 3000)
    return Math.floor(800 + (level - 100) * 22);
  } else {
    // 엔드게임: 급격한 증가 (3000 ~ 6000+)
    const endgameLevel = level - 200;
    return Math.floor(3000 + endgameLevel * 50 + Math.pow(endgameLevel, 1.5) * 10);
  }
}

/**
 * 특정 레벨까지의 누적 경험치 계산
 */
export function getTotalExpForLevel(level: number): number {
  let total = 0;
  for (let i = 1; i < level; i++) {
    total += getRequiredExp(i);
  }
  return total;
}

// ============================================
// 레벨 보너스 스탯 계산
// ============================================

/**
 * 레벨에 따른 보너스 스탯 계산
 */
export function calculateLevelBonusStats(
  heroClass: HeroClass,
  level: number
): LevelBonusStats {
  const config = CLASS_GROWTH_CONFIGS[heroClass];
  const milestoneCount = Math.floor(level / MILESTONE_INTERVAL);

  // 기본 레벨 보너스 (레벨 1부터 증가하므로 level - 1)
  const levelGrowth = level - 1;

  return {
    bonusAtk: Math.floor(
      levelGrowth * config.atkPerLevel + milestoneCount * config.milestoneAtk
    ),
    bonusHp: Math.floor(
      levelGrowth * config.hpPerLevel + milestoneCount * config.milestoneHp
    ),
    skillDmgBonus:
      levelGrowth * config.skillDmgPerLevel +
      milestoneCount * config.milestoneSkillDmg,
    atkSpeedBonus:
      levelGrowth * config.atkSpeedPerLevel +
      milestoneCount * config.milestoneAtkSpeed,
    critChance: levelGrowth * config.critChancePerLevel,
    critDamage: milestoneCount * config.milestoneCritDamage,
    cooldownReduction:
      levelGrowth * config.cooldownPerLevel +
      milestoneCount * config.milestoneCooldown,
  };
}

/**
 * 두 레벨 사이의 스탯 변화 계산 (레벨업 모달용)
 */
export function calculateStatChanges(
  heroClass: HeroClass,
  fromLevel: number,
  toLevel: number
): LevelUpResult["statChanges"] {
  const beforeStats = calculateLevelBonusStats(heroClass, fromLevel);
  const afterStats = calculateLevelBonusStats(heroClass, toLevel);

  return {
    atk: afterStats.bonusAtk - beforeStats.bonusAtk,
    hp: afterStats.bonusHp - beforeStats.bonusHp,
    skillDmg: afterStats.skillDmgBonus - beforeStats.skillDmgBonus,
    atkSpeed:
      afterStats.atkSpeedBonus - beforeStats.atkSpeedBonus || undefined,
    critChance:
      afterStats.critChance - beforeStats.critChance || undefined,
    critDamage:
      afterStats.critDamage - beforeStats.critDamage || undefined,
    cooldown:
      afterStats.cooldownReduction - beforeStats.cooldownReduction || undefined,
  };
}

// ============================================
// 경험치 획득 및 레벨업
// ============================================

export interface ExpGainResult {
  newExp: number;
  newLevel: number;
  newTotalExp: number;
  levelUps: LevelUpResult[];  // 연속 레벨업 지원
}

/**
 * 경험치 획득 처리
 *
 * @returns 새로운 경험치, 레벨, 레벨업 결과
 */
export function processExpGain(
  heroClass: HeroClass,
  currentLevel: number,
  currentExp: number,
  currentTotalExp: number,
  expGained: number
): ExpGainResult {
  if (currentLevel >= MAX_LEVEL) {
    return {
      newExp: currentExp,
      newLevel: currentLevel,
      newTotalExp: currentTotalExp,
      levelUps: [],
    };
  }

  let exp = currentExp + expGained;
  let level = currentLevel;
  let totalExp = currentTotalExp + expGained;
  const levelUps: LevelUpResult[] = [];

  // 연속 레벨업 처리
  while (level < MAX_LEVEL) {
    const required = getRequiredExp(level);
    if (exp >= required) {
      exp -= required;
      const previousLevel = level;
      level++;

      // 레벨업 결과 기록
      const isMilestone = level % MILESTONE_INTERVAL === 0;
      levelUps.push({
        previousLevel,
        newLevel: level,
        statChanges: calculateStatChanges(heroClass, previousLevel, level),
        isMilestone,
      });

      console.log(
        `[LevelSystem] LEVEL UP! ${previousLevel} -> ${level}${
          isMilestone ? " (MILESTONE!)" : ""
        }`
      );
    } else {
      break;
    }
  }

  // 만렙 도달 시 경험치 0으로
  if (level >= MAX_LEVEL) {
    exp = 0;
  }

  return {
    newExp: exp,
    newLevel: level,
    newTotalExp: totalExp,
    levelUps,
  };
}

// ============================================
// 몬스터 경험치 계산
// ============================================

/**
 * 몬스터 처치 시 획득 경험치 계산
 *
 * @param enemyType 적 타입 (VOLATILITY, BAD_NEWS, etc.)
 * @param wave 현재 웨이브
 */
export function getEnemyExp(enemyType: string, wave: number): number {
  const expData = ENEMY_EXP_TABLE[enemyType];
  if (!expData) {
    console.warn(`[LevelSystem] Unknown enemy type: ${enemyType}, using default EXP`);
    return 10 + wave * 2; // 기본값
  }

  return expData.base + wave * expData.perWave;
}

// ============================================
// 디버그 유틸리티
// ============================================

/**
 * 레벨 시스템 상태 출력 (디버그용)
 */
export function debugLevelInfo(level: number, exp: number): void {
  const required = getRequiredExp(level);
  const progress = ((exp / required) * 100).toFixed(1);
  console.log(
    `[LevelSystem] Lv.${level} - EXP: ${exp}/${required} (${progress}%)`
  );
}

/**
 * 특정 레벨의 스탯 미리보기 (디버그용)
 */
export function previewLevelStats(heroClass: HeroClass, level: number): void {
  const stats = calculateLevelBonusStats(heroClass, level);
  const required = getRequiredExp(level);
  const totalExp = getTotalExpForLevel(level);

  console.log(`[LevelSystem] ${heroClass} Lv.${level} Preview:`);
  console.log(`  Required EXP: ${required}`);
  console.log(`  Total EXP to reach: ${totalExp}`);
  console.log(`  Bonus Stats:`);
  console.log(`    ATK: +${stats.bonusAtk}`);
  console.log(`    HP: +${stats.bonusHp}`);
  console.log(`    Skill DMG: +${stats.skillDmgBonus.toFixed(1)}%`);
  if (stats.atkSpeedBonus > 0) {
    console.log(`    ATK Speed: -${stats.atkSpeedBonus}ms`);
  }
  if (stats.critChance > 0) {
    console.log(`    Crit Chance: +${stats.critChance.toFixed(1)}%`);
  }
  if (stats.critDamage > 0) {
    console.log(`    Crit Damage: +${stats.critDamage}%`);
  }
  if (stats.cooldownReduction > 0) {
    console.log(`    Cooldown: -${stats.cooldownReduction.toFixed(1)}%`);
  }
}
