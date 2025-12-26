/**
 * 영웅 데이터 정의
 * 18명의 영웅 (등급별 분배)
 */

import type { HeroDefinition, HeroGrade } from "../types";

export const HEROES: HeroDefinition[] = [
  // ============================================
  // SS급 (2명) - 전설적인 투자 대가
  // ============================================
  {
    id: "warren_buffett",
    name: "가치투자의 현인",
    grade: "SS",
    description: "장기 가치투자의 대가. 인내심과 복리의 마법을 믿는다.",
    icon: "🧙‍♂️",
    passiveSkill: {
      id: "compound_magic",
      name: "복리의 마법",
      description: "모든 골드 획득량 25% 증가",
      modifiers: [{ target: "gold_reward", operation: "multiply", value: 1.25 }],
    },
    activeSkill: {
      id: "patient_wisdom",
      name: "인내의 지혜",
      description: "15초간 적 이동속도 40% 감소",
      cooldown: 45,
      effect: { type: "speed_debuff", value: 0.4, duration: 15 },
    },
  },
  {
    id: "peter_lynch",
    name: "성장주 사냥꾼",
    grade: "SS",
    description: "10배 수익의 전설. 숨겨진 가치를 발굴한다.",
    icon: "🦅",
    passiveSkill: {
      id: "ten_bagger",
      name: "텐배거 본능",
      description: "타워 공격력 20% 증가",
      modifiers: [{ target: "tower_damage", operation: "multiply", value: 1.2 }],
    },
    activeSkill: {
      id: "growth_burst",
      name: "성장 폭발",
      description: "10초간 타워 공격속도 50% 증가",
      cooldown: 40,
      effect: { type: "damage_boost", value: 0.5, duration: 10 },
    },
  },

  // ============================================
  // S급 (3명) - 유명 투자자
  // ============================================
  {
    id: "ray_dalio",
    name: "올웨더 설계자",
    grade: "S",
    description: "모든 경제 환경에서 살아남는 포트폴리오의 대가.",
    icon: "🌦️",
    passiveSkill: {
      id: "all_weather",
      name: "올웨더 전략",
      description: "유지비 20% 감소",
      modifiers: [
        { target: "maintenance_cost", operation: "multiply", value: 0.8 },
      ],
    },
    activeSkill: {
      id: "hedge_shield",
      name: "헷지 실드",
      description: "5의 보호막 획득",
      cooldown: 35,
      effect: { type: "shield", value: 5, duration: 20 },
    },
  },
  {
    id: "cathie_wood",
    name: "혁신의 선구자",
    grade: "S",
    description: "파괴적 혁신에 투자하는 대담한 비전가.",
    icon: "🚀",
    passiveSkill: {
      id: "innovation_bet",
      name: "혁신 베팅",
      description: "타워 사거리 15% 증가",
      modifiers: [{ target: "tower_range", operation: "multiply", value: 1.15 }],
    },
    activeSkill: {
      id: "disruption_wave",
      name: "파괴적 혁신",
      description: "모든 적에게 50 데미지",
      cooldown: 50,
      effect: { type: "instant_damage", value: 50 },
    },
  },
  {
    id: "george_soros",
    name: "시장의 연금술사",
    grade: "S",
    description: "시장의 비효율을 파고드는 투기의 천재.",
    icon: "⚗️",
    passiveSkill: {
      id: "reflexivity",
      name: "재귀성 이론",
      description: "타워 공격속도 15% 증가",
      modifiers: [
        { target: "tower_attack_speed", operation: "multiply", value: 1.15 },
      ],
    },
    activeSkill: {
      id: "currency_raid",
      name: "환율 급습",
      description: "12초간 골드 획득 100% 증가",
      cooldown: 45,
      effect: { type: "gold_boost", value: 1.0, duration: 12 },
    },
  },

  // ============================================
  // A급 (4명) - 투자 전문가
  // ============================================
  {
    id: "quant_analyst",
    name: "퀀트 분석가",
    grade: "A",
    description: "수학적 모델로 시장을 분석하는 데이터 과학자.",
    icon: "📊",
    passiveSkill: {
      id: "algorithmic_edge",
      name: "알고리즘 우위",
      description: "타워 공격속도 10% 증가",
      modifiers: [
        { target: "tower_attack_speed", operation: "multiply", value: 1.1 },
      ],
    },
    activeSkill: {
      id: "data_crunch",
      name: "데이터 분석",
      description: "8초간 타워 공격력 30% 증가",
      cooldown: 30,
      effect: { type: "damage_boost", value: 0.3, duration: 8 },
    },
  },
  {
    id: "dividend_hunter",
    name: "배당 사냥꾼",
    grade: "A",
    description: "안정적인 배당 수익을 추구하는 인컴 투자자.",
    icon: "💰",
    passiveSkill: {
      id: "dividend_income",
      name: "배당 수입",
      description: "골드 획득 10% 증가",
      modifiers: [{ target: "gold_reward", operation: "multiply", value: 1.1 }],
    },
    activeSkill: {
      id: "special_dividend",
      name: "특별 배당",
      description: "즉시 50 골드 획득",
      cooldown: 40,
      effect: { type: "instant_gold", value: 50 },
    },
  },
  {
    id: "bond_king",
    name: "채권왕",
    grade: "A",
    description: "고정수익 자산의 달인. 안정성을 추구한다.",
    icon: "📜",
    passiveSkill: {
      id: "fixed_income",
      name: "고정 수입",
      description: "유지비 15% 감소",
      modifiers: [
        { target: "maintenance_cost", operation: "multiply", value: 0.85 },
      ],
    },
    activeSkill: {
      id: "yield_curve",
      name: "수익률 곡선",
      description: "코어 HP 3 회복",
      cooldown: 35,
      effect: { type: "heal", value: 3 },
    },
  },
  {
    id: "momentum_trader",
    name: "모멘텀 트레이더",
    grade: "A",
    description: "시장의 추세를 따라 빠르게 움직이는 단타 전문가.",
    icon: "📈",
    passiveSkill: {
      id: "trend_following",
      name: "추세 추종",
      description: "타워 공격력 10% 증가",
      modifiers: [{ target: "tower_damage", operation: "multiply", value: 1.1 }],
    },
    activeSkill: {
      id: "momentum_burst",
      name: "모멘텀 폭발",
      description: "6초간 적 이동속도 30% 감소",
      cooldown: 25,
      effect: { type: "speed_debuff", value: 0.3, duration: 6 },
    },
  },

  // ============================================
  // B급 (5명) - 일반 투자자
  // ============================================
  {
    id: "etf_investor",
    name: "ETF 투자자",
    grade: "B",
    description: "분산투자의 기본을 실천하는 현명한 개인투자자.",
    icon: "📦",
    passiveSkill: {
      id: "diversification",
      name: "분산 효과",
      description: "유지비 10% 감소",
      modifiers: [
        { target: "maintenance_cost", operation: "multiply", value: 0.9 },
      ],
    },
    activeSkill: {
      id: "rebalance",
      name: "리밸런싱",
      description: "코어 HP 2 회복",
      cooldown: 30,
      effect: { type: "heal", value: 2 },
    },
  },
  {
    id: "savings_master",
    name: "적금 달인",
    grade: "B",
    description: "꾸준한 저축으로 자산을 불리는 성실한 투자자.",
    icon: "🏦",
    passiveSkill: {
      id: "compound_savings",
      name: "복리 저축",
      description: "골드 획득 5% 증가",
      modifiers: [{ target: "gold_reward", operation: "multiply", value: 1.05 }],
    },
    activeSkill: {
      id: "emergency_fund",
      name: "비상금 인출",
      description: "즉시 30 골드 획득",
      cooldown: 35,
      effect: { type: "instant_gold", value: 30 },
    },
  },
  {
    id: "crypto_hodler",
    name: "크립토 홀더",
    grade: "B",
    description: "변동성을 견디며 장기 보유하는 암호화폐 신봉자.",
    icon: "₿",
    passiveSkill: {
      id: "diamond_hands",
      name: "다이아몬드 핸즈",
      description: "타워 공격력 8% 증가",
      modifiers: [{ target: "tower_damage", operation: "multiply", value: 1.08 }],
    },
    activeSkill: {
      id: "to_the_moon",
      name: "투더문",
      description: "5초간 타워 공격력 40% 증가",
      cooldown: 30,
      effect: { type: "damage_boost", value: 0.4, duration: 5 },
    },
  },
  {
    id: "real_estate_fan",
    name: "부동산 애호가",
    grade: "B",
    description: "실물 자산의 안정성을 믿는 전통적 투자자.",
    icon: "🏠",
    passiveSkill: {
      id: "tangible_asset",
      name: "실물 자산",
      description: "타워 사거리 8% 증가",
      modifiers: [{ target: "tower_range", operation: "multiply", value: 1.08 }],
    },
    activeSkill: {
      id: "rental_income",
      name: "임대 수입",
      description: "10초간 골드 획득 30% 증가",
      cooldown: 35,
      effect: { type: "gold_boost", value: 0.3, duration: 10 },
    },
  },
  {
    id: "forex_trader",
    name: "외환 트레이더",
    grade: "B",
    description: "환율 변동에서 기회를 찾는 글로벌 투자자.",
    icon: "💱",
    passiveSkill: {
      id: "currency_hedge",
      name: "환헷지",
      description: "유지비 8% 감소",
      modifiers: [
        { target: "maintenance_cost", operation: "multiply", value: 0.92 },
      ],
    },
    activeSkill: {
      id: "arbitrage",
      name: "차익거래",
      description: "즉시 25 골드 획득",
      cooldown: 28,
      effect: { type: "instant_gold", value: 25 },
    },
  },

  // ============================================
  // C급 (4명) - 초보 투자자
  // ============================================
  {
    id: "newbie_investor",
    name: "주린이",
    grade: "C",
    description: "주식 투자를 막 시작한 열정적인 초보자.",
    icon: "🐣",
    passiveSkill: {
      id: "beginners_luck",
      name: "초심자의 행운",
      description: "골드 획득 3% 증가",
      modifiers: [{ target: "gold_reward", operation: "multiply", value: 1.03 }],
    },
    activeSkill: {
      id: "fomo_buy",
      name: "FOMO 매수",
      description: "3초간 타워 공격력 20% 증가",
      cooldown: 20,
      effect: { type: "damage_boost", value: 0.2, duration: 3 },
    },
  },
  {
    id: "savings_account",
    name: "예금 신봉자",
    grade: "C",
    description: "원금 보장만을 추구하는 극도로 보수적인 투자자.",
    icon: "🐢",
    passiveSkill: {
      id: "principal_protection",
      name: "원금 보호",
      description: "유지비 5% 감소",
      modifiers: [
        { target: "maintenance_cost", operation: "multiply", value: 0.95 },
      ],
    },
    activeSkill: {
      id: "interest_payment",
      name: "이자 수령",
      description: "즉시 15 골드 획득",
      cooldown: 25,
      effect: { type: "instant_gold", value: 15 },
    },
  },
  {
    id: "chart_reader",
    name: "차트 분석가",
    grade: "C",
    description: "기술적 분석에 빠진 패턴 추종자.",
    icon: "📉",
    passiveSkill: {
      id: "pattern_recognition",
      name: "패턴 인식",
      description: "타워 공격속도 5% 증가",
      modifiers: [
        { target: "tower_attack_speed", operation: "multiply", value: 1.05 },
      ],
    },
    activeSkill: {
      id: "golden_cross",
      name: "골든 크로스",
      description: "4초간 적 이동속도 15% 감소",
      cooldown: 22,
      effect: { type: "speed_debuff", value: 0.15, duration: 4 },
    },
  },
  {
    id: "meme_stock_fan",
    name: "밈주식 팬",
    grade: "C",
    description: "SNS 트렌드를 따라 투자하는 소셜 투자자.",
    icon: "🦍",
    passiveSkill: {
      id: "viral_power",
      name: "바이럴 파워",
      description: "타워 공격력 5% 증가",
      modifiers: [{ target: "tower_damage", operation: "multiply", value: 1.05 }],
    },
    activeSkill: {
      id: "ape_together",
      name: "함께 가자",
      description: "코어 HP 1 회복",
      cooldown: 25,
      effect: { type: "heal", value: 1 },
    },
  },
];

// 등급별 영웅 필터링 헬퍼
export function getHeroesByGrade(grade: HeroGrade): HeroDefinition[] {
  return HEROES.filter((h) => h.grade === grade);
}

// ID로 영웅 찾기
export function getHeroById(id: string): HeroDefinition | undefined {
  return HEROES.find((h) => h.id === id);
}
