# 📘 Kiwoom API 통합 아키텍처 문서 (PRD Level)

## 🎯 목표

현재 및 앞으로 추가될 모든 Kiwoom REST/WS TR을 **절대 꼬이지 않도록** 통일된 규칙 아래 관리하는 체계를 정의한다.

시세 / 차트 / 종목 / 계좌 / 공매도 / 기관 / 대차 / 순위 / 업종 / 조건검색 / 주문 / ETF / ELW 등  
**20~50개의 TR이 늘어나도 구조가 무너지지 않도록** 설계한다.

---

# 1️⃣ 토큰 관리 (Token Layer)

## ✔ 규칙

- **토큰 획득, 저장, 만료 검사, 재발급**은 오직 한 파일에서만 관리한다.
- 페이지 / 훅 / 컴포넌트에서는 절대 `localStorage` 직접 접근 금지.
- 토큰을 사용하는 모든 API 호출은 **공용 fetch layer**에서 자동으로 처리한다.

## ✔ 파일 구조

```
src/lib/kiwoom/token/
  ├── get-token.ts           # 브라우저 저장소에서 읽기
  ├── ensure-token.ts        # 만료 검사 후 재발급
  ├── token-storage.ts       # persist 관리
  └── useKiwoomToken.ts      # React hook
```

## ✔ 외부에서는 이렇게만 사용

```ts
const { token } = useKiwoomToken();
```

토큰이 null이면 API 요청 자체가 실행되지 않도록  
각 훅(enable 조건)에서 자동 차단.

---

# 2️⃣ 공용 Fetch Layer (REST 공통 모듈)

## ✔ 규칙

모든 TR은 아래 1개의 함수만 사용해 호출한다:

```
kiwoomFetch(apiId, body)
```

여기서:

- domain 자동 분기(mockapi ⇄ api)
- 토큰 자동 부착 (Bearer)
- 오류 처리 일원화
- 응답 변환 표준화

## ✔ 파일 구조

```
src/lib/kiwoom/fetch/
  ├── kiwoom-fetch.ts         # 공용 fetch
  ├── endpoint-map.ts         # TR별 경로 정의
  └── kiwoom-error.ts         # 에러 핸들러
```

## ✔ 예시

```ts
import { kiwoomFetch } from "@/lib/kiwoom/fetch";

export const getCurrentPrice = (code: string) =>
  kiwoomFetch("FHKST01010100", {
    FID_COND_MRKT_DIV_CODE: "J",
    FID_INPUT_ISCD: code,
  });
```

이 구조면 **100개의 TR이 생겨도 절대 fetch 로직이 퍼지지 않는다.**

---

# 3️⃣ 훅(Hooks)과 페이지(Page)의 완전 분리

## ✔ 원칙

- Page는 오직 **UI와 상태 선택만** 한다.
- 데이터 요청/변환/에러/리트라이는 모두 Hook에 둔다.

## ✔ 파일 구조

```
src/hooks/kiwoom/
  ├── usePrice.ts            # 현재가
  ├── useCandle.ts           # 봉차트
  ├── useStockInfo.ts        # 종목정보
  ├── useAccount.ts          # 계좌
  ├── useShortSell.ts        # 공매도
  ├── useForeign.ts          # 기관/외국인
  ├── useRanking.ts          # 순위정보
  └── ...
```

## ✔ 예시

```ts
const { data, isLoading } = usePrice("005930");
```

페이지는 UI만 그린다:

```tsx
<PriceCard price={price.data} />
```

---

# 4️⃣ 가격 훅 (현재가 조회)

## ✔ 목적

- 현재가(TR: inquire-price)를 단일 훅으로 관리
- 자동 refetch(2초~60초 조절)
- fetch layer + token layer 자동 연동

## ✔ 구현 구조

```
src/hooks/kiwoom/usePrice.ts
```

## ✔ 사용 예시

```ts
const { data: price } = usePrice(code);
```

## ✔ 내부 처리 흐름

```
usePrice → kiwoomFetch → ensureToken → Kiwoom REST
```

---

# 5️⃣ TR 확장이 무한히 들어올 때의 처리 규칙

## ✔ 새로운 TR을 추가할 때는?

1. endpoint-map.ts에 경로 추가

```ts
export const TR = {
  PRICE: "FHKST01010100",
  ACCOUNT_BALANCE: "tt0001",
  SHORT_SELL: "ka2030",
  ...
}
```

2. Hook 파일 생성

```
useShortSell.ts
```

3. fetch 호출

```ts
kiwoomFetch(TR.SHORT_SELL, params);
```

## ❌ 절대 해서는 안 되는 것

- 페이지에서 fetch 직접 호출
- 각 페이지마다 토큰 읽기 코드 작성
- axios/fetch를 여러 곳에서 직접 사용
- TR별로 파일 여러 곳에 로직 퍼뜨림

---

# 6️⃣ 확장 가능한 최종 디렉터리 구조

```
src/
 ├── app/
 │    └── stock/[code]/page.tsx     # UI 중심
 │
 ├── hooks/
 │    └── kiwoom/
 │         ├── usePrice.ts
 │         ├── useCandle.ts
 │         ├── useStockInfo.ts
 │         ├── useAccount.ts
 │         ├── useShortSell.ts
 │         ├── useRanking.ts
 │         └── ...
 │
 ├── lib/
 │    └── kiwoom/
 │         ├── token/               # Token Layer
 │         ├── fetch/               # Fetch Layer
 │         └── transform/           # 응답 변환기
 │
 └── store/
      └── useStockStore.ts
```

---

# 📌 결론

이 구조로 만들면:

### ✅ 앞으로 TR 50개가 추가돼도 구조가 절대 꼬이지 않는다

### ✅ 토큰 처리, fetch, 훅, 페이지가 완전히 분리된다

### ✅ 유지보수/기능 확장이 몇 배 빨라진다

### ✅ 지금 개발 중인 StockDetailPage와도 100% 호환된다

---

# 📥 다운로드

👉 **[키움 API 통합 아키텍처 문서 다운로드 (kiwoom-architecture.md)](sandbox:/mnt/data/kiwoom-architecture.md)**
