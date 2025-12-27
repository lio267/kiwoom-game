# 통합 체크리스트

새로 생성된 전략 카드 시스템과 스틱맨 시스템을 기존 게임에 연결하기 위한 가이드입니다.

---

## 1. page.tsx 수정

### 1.1 임포트 추가

```tsx
// 기존 GachaPanel 대신 CardPanel 사용
import { CardPanel } from "./components/cards";
import { StickmanPanel } from "./components/stickman";
import { useCardStore } from "@/lib/strategy-cards";
import { useStickmanStore } from "@/lib/stickman";
```

### 1.2 HeroPanel → CardPanel 교체

기존:
```tsx
<HeroPanel ... />
```

변경:
```tsx
<CardPanel
  gold={gold}
  gems={gems}
  onSpendGold={(amount) => { /* gold 차감 로직 */ }}
  onSpendGems={(amount) => { /* gems 차감 로직 */ }}
/>
```

### 1.3 StickmanPanel 추가

```tsx
<StickmanPanel
  gold={gold}
  onSpendGold={(amount) => {
    if (gold >= amount) {
      setGold(prev => prev - amount);
      return true;
    }
    return false;
  }}
  waypoints={waypoints}  // 경로 웨이포인트 배열
  phase={phase}          // 게임 페이즈
/>
```

---

## 2. useGameStore 수정 (게임 로직 연동)

### 2.1 카드 모디파이어 적용

`/src/lib/game/stores/useGameStore.ts` 또는 해당하는 게임 스토어에서:

```tsx
import { useCardStore } from "@/lib/strategy-cards";

// 게임 스토어 내부에서 카드 효과 가져오기
const cardModifiers = useCardStore.getState().getActiveModifiers();

// 타워 데미지 계산 시
const actualDamage = baseDamage * (1 + cardModifiers.towerDamagePct / 100);

// 타워 공격 속도 계산 시
const actualAttackSpeed = baseSpeed * (1 - cardModifiers.towerAttackSpeedPct / 100);

// 골드 보상 계산 시
const actualGoldReward = baseReward * (1 + cardModifiers.goldRewardPct / 100);

// 유지비 계산 시
const actualMaintenance = baseCost * (1 - cardModifiers.maintenanceCostPct / 100);

// 적 이동속도 감소
const actualEnemySpeed = baseEnemySpeed * (1 - cardModifiers.enemySpeedPct / 100);

// 코어 최대 HP
const coreMaxHp = baseCoreHp + cardModifiers.coreMaxHpFlat;

// 웨이브 시작 골드 보너스
const waveStartGold += cardModifiers.waveGoldBonusFlat;
```

### 2.2 유틸 함수 활용

`cardEffects.ts`에서 제공하는 함수 사용:

```tsx
import {
  computeTowerDamage,
  computeTowerAttackSpeed,
  computeGoldReward,
  computeMaintenanceCost,
  computeEnemySpeed,
  computeCoreMaxHp,
  computeWaveGoldBonus,
} from "@/lib/strategy-cards";

// 예시
const damage = computeTowerDamage(tower.baseDamage, cardModifiers);
```

---

## 3. 스틱맨 전투 시스템 연동

### 3.1 게임 루프에서 스틱맨 업데이트

`GameCanvas.tsx` 또는 게임 루프에서:

```tsx
import { useStickmanStore } from "@/lib/stickman";

// 게임 루프 내에서
const { activeStickman, updateStickman } = useStickmanStore.getState();

// 매 프레임마다 호출 (enemies는 현재 적 배열)
if (activeStickman) {
  const result = updateStickman(enemies, deltaTime, cardModifiers);

  // 스틱맨이 적에게 데미지를 입힌 경우
  if (result.damagedEnemies.length > 0) {
    result.damagedEnemies.forEach(({ enemyId, damage }) => {
      // 해당 적에게 데미지 적용
      applyDamageToEnemy(enemyId, damage);
    });
  }
}
```

### 3.2 적이 스틱맨에게 데미지 입히기

```tsx
import { useStickmanStore } from "@/lib/stickman";

// 적이 스틱맨 근처에 있을 때
const { damageStickman } = useStickmanStore.getState();

// 적의 공격 시
const killed = damageStickman(enemyDamage);
if (killed) {
  // 스틱맨 사망 처리 (쿨다운 자동 시작됨)
}
```

---

## 4. GameCanvas.tsx 확인사항

이미 업데이트된 `GameCanvas.tsx`에서:

- ✅ 화살 프로젝타일 렌더링 (`drawArrow` 함수)
- ✅ 타워 반동 애니메이션 (`towerFiringState` 관리)
- ✅ 스틱맨 렌더링 (`drawStickman` 함수)
- ✅ 스틱맨 상태 표시 (HP 바, 상태 텍스트)

### 확인할 부분

```tsx
// 적 배열이 스틱맨 updateStickman에 전달되는지 확인
const stickmanResult = updateStickman(enemies, deltaTime, stickmanModifiers);

// 결과에서 데미지 처리
stickmanResult.damagedEnemies.forEach(({ enemyId, damage }) => {
  // 기존 적 데미지 시스템과 연동
});
```

---

## 5. localStorage 마이그레이션

### 5.1 기존 영웅 데이터 정리

기존 `liv-defense:heroes` 키가 있다면 삭제하거나 무시:

```tsx
// 앱 시작 시 (선택사항)
if (localStorage.getItem('liv-defense:heroes')) {
  localStorage.removeItem('liv-defense:heroes');
}
```

### 5.2 새 데이터 키

- `liv-defense:cards` - 카드 소유/장착 정보
- `liv-defense:stickman` - 스틱맨 업그레이드 레벨, 통계

---

## 6. 기존 파일 삭제/교체

### 삭제해도 되는 파일

- `/src/lib/heroes/` - 기존 영웅 시스템 전체
- `/src/app/practice/components/gacha/GachaPanel.tsx` - 기존 가챠 패널
- `/src/app/practice/components/hero/` - 기존 영웅 UI

### 유지할 파일

- `/src/app/practice/components/gacha/HelpDialog.tsx` - 업데이트됨
- `/src/app/practice/GameCanvas.tsx` - 업데이트됨

---

## 7. 타입 연동

### 7.1 적(Enemy) 타입에 필요한 필드

스틱맨 시스템이 적을 인식하려면:

```tsx
interface Enemy {
  id: string;
  x: number;
  y: number;
  hp: number;
  // ... 기타 필드
}
```

### 7.2 타워 발사 상태 타입

```tsx
interface TowerFiringState {
  towerId: string;
  firedAt: number;  // Date.now()
}
```

---

## 8. 빠른 테스트 체크리스트

- [ ] 카드 뽑기 (싱글/10연차) 동작 확인
- [ ] 카드 장착/해제 동작 확인
- [ ] 카드 레벨업 동작 확인
- [ ] 장착된 카드 효과가 타워 데미지에 반영되는지 확인
- [ ] 스틱맨 소환 동작 확인
- [ ] 스틱맨 이동 (경로 따라) 확인
- [ ] 스틱맨 공격 애니메이션 확인
- [ ] 스틱맨 사망 후 쿨다운 확인
- [ ] 스틱맨 업그레이드 동작 확인
- [ ] 타워 화살 발사 시각 효과 확인
- [ ] 타워 반동 애니메이션 확인
- [ ] 페이지 새로고침 후 데이터 유지 확인

---

## 9. 주요 파일 위치

```
src/
├── lib/
│   ├── strategy-cards/
│   │   ├── types.ts              # 카드 타입 정의
│   │   ├── data/cards.ts         # 18개 카드 데이터
│   │   ├── stores/cardStore.ts   # Zustand 스토어
│   │   ├── utils/cardEffects.ts  # 효과 계산 유틸
│   │   └── index.ts              # 통합 익스포트
│   │
│   └── stickman/
│       ├── types.ts              # 스틱맨 타입 정의
│       ├── stores/stickmanStore.ts
│       ├── render/canvasRenderer.ts
│       └── index.ts
│
└── app/practice/
    ├── GameCanvas.tsx            # 업데이트됨
    └── components/
        ├── cards/
        │   ├── CardPanel.tsx
        │   ├── CardPullTab.tsx
        │   ├── CardListTab.tsx
        │   ├── CardEquipTab.tsx
        │   └── PullResultDisplay.tsx
        │
        ├── stickman/
        │   └── StickmanPanel.tsx
        │
        └── gacha/
            └── HelpDialog.tsx    # 업데이트됨
```

---

## 10. 문제 해결

### "Cannot find module" 에러

```bash
npm run build
```

TypeScript 경로 확인: `tsconfig.json`의 `paths` 설정

### 카드 효과가 적용되지 않음

1. `useCardStore.getState().getActiveModifiers()` 호출 확인
2. 카드가 장착되어 있는지 확인 (`equippedCards` 배열)
3. 모디파이어 값이 실제 계산에 적용되는지 확인

### 스틱맨이 움직이지 않음

1. `waypoints` 배열이 올바르게 전달되는지 확인
2. `updateStickman`이 게임 루프에서 호출되는지 확인
3. `deltaTime` 값이 올바른지 확인

### localStorage 데이터가 로드되지 않음

1. 브라우저 개발자 도구 > Application > Local Storage 확인
2. `liv-defense:cards`, `liv-defense:stickman` 키 존재 여부 확인
3. Zustand persist 버전 충돌 확인 (버전 업데이트 시 migrate 함수 필요)
