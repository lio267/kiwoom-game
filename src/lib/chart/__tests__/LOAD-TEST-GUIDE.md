# 차트 API 로드 테스트 가이드

## 개요

서버리스/멀티 인스턴스 환경에서 캐시 전략의 효과를 측정하기 위한 가이드.

## 환경별 호출량 비교

### 단일 인스턴스 (in-memory 캐시)

```
┌─────────────────────────────────────────────────────────────┐
│                     단일 서버 인스턴스                         │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              In-Memory Cache                         │   │
│  │   - 캐시 적중률: 높음 (동일 요청은 1회만 API 호출)        │   │
│  │   - Request Coalescing: 동시 요청 병합 가능              │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

**시나리오: 10명의 사용자가 동시에 삼성전자(005930) 일봉 조회**

| 항목 | 수치 |
|------|------|
| 캐시 유효 기간 (장중) | 10초 |
| 첫 요청 시 API 호출 | 1회 |
| 이후 9명 요청 | 캐시에서 응답 |
| **총 API 호출** | **1회** |
| 절감률 | 90% |

---

### 멀티 인스턴스 (in-memory 캐시만, Redis 없음)

```
┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
│    인스턴스 #1       │  │    인스턴스 #2       │  │    인스턴스 #3       │
│  ┌───────────────┐  │  │  ┌───────────────┐  │  │  ┌───────────────┐  │
│  │ Local Cache   │  │  │  │ Local Cache   │  │  │  │ Local Cache   │  │
│  │ (독립적)       │  │  │  │ (독립적)       │  │  │  │ (독립적)       │  │
│  └───────────────┘  │  │  └───────────────┘  │  │  └───────────────┘  │
└─────────────────────┘  └─────────────────────┘  └─────────────────────┘
         │                        │                        │
         └────────────────────────┼────────────────────────┘
                                  │
                    ┌─────────────▼─────────────┐
                    │       Kiwoom API          │
                    │  (각 인스턴스별로 호출)      │
                    └───────────────────────────┘
```

**시나리오: 10명의 사용자가 3개 인스턴스에 분산되어 삼성전자 일봉 조회**

| 항목 | 수치 |
|------|------|
| 인스턴스 수 | 3개 |
| 인스턴스당 첫 요청 | 각 1회 API 호출 |
| **총 API 호출** | **최대 3회** (각 인스턴스에서 1회씩) |
| 절감률 | 70% |

**문제점:**
- 같은 데이터를 여러 인스턴스에서 중복 조회
- 8050 에러 발생 확률 증가 (총 호출량 증가)
- 서킷브레이커가 인스턴스별로 동작하여 일관성 없음

---

### 멀티 인스턴스 + Redis 공유 캐시

```
┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
│    인스턴스 #1       │  │    인스턴스 #2       │  │    인스턴스 #3       │
│  ┌───────────────┐  │  │  ┌───────────────┐  │  │  ┌───────────────┐  │
│  │ Local Cache   │  │  │  │ Local Cache   │  │  │  │ Local Cache   │  │
│  │ (1차 캐시)     │  │  │  │ (1차 캐시)     │  │  │  │ (1차 캐시)     │  │
│  └───────────────┘  │  │  └───────────────┘  │  │  └───────────────┘  │
└─────────┬───────────┘  └─────────┬───────────┘  └─────────┬───────────┘
          │                        │                        │
          └────────────────────────┼────────────────────────┘
                                   │
                    ┌──────────────▼──────────────┐
                    │      Redis (공유 캐시)        │
                    │  - 캐시 데이터 공유            │
                    │  - 서킷브레이커 상태 공유       │
                    └──────────────┬──────────────┘
                                   │
                    ┌──────────────▼──────────────┐
                    │        Kiwoom API           │
                    │    (전체 인스턴스 통합 1회)    │
                    └─────────────────────────────┘
```

**시나리오: 10명의 사용자가 3개 인스턴스에 분산되어 삼성전자 일봉 조회**

| 항목 | 수치 |
|------|------|
| 인스턴스 수 | 3개 |
| Redis 캐시 확인 | 모든 인스턴스에서 공유 |
| 첫 요청 시 API 호출 | 1회 |
| 이후 모든 요청 | Redis 캐시에서 응답 |
| **총 API 호출** | **1회** |
| 절감률 | 90% |

---

## 호출량 계산 공식

### 공유 캐시 없음

```
총 API 호출 = min(동시 사용자 수, 인스턴스 수) × (요청 주기 / 캐시 TTL)
```

예시 (장중, TTL=10초, 3개 인스턴스):
- 10명 사용자, 1분간 매 10초마다 조회
- = min(10, 3) × (60/10) = 3 × 6 = 18회

### 공유 캐시 있음

```
총 API 호출 = 요청 주기 / 캐시 TTL
```

예시 (장중, TTL=10초):
- 10명 사용자, 1분간 매 10초마다 조회
- = 60/10 = 6회

**절감량 = 18 - 6 = 12회 (66% 절감)**

---

## 로드 테스트 스크립트

### 1. 기본 부하 테스트 (autocannon)

```bash
# autocannon 설치
npm install -g autocannon

# 단일 종목 부하 테스트 (10초, 100 connections)
autocannon -c 100 -d 10 http://localhost:3000/api/chart/005930?timeframe=DAY

# 다중 종목 부하 테스트
autocannon -c 50 -d 10 \
  --on-port 'http://localhost:3000/api/chart/005930?timeframe=DAY' \
  --on-port 'http://localhost:3000/api/chart/000660?timeframe=DAY' \
  --on-port 'http://localhost:3000/api/chart/035420?timeframe=DAY'
```

### 2. 시나리오 기반 테스트 (k6)

```javascript
// load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '30s', target: 10 },  // 워밍업
    { duration: '1m', target: 50 },   // 부하 증가
    { duration: '30s', target: 100 }, // 피크
    { duration: '30s', target: 0 },   // 쿨다운
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],  // 95% 요청이 500ms 이내
    errors: ['rate<0.1'],              // 에러율 10% 미만
  },
};

const SYMBOLS = ['005930', '000660', '035420', '005380', '051910'];
const TIMEFRAMES = ['DAY', 'WEEK', 'MONTH'];

export default function() {
  const symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
  const timeframe = TIMEFRAMES[Math.floor(Math.random() * TIMEFRAMES.length)];

  const res = http.get(
    `http://localhost:3000/api/chart/${symbol}?timeframe=${timeframe}`
  );

  const success = check(res, {
    'status is 200': (r) => r.status === 200,
    'has data or stale fallback': (r) => {
      const body = JSON.parse(r.body);
      return body.data !== null || body.meta?.source === 'stale_fallback';
    },
    'response time < 500ms': (r) => r.timings.duration < 500,
  });

  errorRate.add(!success);

  sleep(Math.random() * 2); // 0-2초 랜덤 대기
}
```

실행:
```bash
# k6 설치 후
k6 run load-test.js
```

### 3. 캐시 효과 측정 스크립트

```typescript
// measure-cache-effectiveness.ts
// 실행: npx tsx measure-cache-effectiveness.ts

async function measureCacheEffectiveness() {
  const BASE_URL = 'http://localhost:3000/api/chart';
  const SYMBOL = '005930';
  const CONCURRENT_REQUESTS = 10;
  const ITERATIONS = 5;

  console.log('캐시 효과 측정 시작\n');

  let totalFresh = 0;
  let totalCache = 0;
  let totalStale = 0;

  for (let i = 0; i < ITERATIONS; i++) {
    console.log(`=== Iteration ${i + 1}/${ITERATIONS} ===`);

    // 동시 요청 발생
    const requests = Array.from({ length: CONCURRENT_REQUESTS }, () =>
      fetch(`${BASE_URL}/${SYMBOL}?timeframe=DAY&t=${Date.now()}`)
        .then(r => r.json())
    );

    const results = await Promise.all(requests);

    const sources = results.map(r => r.meta?.source);
    const fresh = sources.filter(s => s === 'fresh').length;
    const cache = sources.filter(s => s === 'cache').length;
    const stale = sources.filter(s => s === 'stale_fallback').length;

    totalFresh += fresh;
    totalCache += cache;
    totalStale += stale;

    console.log(`  Fresh: ${fresh}, Cache: ${cache}, Stale: ${stale}`);

    // 캐시 TTL 대기 (장중 10초)
    await new Promise(r => setTimeout(r, 2000));
  }

  const total = totalFresh + totalCache + totalStale;
  console.log('\n=== 최종 결과 ===');
  console.log(`Fresh 응답: ${totalFresh} (${(totalFresh/total*100).toFixed(1)}%)`);
  console.log(`Cache 응답: ${totalCache} (${(totalCache/total*100).toFixed(1)}%)`);
  console.log(`Stale 응답: ${totalStale} (${(totalStale/total*100).toFixed(1)}%)`);
  console.log(`\n캐시 절감률: ${((totalCache + totalStale) / total * 100).toFixed(1)}%`);
}

measureCacheEffectiveness().catch(console.error);
```

---

## 모니터링 체크리스트

### 테스트 전

- [ ] 환경 변수 확인
  - `REDIS_URL` 설정 여부 (공유 캐시)
  - `CHART_CACHE_REDIS_ENABLED` 설정 여부

### 테스트 중 모니터링

- [ ] `/api/chart/status` 엔드포인트로 서비스 상태 확인
  - 서킷브레이커 상태 (closed/open/half_open)
  - 8050 쿨다운 활성화 여부
  - Rate Limiter 큐 상태

### 테스트 후 확인

- [ ] 총 API 호출 횟수
- [ ] 캐시 적중률 (cache + stale_fallback / total)
- [ ] 에러율 (특히 8050, QUEUE_TIMEOUT)
- [ ] P95 응답 시간

---

## Redis 설정 (Upstash 권장)

### Upstash REST API (서버리스 최적화)

```env
REDIS_URL=https://your-endpoint.upstash.io
UPSTASH_REDIS_REST_URL=https://your-endpoint.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token

# 차트 캐시 Redis 활성화
CHART_CACHE_REDIS_ENABLED=true
```

### ioredis (전통적 Redis)

```env
REDIS_URL=redis://localhost:6379
CHART_CACHE_REDIS_ENABLED=true
```

---

## 예상 효과 요약

| 환경 | 캐시 전략 | 10명 동시 요청 시 API 호출 | 절감률 |
|------|-----------|---------------------------|--------|
| 단일 인스턴스 | In-memory | 1회 | 90% |
| 3개 인스턴스 | In-memory만 | 최대 3회 | 70% |
| 3개 인스턴스 | Redis 공유 | 1회 | 90% |
| 10개 인스턴스 | In-memory만 | 최대 10회 | 0% |
| 10개 인스턴스 | Redis 공유 | 1회 | 90% |

**결론**: 서버리스/멀티 인스턴스 환경에서 Redis 공유 캐시는 필수.
