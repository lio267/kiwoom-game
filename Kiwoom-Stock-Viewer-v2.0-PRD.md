# 🧩 [PRD] Kiwoom Stock Viewer v2.0 — 확장 버전

## 1️⃣ 프로젝트 개요

**프로젝트명:** Kiwoom Stock Viewer v2.0  
**목적:**  
- 기존 모의 시세/차트 기능을 확장하여 **홈 대시보드, 관심종목, 포트폴리오** 페이지 추가  
- “실제 주식 플랫폼처럼” 종목 탐색 → 분석 → 관리 → 자동매매로 이어지는 흐름 완성  
- Next.js App Router + Zustand + React Query 기반의 확장 가능한 구조 유지  

---

## 2️⃣ 핵심 기능 요약

| 구분 | 기능명 | 설명 |
|------|--------|------|
| 홈 | 대시보드 | 코스피/코스닥 지수, 급등주, 관심종목, 뉴스 카드 표시 |
| 종목 | 상세 조회 | 현재가, 변동률, 실시간 체결, 차트 |
| 관심종목 | Watchlist | 즐겨찾기한 종목 실시간 추적 |
| 포트폴리오 | Portfolio | 보유 종목, 평가금액, 손익률, 자산 분포 시각화 |
| 실시간 | WebSocket 반영 | 체결가 및 호가 실시간 갱신 |
| 상태 | 전역 상태 관리 | Zustand + React Query |
| UI | Skeleton / Card / Tab | shadcn/ui + Tailwind로 반응형 구성 |

---

## 3️⃣ 시스템 아키텍처 (확장 구조)

```
📦 kiwoom-restart
└── src/
    ├── app/
    │   ├── page.tsx               # 홈 (MarketSummary, TopStocks 등)
    │   ├── stock/[code]/page.tsx  # 종목 상세
    │   ├── watchlist/page.tsx     # 관심종목
    │   ├── portfolio/page.tsx     # 포트폴리오
    │   ├── trade/page.tsx         # 자동매매 (향후 단계)
    │   ├── news/page.tsx          # 뉴스 & 공시 (향후 단계)
    │   └── layout.tsx             # 전역 Layout (Providers, Navbar)
    │
    ├── components/
    │   ├── home/
    │   │   ├── MarketSummary.tsx
    │   │   ├── TopStocks.tsx
    │   │   ├── WatchlistPreview.tsx
    │   │   └── NewsFeed.tsx
    │   │
    │   ├── stock/
    │   │   ├── StockHeader.tsx
    │   │   ├── Chart.tsx
    │   │   ├── OrderBook.tsx
    │   │   └── TimeSelector.tsx
    │   │
    │   ├── watchlist/
    │   │   ├── WatchlistTable.tsx
    │   │   └── MiniChart.tsx
    │   │
    │   ├── portfolio/
    │   │   ├── PortfolioSummary.tsx
    │   │   ├── HoldingsTable.tsx
    │   │   └── ProfitChart.tsx
    │   │
    │   └── ui/                    # 공통 UI 컴포넌트
    │
    ├── hooks/
    │   ├── useCandleQuery.ts
    │   ├── useRealtimeQuote.ts
    │   ├── useKiwoomToken.ts
    │   ├── useWatchlist.ts        # 관심종목 상태
    │   └── usePortfolio.ts        # 포트폴리오 상태
    │
    ├── store/
    │   ├── useStockStore.ts
    │   ├── useUserStore.ts
    │   └── useTradeStore.ts
    │
    ├── lib/
    │   ├── provider/
    │   │   ├── react-query-provider.tsx
    │   │   └── kiwoom-rest.ts
    │   ├── util/
    │   │   ├── kiwoom-fetcher.ts
    │   │   ├── formatters.ts
    │   │   └── math.ts
    │   └── type/
    │       ├── candle.ts
    │       ├── stock.ts
    │       ├── portfolio.ts
    │       └── index.ts
    │
    └── styles/
        └── globals.css
```

---

## 4️⃣ 페이지별 상세 기능

### 🏠 Home (`/`)
**목표:** 대시보드 중심의 메인 페이지

| 컴포넌트 | 기능 |
|-----------|------|
| `MarketSummary` | 코스피/코스닥/나스닥 실시간 지수 |
| `TopStocks` | 급등주 / 거래량 상위 리스트 |
| `WatchlistPreview` | 즐겨찾기한 종목 간략 표시 |
| `NewsFeed` | 관련 뉴스 카드 |

---

### 📈 Stock Detail (`/stock/[code]`)
**목표:** 종목의 모든 정보와 차트를 한눈에 표시

| 컴포넌트 | 기능 |
|-----------|------|
| `StockHeader` | 종목명, 현재가, 변동률, 거래량 |
| `Chart` | 봉차트 (일/주/월/분봉) |
| `OrderBook` | 실시간 호가 |
| `TradeHistory` | 체결 내역 |
| `FinancialInfo` | PER, EPS, 시가총액 등 |

---

### ⭐ Watchlist (`/watchlist`)
**목표:** 관심 종목 실시간 추적

| 컴포넌트 | 기능 |
|-----------|------|
| `WatchlistTable` | 관심종목 목록 표시 |
| `MiniChart` | 각 종목의 미니 차트 |
| `useWatchlist` | Zustand persist로 로컬저장 |
| `WebSocket 연동` | 가격 자동 업데이트 |

---

### 💼 Portfolio (`/portfolio`)
**목표:** 자산 현황 및 손익 분석

| 컴포넌트 | 기능 |
|-----------|------|
| `PortfolioSummary` | 총 자산, 수익률, 평가금액 |
| `HoldingsTable` | 보유 종목 및 손익률 |
| `ProfitChart` | 일별 수익률 그래프 |
| `usePortfolio` | Zustand + Mock API 연동 |

---

### ⚙️ Trade (향후 단계)
**목표:** 자동매매 전략 실행 UI
- 전략 생성 / 편집
- 조건별 매수·매도 로그
- 백테스트 결과 시각화

---

## 5️⃣ 데이터 플로우 (확장 버전)

```
[User] ─▶ [Next.js Client]
               │
               ▼
         useCandleQuery (React Query)
               │
               ▼
         kiwoom-rest.ts → fetcher.ts
               │
               ▼
     [Kiwoom REST / WS API]
               │
               ▼
     Zustand Store ← WebSocket 실시간 반영
               │
               ▼
        컴포넌트 (StockHeader, Chart, Watchlist 등)
```

---

## 6️⃣ 기술 스택

| 분류 | 기술 |
|------|------|
| 프레임워크 | Next.js (App Router) |
| 언어 | TypeScript |
| 스타일 | TailwindCSS + shadcn/ui |
| 상태관리 | Zustand + React Query |
| 차트 | Lightweight Charts / Recharts |
| API | Kiwoom OpenAPI+ (REST + WebSocket) |
| 배포 | Vercel (모의 환경) |

---

## 7️⃣ UI/UX 가이드

- 반응형 카드 그리드 (3단 → 1단)
- shadcn `<Card>`, `<Tabs>`, `<Skeleton>` 적극 활용
- 로딩 중 상태 표시로 hydration mismatch 방지
- 다크모드 지원
- 상단 Navbar + Sidebar Layout 통합

---

## 8️⃣ 확장 로드맵

| 단계 | 목표 | 설명 |
|------|------|------|
| v1.0 | 시세/차트 뷰어 | 기존 버전 |
| v2.0 | 홈·관심·포트폴리오 | 현재 단계 |
| v3.0 | 자동매매 / 백테스트 | 전략 기반 트레이딩 |
| v4.0 | 실거래 전환 | 실제 API Key 전환 |
| v5.0 | AI 뉴스 요약 / 추천 | OpenAI API 연동 |

---

## ✅ 결론

Kiwoom Stock Viewer v2.0은  
“단순 차트 뷰어 → 실제 트레이딩 서비스로 가는 중간단계”입니다.

- **홈**에서 시장 요약과 인기 종목을 보고,  
- **종목 상세**에서 실시간 차트와 데이터를 확인하고,  
- **관심종목 / 포트폴리오**에서 나의 종목을 관리하며,  
- 이후 **자동매매**로 자연스럽게 확장할 수 있는 구조를 만듭니다.

이 PRD를 기준으로 바로 **홈 / 관심종목 / 포트폴리오 페이지를 병렬 개발**할 수 있습니다.
