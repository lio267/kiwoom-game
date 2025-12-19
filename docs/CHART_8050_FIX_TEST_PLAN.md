# 차트 8050 오류 수정 테스트 플랜

## 변경 사항 요약

| 구분 | 변경 전 | 변경 후 |
|------|--------|--------|
| Rate Limit | chart.ts에서 미적용 | 모든 차트 fetch에 500ms 간격 적용 |
| 서킷브레이커 | 없음 | 60초 내 5회 실패 시 오픈 (30초 유지) |
| 캐시 | inflight dedupe만 | TTL 캐시 + stale fallback 추가 |
| UX | 빈 화면 | stale 데이터 표시 + 재시도 버튼 |
| 로깅 | console.warn | 구조화 JSON 로그 |

---

## 1. 로컬에서 8050 강제 재현 (모킹)

### 방법 1: 환경변수로 Mock API 활성화

```bash
# .env.local
NEXT_PUBLIC_KIWOOM_USE_MOCK=true
NEXT_PUBLIC_KIWOOM_MOCK_API_URL=http://localhost:3001
```

### 방법 2: Mock 서버 실행

```typescript
// mock-server.ts (별도 파일)
import express from 'express';

const app = express();
let requestCount = 0;

app.use(express.json());

// 차트 API Mock - 3회 중 1회 8050 반환
app.post('/api/dostk/chart', (req, res) => {
  requestCount++;

  // 매 3번째 요청마다 8050 에러
  if (requestCount % 3 === 0) {
    return res.json({
      return_code: 8050,
      return_msg: "지정단말기 인증 실패",
    });
  }

  // 정상 응답
  res.json({
    return_code: 0,
    stk_dt_pole_chart_qry: [
      { base_dt: "20241218", open_pric: "50000", high_pric: "51000", low_pric: "49000", cur_prc: "50500", acc_trde_qty: "1000000" },
      { base_dt: "20241217", open_pric: "49500", high_pric: "50500", low_pric: "49000", cur_prc: "50000", acc_trde_qty: "900000" },
    ],
  });
});

app.listen(3001, () => console.log('Mock server on :3001'));
```

### 방법 3: fetch 인터셉트

```typescript
// 개발 환경에서만 사용 - src/lib/kiwoom/fetch/__tests__/mock-8050.ts
export function enable8050Mock() {
  const originalFetch = globalThis.fetch;
  let callCount = 0;

  globalThis.fetch = async (...args) => {
    const url = args[0]?.toString() ?? '';

    // 차트 API 요청인 경우
    if (url.includes('/api/dostk/chart')) {
      callCount++;

      // 매 3번째 요청 8050
      if (callCount % 3 === 0) {
        return new Response(JSON.stringify({
          return_code: 8050,
          return_msg: "8050 Mock Error",
        }), { status: 200 });
      }
    }

    return originalFetch(...args);
  };
}
```

---

## 2. 동시 접속 시나리오 테스트

### 테스트 A: Request Coalescing 확인

```typescript
// src/lib/chart/__tests__/chart-cache.test.ts
import { dedupeChartRequest, clearAllChartData } from '../chart-cache';

describe('dedupeChartRequest', () => {
  beforeEach(() => clearAllChartData());

  it('동시 요청 시 API 1번만 호출', async () => {
    let apiCallCount = 0;

    const mockFetcher = async () => {
      apiCallCount++;
      await new Promise(r => setTimeout(r, 100));
      return [{ date: '2024-12-18', open: 100, high: 110, low: 90, close: 105, volume: 1000 }];
    };

    // 10개 동시 요청
    const requests = Array(10).fill(null).map(() =>
      dedupeChartRequest('005930', 'DAY', undefined, mockFetcher)
    );

    await Promise.all(requests);

    expect(apiCallCount).toBe(1); // API는 1번만 호출
  });
});
```

### 테스트 B: 부하 테스트 (k6 또는 Artillery)

```yaml
# artillery-chart-load.yml
config:
  target: "http://localhost:3000"
  phases:
    - duration: 30
      arrivalRate: 10  # 초당 10명
      name: "Warm up"
    - duration: 60
      arrivalRate: 50  # 초당 50명
      name: "Load test"

scenarios:
  - name: "Chart load"
    flow:
      - get:
          url: "/stocks/005930"
      - think: 2
      - get:
          url: "/stocks/000660"
```

```bash
# 실행
npx artillery run artillery-chart-load.yml
```

---

## 3. 캐시 동작 확인

### 테스트 C: TTL 캐시 테스트

```typescript
// src/lib/chart/__tests__/chart-cache.test.ts
import { getFromCache, setToCache, clearAllChartData, isMarketOpen } from '../chart-cache';

describe('Chart Cache TTL', () => {
  beforeEach(() => clearAllChartData());

  it('장중 TTL은 10초', () => {
    // isMarketOpen을 true로 모킹
    jest.spyOn(require('../chart-cache'), 'isMarketOpen').mockReturnValue(true);

    const candles = [{ date: '2024-12-18', open: 100, high: 110, low: 90, close: 105, volume: 1000 }];
    setToCache('005930', 'DAY', undefined, candles);

    const cached = getFromCache('005930', 'DAY', undefined);
    expect(cached?.isStale).toBe(false);

    // 10초 후
    jest.advanceTimersByTime(10_001);

    const staleCached = getFromCache('005930', 'DAY', undefined);
    expect(staleCached?.isStale).toBe(true);
  });

  it('장외 TTL은 60초', () => {
    jest.spyOn(require('../chart-cache'), 'isMarketOpen').mockReturnValue(false);

    const candles = [{ date: '2024-12-18', open: 100, high: 110, low: 90, close: 105, volume: 1000 }];
    setToCache('005930', 'DAY', undefined, candles);

    // 30초 후 - 아직 fresh
    jest.advanceTimersByTime(30_000);
    expect(getFromCache('005930', 'DAY', undefined)?.isStale).toBe(false);

    // 60초 후 - stale
    jest.advanceTimersByTime(30_001);
    expect(getFromCache('005930', 'DAY', undefined)?.isStale).toBe(true);
  });
});
```

### 테스트 D: Stale Fallback 테스트

```typescript
// src/lib/chart/__tests__/chart-service.test.ts
import { fetchChartData } from '../chart-service';
import { setToCache, clearAllChartData } from '../chart-cache';
import { resetAllCircuits } from '../circuit-breaker';

describe('Stale Fallback', () => {
  beforeEach(() => {
    clearAllChartData();
    resetAllCircuits();
  });

  it('8050 에러 시 stale 데이터 반환', async () => {
    // 1. 성공 데이터 캐시
    const candles = [{ date: '2024-12-18', open: 100, high: 110, low: 90, close: 105, volume: 1000 }];
    setToCache('005930', 'DAY', undefined, candles);

    // 2. 캐시 만료
    jest.advanceTimersByTime(70_000);

    // 3. 8050 에러 발생하도록 모킹
    jest.spyOn(require('@/lib/kiwoom/chart'), 'fetchDailyCandles')
      .mockRejectedValue(new Error('8050'));

    // 4. 요청
    const result = await fetchChartData({ symbol: '005930', timeframe: 'DAY' });

    // 5. stale 데이터 반환 확인
    expect(result.data).toHaveLength(1);
    expect(result.meta.isStale).toBe(true);
    expect(result.meta.source).toBe('stale_fallback');
    expect(result.error?.code).toBe('8050');
  });
});
```

---

## 4. 서킷브레이커 동작 확인

### 테스트 E: 서킷 오픈/클로즈 테스트

```typescript
// src/lib/chart/__tests__/circuit-breaker.test.ts
import {
  canMakeRequest,
  recordFailure,
  recordSuccess,
  resetAllCircuits,
  getCircuitStatus,
} from '../circuit-breaker';

describe('Circuit Breaker', () => {
  beforeEach(() => resetAllCircuits());

  it('5회 실패 시 서킷 오픈', () => {
    // 5회 실패 기록
    for (let i = 0; i < 5; i++) {
      recordFailure();
    }

    const status = getCircuitStatus();
    expect(status.state).toBe('open');
  });

  it('서킷 오픈 시 요청 차단', () => {
    for (let i = 0; i < 5; i++) {
      recordFailure();
    }

    const result = canMakeRequest();
    expect(result.allowed).toBe(false);
    expect(result.state).toBe('open');
    expect(result.retryAfterMs).toBeGreaterThan(0);
  });

  it('30초 후 half-open 전환', () => {
    for (let i = 0; i < 5; i++) {
      recordFailure();
    }

    // 30초 후
    jest.advanceTimersByTime(30_001);

    const result = canMakeRequest();
    expect(result.allowed).toBe(true);
    expect(result.state).toBe('half_open');
  });

  it('half-open에서 성공 시 closed 전환', () => {
    for (let i = 0; i < 5; i++) {
      recordFailure();
    }

    jest.advanceTimersByTime(30_001);
    canMakeRequest(); // half-open 전환

    recordSuccess();

    expect(getCircuitStatus().state).toBe('closed');
  });
});
```

---

## 5. E2E 테스트 시나리오

### 시나리오 1: 정상 차트 로딩

1. 종목 상세 페이지 접속 (`/stocks/005930`)
2. 차트가 정상 렌더링되는지 확인
3. 타임프레임 전환 (일봉 → 주봉 → 월봉) 동작 확인
4. 콘솔에 에러 없음 확인

### 시나리오 2: 8050 발생 시 UX

1. Mock 서버 또는 fetch 인터셉트로 8050 강제
2. 차트 페이지 접속
3. 예상 동작:
   - 이전 캐시 데이터가 있으면 → stale 배너 + 차트 표시
   - 캐시 없으면 → 에러 메시지 + 재시도 버튼
4. 재시도 버튼 클릭 시 재요청 확인
5. 쿨다운 카운트다운 표시 확인

### 시나리오 3: 분봉 실패 → 일봉 폴백

1. 분봉 API만 8050 반환하도록 설정
2. 차트를 분봉으로 설정
3. 예상 동작:
   - 분봉 로딩 실패 → 자동으로 일봉 표시
   - "분봉 데이터 로딩 실패 → 일봉으로 표시 중" 배너
   - "폴백 끄기" 버튼 동작 확인

### 시나리오 4: 동시 접속 테스트

1. 여러 탭에서 같은 종목 차트 페이지 동시 접속
2. Network 탭에서 API 호출 수 확인
3. 예상: 동시 요청은 dedupe되어 1회만 호출

---

## 6. 로그 확인

### 서버 로그 (터미널)

```json
{
  "_type": "chart_api_log",
  "type": "request",
  "requestId": "req_1734567890_abc123",
  "symbol": "005930",
  "timeframe": "DAY",
  "timestamp": "2024-12-18T10:00:00.000Z"
}
```

```json
{
  "_type": "chart_api_log",
  "type": "success",
  "requestId": "req_1734567890_abc123",
  "symbol": "005930",
  "timeframe": "DAY",
  "timestamp": "2024-12-18T10:00:00.500Z",
  "durationMs": 500,
  "source": "fresh"
}
```

```json
{
  "_type": "chart_api_log",
  "type": "error",
  "requestId": "req_1734567890_def456",
  "symbol": "005930",
  "timeframe": "MINUTE",
  "errorCode": "8050",
  "errorMessage": "8050 cooldown active (25s remaining)",
  "circuitState": "closed"
}
```

### 클라이언트 콘솔

```
[Chart/request] 005930 DAY
[Chart/success] { symbol: '005930', timeframe: 'DAY', source: 'cache', durationMs: 5 }
[Chart/error] { symbol: '005930', timeframe: 'MINUTE', errorCode: '8050' }
[Chart/fallback] { symbol: '005930', source: 'stale_fallback', cacheAge: 45000 }
```

---

## 7. 체크리스트

### 배포 전 확인

- [ ] 타입 체크 통과 (`npx tsc --noEmit`)
- [ ] 린트 통과 (`npm run lint`)
- [ ] 빌드 성공 (`npm run build`)
- [ ] 단위 테스트 통과
- [ ] E2E 테스트 통과

### 배포 후 모니터링

- [ ] 8050 에러 발생 빈도 감소 확인
- [ ] 서킷브레이커 오픈 이벤트 로그 확인
- [ ] stale fallback 사용 빈도 확인
- [ ] 사용자 불만 (빈 차트) 감소 확인

---

## 8. 롤백 계획

문제 발생 시 다음 파일을 이전 버전으로 롤백:

```bash
git checkout HEAD~1 -- \
  src/components/chart/UnifiedCandleChart.tsx \
  src/hooks/kiwoom/useCandleData.ts \
  src/lib/kiwoom/chart.ts
```

신규 파일은 삭제:

```bash
rm -rf \
  src/lib/chart/ \
  src/hooks/chart/ \
  src/components/chart/ChartFallback.tsx
```
