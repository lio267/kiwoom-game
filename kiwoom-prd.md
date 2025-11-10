# 🧩 [PRD] Kiwoom Stock Viewer (모의 버전)

## 1️⃣ 프로젝트 개요
**프로젝트명:** Kiwoom Stock Viewer  
**목적:**  
- 키움증권 Open API+ REST/WS 기반으로 **국내 주식 실시간 데이터** 및 **봉차트 시각화** 기능 제공  
- Next.js App Router + React Query + Zustand로 클라이언트 상태 관리  
- 모의투자용 환경에서 실시간 시세, 차트, 종목 검색 기능을 테스트  

---

## 2️⃣ 핵심 기능 요약

| 구분 | 기능명 | 설명 |
|------|--------|------|
| 인증 | Access Token 발급 | Kiwoom API 인증 (모의환경) |
| 종목 | 종목 검색 | 종목 코드 + 이름으로 조회 |
| 데이터 | 시세 조회 | 현재가, 전일비, 거래량 등 |
| 차트 | 년봉/월봉/주봉/일봉/분봉 조회 | API에서 봉차트 데이터 요청 및 시각화 |
| 실시간 | 실시간 체결/호가 수신 | WebSocket 구독 |
| UI | 반응형 차트 & 리스트 | shadcn/ui, TailwindCSS 기반 구성 |
| 상태 | 전역 상태 관리 | Zustand + React Query Provider |
| 저장 | 토큰/설정 로컬 저장 | localStorage (자동 토큰갱신 포함) |

---

## 3️⃣ 시스템 아키텍처

```
📦 kiwoom-restart
├── src/
│   ├── app/
│   │   ├── page.tsx              # 홈: 종목 리스트 + 기본 차트
│   │   ├── layout.tsx            # 전역 Layout (QueryProvider, Zustand 등)
│   │   └── stock/[code]/page.tsx # 개별 종목 상세 (차트 + 시세)
│   │
│   ├── components/
│   │   ├── Chart.tsx             # 차트 렌더링 (Recharts / lightweight-charts)
│   │   ├── StockList.tsx         # 종목 리스트 테이블
│   │   ├── StockHeader.tsx       # 현재가 / 변동률 표시
│   │   └── TimeSelector.tsx      # 일봉/주봉/월봉/분봉 선택 탭
│   │
│   ├── hooks/
│   │   ├── useCandleQuery.ts     # React Query로 봉차트 데이터
│   │   ├── useRealtimeQuote.ts   # WebSocket 시세 구독
│   │   └── useKiwoomToken.ts     # Access Token 관리
│   │
│   ├── lib/
│   │   ├── provider/
│   │   │   ├── react-query-provider.tsx
│   │   │   ├── token-provider.ts
│   │   │   └── kiwoom-rest.ts
│   │   │
│   │   ├── util/
│   │   │   ├── kiwoom-fetcher.ts
│   │   │   ├── date.ts
│   │   │   └── add-comma.ts
│   │   │
│   │   └── type/
│   │       ├── account-eval.ts
│   │       ├── candle.ts
│   │       ├── stock.ts
│   │       └── index.ts
│   │
│   ├── store/
│   │   ├── useStockStore.ts
│   │   └── useUserStore.ts
│   │
│   └── styles/
│       └── globals.css
│
├── public/
│   ├── icons/
│   └── logos/
│
├── package.json
└── tsconfig.json
```

---

## 4️⃣ 기술 스택

| 분류 | 기술 |
|------|------|
| 프론트엔드 | **Next.js (App Router)**, **TypeScript**, **TailwindCSS**, **shadcn/ui** |
| 상태 관리 | **Zustand**, **React Query** |
| 차트 | **Recharts** 또는 **TradingView Lightweight Charts** |
| API | **Kiwoom Open API+ (REST & WebSocket)** |
| 인증 | **Kiwoom Access Token (mock mode)** |
| 배포 | **Vercel** (모의 환경용) |

---

## 5️⃣ 데이터 플로우

```
[사용자] ─▶ [Next.js Client]
               │
               ▼
         useCandleQuery (React Query)
               │
               ▼
         kiwoom-rest.ts
               │
        (→ util/kiwoom-fetcher.ts)
               │
               ▼
    [Kiwoom OpenAPI+ REST 서버]
               │
               ▼
       JSON 응답 → 캐싱 → UI 반영
```

WebSocket은 별도:
```
[Kiwoom WS] ─▶ useRealtimeQuote → Zustand → StockHeader 컴포넌트
```

---

## 6️⃣ 토큰 흐름 (자동화 설계)

1. `useKiwoomToken()` hook이 로컬스토리지 확인  
2. 없거나 만료 시 → `token-provider.ts` 에서 발급 API 호출  
3. 응답 토큰을 `localStorage`에 저장하고  
   `kiwoom-fetcher.ts`에서 자동으로 header에 삽입  
4. 401 발생 시 → refresh 후 재시도  

---

## 7️⃣ API 설계 요약

| 기능 | HTTP | 엔드포인트 | 예시 파라미터 | 비고 |
|------|------|-------------|----------------|------|
| 토큰 발급 | POST | `/oauth2/tokenP` | appkey, secretkey | 24시간 유효 |
| 일봉차트 조회 | GET | `/uapi/domestic-stock/v1/quotations/inquire-daily-itemchartprice` | FID_INPUT_ISCD(종목코드), FID_PERIOD_DIV_CODE('D') | |
| 분봉차트 조회 | GET | `/uapi/domestic-stock/v1/quotations/inquire-time-itemchartprice` | unit=1/3/5/10 | |
| 현재가조회 | GET | `/uapi/domestic-stock/v1/quotations/inquire-price` | FID_COND_MRKT_DIV_CODE=J | |
| 실시간체결 | WS | `/ws` | JSON subscription | |

---

## 8️⃣ 향후 확장 계획

| 단계 | 목표 | 설명 |
|------|------|------|
| 1단계 | REST 기반 시세/차트 완성 | 일봉~분봉 + 종목검색 |
| 2단계 | WebSocket 실시간 반영 | 체결가/호가 자동 갱신 |
| 3단계 | 거래 기능 (모의주문) | 매수/매도 API 연동 |
| 4단계 | 대시보드/포트폴리오 | 평가손익, 잔고조회 |
| 5단계 | 실거래 전환 | 실제 Kiwoom API Key로 교체 |

---

## ✅ PRD 요약 결론
이 설계서대로라면:
- 개발 파일 구조가 **변경될 이유가 거의 없음**
- Kiwoom API 교체나 확장도 최소한의 수정으로 가능
- 리팩터링 시에도 hook / lib / provider 단위로 유지보수 용이
