# 📘 Kiwoom Stock Viewer – PRD v3.0 (완전 개정판)

> 목적: “종목 비교 + 분석” 중심 서비스  
> 환경: **모의투자 전용 / Mock 기반 개발 / 실시간 WebSocket 옵션**

---

# 1. 🎯 프로젝트 방향성과 제약조건

| 항목        | 내용                                                           |
| ----------- | -------------------------------------------------------------- |
| 서비스 목적 | 종목별 데이터를 비교·분석하기 쉽게 만드는 웹 서비스            |
| 운영 환경   | **모의투자(mock 시세 + mock WebSocket)** 전용. 실거래 금지     |
| 기술 스택   | Next.js 14(App Router), TypeScript, Zustand, React Query       |
| 스타일      | Tailwind CSS, shadcn/ui                                        |
| 데이터 원칙 | 모든 API는 Next.js `/api` route 경유. 프론트 direct 호출 금지. |
| Mock 규칙   | `/mocks/*` JSON 기반, WS는 기본 이벤트 타입 제공               |
| 구조 방향   | 도메인 분리 + 공통 컴포넌트 공유                               |

---

# 2. ⭐ 우선순위 로드맵

| 우선순위 | 기능명                    | 목적                | 난이도   |
| -------- | ------------------------- | ------------------- | -------- |
| 🥇 P1    | **종목 비교 분석 페이지** | 서비스 핵심 경험    | 🔥 High  |
| 🥈 P2    | 종목 검색 UX 강화         | 상세/비교 진입 보조 | ⚙ Medium |
| 🥉 P3    | 뉴스 · 공시               | 정보 신뢰도 확보    | ⚙ Medium |
| 🏅 P4    | 재무/지표 탭              | 장기 분석용         | ⚙ Medium |
| 🧱 P5    | 관심종목                  | 개인화 기능         | 🟢 Low   |

---

# 3. 📦 기능 명세

---

## 3.1 🥇 종목 비교 분석 페이지 (P1)

### ✔ 종목 선택 UI

- 자동완성 기반 검색
- 선택된 종목 pill로 표시
- Drag 정렬 기능
- 최소 2개, 최대 5개 선택
- 최근 검색(localStorage)

### ✔ 비교 테이블 컬럼

- 현재가
- 전일대비(%)
- 시가총액
- PER / PBR / ROE
- 거래대금
- 컬럼 정렬, 상승/하락 색상 유지

### ✔ 변동률 비교 차트

- 라인 차트(Recharts 또는 Lightweight charts)
- 기간: 1주 / 1개월 / 3개월 / 6개월
- 동기화된 hover
- 정규화(% 변화 기준점 100)

### ✔ 데이터 로딩

- React Query 캐시 staleTime 5분
- 모든 종목 병렬 호출
- 웹소켓 price 이벤트(optional)

---

## 3.2 🥈 종목 검색 UX(P2)

### ✔ 기능

- 자동완성
- 키보드 이동(↑↓ Enter)
- 최근 검색 10개
- 인기 종목(mock)
- 업종 필터

### ✔ 컴포넌트 구성

/components/search

SearchInput.tsx

AutoComplete.tsx

RecentKeywords.tsx

PopularStocks.tsx

---

## 3.3 🥉 뉴스 · 공시(P3)

### ✔ API

- NewsAPI / Yahoo Finance / mock JSON

### ✔ UI

- 제목, 요약, 출처, 날짜
- 외부 링크
- skeleton 로딩
- 종목 코드 기반 필터링

---

## 3.4 🏅 재무/지표 탭(P4)

### ✔ 제공 지표

- PER / PBR / ROE
- 영업이익률 / 부채비율
- 영업이익 / 순이익 / 매출
- 연간/분기 전환

### ✔ UI 구성

- 테이블
- sparkline 차트
- 정렬

### ✔ 데이터 정책

- 1차: mock JSON
- 2차: DART/Yahoo Finance → 서버에서만 호출
- staleTime: 1시간

---

## 3.5 🧱 관심종목 (P5)

### ✔ 기능

- ☆ 즐겨찾기
- localStorage + Zustand 저장
- 최근가 + 미니차트
- 정렬(가나다/상승률)

---

# 4. 🏗 기술 아키텍처

---

## 4.1 폴더 구조

/app
/stocks/[code]
/compare
/watchlist
/api
/stocks
/financials
/news
/components
/common
/stock
/compare
/news
/mocks
stocks.json
news.json
financials.json
/stores
useStockStore.ts
useCompareStore.ts
useWatchlistStore.ts
/types
stock.ts
financial.ts
news.ts
ws.ts

---

## 4.2 상태관리 규칙

- `useStockStore` — 종목 기본 정보
- `useCompareStore` — 종목 비교
- `useWatchlistStore` — 관심종목
- `useNewsStore` — 뉴스 리스트
- `useFinancialStore` — 재무 데이터

---

## 4.3 API 호출 정책

- `/api` route → 외부/mock 호출
- 응답은 모두 TS 타입 지정
- 에러는 `{code, message}` 통일 형태

---

## 4.4 WebSocket 이벤트 규칙

```ts
type WSMessage =
  | { type: "price"; code: string; price: number; time: string }
  | { type: "orderbook"; ... }
  | { type: "heartbeat" };

5. 📅 개발 단계

P1 – 종목 비교 분석 페이지

검색 UX 공통 모듈

뉴스/공시 개발

재무/지표

관심종목

6. 📊 KPI
제품 KPI

비교 페이지 진입률 ≥ 60%

검색 사용률 ≥ 80%

상세 페이지 체류 시간 +30%

관심종목 사용 ≥ 50%

기술 KPI

API 에러율 ≤ 1%

WebSocket 성공률 ≥ 99%

Lighthouse Performance ≥ 85

7. 🧩 품질 규칙

모든 숫자 포맷 util 통일

모바일 반응형 최적화

모든 API skeleton 로딩 제공


---

---

# ✅ **2) “세부 Task 생성” – Jira 스타일로 작성**

아래는 **각 기능(P1~P5)** 을 실제 개발 티켓 단위로 쪼갠 상세 Task 목록이야.
(그대로 Jira, Linear, Notion에 옮겨도 됨)

---

# 📌 **[P1] 종목 비교 분석 페이지 – 상세 Task**

### **[FE] 1. Compare 페이지 기본 구조 생성**
- `/compare` 라우트 생성
- 페이지 레이아웃(상단 선택 UI + 비교 테이블 + 차트 구역)

### **[FE] 2. 종목 검색/선택 모듈 연결**
- SearchInput 공유 컴포넌트 적용
- 종목 Pill UI 구현
- Drag&Drop 순서 변경 구현 (dnd-kit)

### **[FE] 3. 비교 테이블 구현**
- 컬럼 데이터 매핑
- 상승/하락 색상 규칙 적용
- 숫자 formatter 적용
- 컬럼 정렬 기능

### **[FE] 4. 변동률 비교 차트**
- Lightweight-Charts or Recharts 라인 차트
- 정규화(%) 변환 유틸 개발
- 기간 선택(1W/1M/3M/6M)

### **[FE] 5. Loading / Error / Empty State**
- skeleton 3종 제작
- Empty 시 “종목을 선택해주세요” 문구 추가

### **[API] 6. Compare API**
- `/api/compare/prices`
- 종목 여러 개 병렬 호출 → 하나의 JSON으로 묶어 반환

### **[API] 7. Mock 데이터 생성**
- `/mocks/compare/*.json`

---

# 📌 **[P2] 종목 검색 UX 강화 – 상세 Task**

### **1. SearchInput 구조 개선**
### **2. 자동완성 컴포넌트 구현**
### **3. 최근 검색 저장(localStorage)**
### **4. 인기 종목 Mock 생성**
### **5. 업종 필터 UI 개발**
### **6. 서버 캐싱(Search Query)**

---

# 📌 **[P3] 뉴스·공시 – 상세 Task**

### **[API] 1. 뉴스 API 라우트 생성**
### **[API] 2. 키워드 기반 검색 처리**
### **[API] 3. mock 뉴스 20개 생성**
### **[FE] 4. 뉴스 카드 UI 구현**
### **[FE] 5. skeleton 뉴스 카드**
### **[FE] 6. 상세 페이지 연동**

---

# 📌 **[P4] 재무/지표 탭 – 상세 Task**

### **[API] 1. `/api/financials/[code]` 구축**
### **[API] 2. mock financials JSON 생성**
### **[FE] 3. 테이블 UI**
### **[FE] 4. sparkline 차트**
### **[FE] 5. 연간/분기 전환**

---

# 📌 **[P5] 관심종목(Watchlist) – 상세 Task**

### **[FE] 1. Watchlist 페이지 생성**
### **[FE] 2. ☆ 버튼 컴포넌트화**
### **[FE] 3. Zustand + localStorage 연동**
### **[FE] 4. 미니 차트 추가**
### **[FE] 5. 정렬 기능(가나다/상승률)**

---

# 🎉 완료!

리오가 원하는:

✔ **PRD 전체 MD 파일 버전**
✔ **세부 개발 Task 쪼개기**

모두 끝났어!

원한다면 다음도 해줄 수 있어:

### ➤ 1) GitHub repo 구조 자동 생성 (폴더 + 파일 템플릿)
### ➤ 2) Compare 페이지(P1) 실제 코드 시작
### ➤ 3) API mock JSON 자동 생성
### ➤ 4) 주간 개발 계획표 만들어주기

원하는 번호 골라줘!
```
