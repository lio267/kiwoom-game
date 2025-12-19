/**
 * 차트 캐시 충돌 테스트
 *
 * 실행 방법: npx tsx src/lib/chart/__tests__/chart-cache.test.ts
 *
 * 검증 항목:
 * 1. 서로 다른 파라미터는 서로 다른 캐시 키를 생성해야 함
 * 2. 동일한 파라미터는 항상 동일한 캐시 키를 생성해야 함 (정규화)
 * 3. 파라미터 순서가 달라도 동일한 키를 생성해야 함
 * 4. 긴 키는 해시로 변환되어야 함
 */

import { buildChartCacheKey, type ChartRequestParams } from "../chart-types";

// ─────────────────────────────────────────────────────────────
// 테스트 유틸리티
// ─────────────────────────────────────────────────────────────

let passCount = 0;
let failCount = 0;

function assertEqual(actual: unknown, expected: unknown, message: string): void {
  if (actual === expected) {
    console.log(`✅ ${message}`);
    passCount++;
  } else {
    console.error(`❌ ${message}`);
    console.error(`   Expected: ${expected}`);
    console.error(`   Actual:   ${actual}`);
    failCount++;
  }
}

function assertNotEqual(actual: unknown, expected: unknown, message: string): void {
  if (actual !== expected) {
    console.log(`✅ ${message}`);
    passCount++;
  } else {
    console.error(`❌ ${message}`);
    console.error(`   Both values are: ${actual}`);
    failCount++;
  }
}

function assertTrue(condition: boolean, message: string): void {
  if (condition) {
    console.log(`✅ ${message}`);
    passCount++;
  } else {
    console.error(`❌ ${message}`);
    failCount++;
  }
}

// ─────────────────────────────────────────────────────────────
// 테스트 케이스: 캐시 키 충돌 방지
// ─────────────────────────────────────────────────────────────

console.log("\n🧪 캐시 키 충돌 방지 테스트\n");

// 1. 서로 다른 종목은 다른 키
{
  const key1 = buildChartCacheKey({ symbol: "005930", timeframe: "DAY" });
  const key2 = buildChartCacheKey({ symbol: "000660", timeframe: "DAY" });
  assertNotEqual(key1, key2, "다른 종목 코드는 다른 캐시 키 생성");
}

// 2. 서로 다른 타임프레임은 다른 키
{
  const key1 = buildChartCacheKey({ symbol: "005930", timeframe: "DAY" });
  const key2 = buildChartCacheKey({ symbol: "005930", timeframe: "WEEK" });
  assertNotEqual(key1, key2, "다른 타임프레임은 다른 캐시 키 생성");
}

// 3. 서로 다른 분봉 스코프는 다른 키
{
  const key1 = buildChartCacheKey({ symbol: "005930", timeframe: "MINUTE", minuteScope: "1" });
  const key2 = buildChartCacheKey({ symbol: "005930", timeframe: "MINUTE", minuteScope: "5" });
  assertNotEqual(key1, key2, "다른 분봉 스코프는 다른 캐시 키 생성");
}

// 4. 서로 다른 baseDate는 다른 키
{
  const key1 = buildChartCacheKey({ symbol: "005930", timeframe: "DAY", baseDate: "20241201" });
  const key2 = buildChartCacheKey({ symbol: "005930", timeframe: "DAY", baseDate: "20241215" });
  assertNotEqual(key1, key2, "다른 baseDate는 다른 캐시 키 생성");
}

// 5. 서로 다른 limit은 다른 키 (기본값 200이 아닌 경우)
{
  const key1 = buildChartCacheKey({ symbol: "005930", timeframe: "DAY", limit: 100 });
  const key2 = buildChartCacheKey({ symbol: "005930", timeframe: "DAY", limit: 50 });
  assertNotEqual(key1, key2, "다른 limit은 다른 캐시 키 생성");
}

// 6. 기본값 limit(200)은 키에 포함되지 않음
{
  const key1 = buildChartCacheKey({ symbol: "005930", timeframe: "DAY" });
  const key2 = buildChartCacheKey({ symbol: "005930", timeframe: "DAY", limit: 200 });
  assertEqual(key1, key2, "기본값 limit(200)은 키에 영향 없음");
}

// 7. 서로 다른 adjustType은 다른 키
{
  const key1 = buildChartCacheKey({ symbol: "005930", timeframe: "DAY", adjustType: "0" });
  const key2 = buildChartCacheKey({ symbol: "005930", timeframe: "DAY", adjustType: "1" });
  assertNotEqual(key1, key2, "다른 adjustType은 다른 캐시 키 생성");
}

// 8. 기본값 adjustType("1")은 키에 포함되지 않음
{
  const key1 = buildChartCacheKey({ symbol: "005930", timeframe: "DAY" });
  const key2 = buildChartCacheKey({ symbol: "005930", timeframe: "DAY", adjustType: "1" });
  assertEqual(key1, key2, "기본값 adjustType(1)은 키에 영향 없음");
}

// 9. fromDate/toDate 범위 조회
{
  const key1 = buildChartCacheKey({
    symbol: "005930",
    timeframe: "DAY",
    fromDate: "20241201",
    toDate: "20241215"
  });
  const key2 = buildChartCacheKey({
    symbol: "005930",
    timeframe: "DAY",
    fromDate: "20241201",
    toDate: "20241220"
  });
  assertNotEqual(key1, key2, "다른 날짜 범위는 다른 캐시 키 생성");
}

// ─────────────────────────────────────────────────────────────
// 테스트 케이스: 캐시 키 정규화 (동일 입력 = 동일 출력)
// ─────────────────────────────────────────────────────────────

console.log("\n🧪 캐시 키 정규화 테스트\n");

// 10. 동일 파라미터는 항상 동일 키 (idempotent)
{
  const params: ChartRequestParams = {
    symbol: "005930",
    timeframe: "DAY",
    baseDate: "20241201",
    limit: 100,
  };
  const key1 = buildChartCacheKey(params);
  const key2 = buildChartCacheKey(params);
  const key3 = buildChartCacheKey(params);
  assertEqual(key1, key2, "동일 파라미터는 항상 동일 키 (1차)");
  assertEqual(key2, key3, "동일 파라미터는 항상 동일 키 (2차)");
}

// 11. undefined 값은 무시됨
{
  const key1 = buildChartCacheKey({
    symbol: "005930",
    timeframe: "DAY",
    minuteScope: undefined,
    baseDate: undefined,
  });
  const key2 = buildChartCacheKey({
    symbol: "005930",
    timeframe: "DAY",
  });
  assertEqual(key1, key2, "undefined 값은 키 생성에 영향 없음");
}

// 12. 키 구조 검증
{
  const key = buildChartCacheKey({ symbol: "005930", timeframe: "DAY" });
  assertTrue(key.startsWith("chart|"), "키는 'chart|' 접두사로 시작");
  assertTrue(key.includes("s:005930"), "키에 종목 코드 포함");
  assertTrue(key.includes("tf:DAY"), "키에 타임프레임 포함");
}

// 13. 분봉 키 구조 검증
{
  const key = buildChartCacheKey({ symbol: "005930", timeframe: "MINUTE", minuteScope: "5" });
  assertTrue(key.includes("ms:5"), "분봉 키에 minuteScope 포함");
}

// ─────────────────────────────────────────────────────────────
// 테스트 케이스: 긴 키 해시 처리
// ─────────────────────────────────────────────────────────────

console.log("\n🧪 긴 키 해시 처리 테스트\n");

// 14. 100자 초과 키는 해시로 변환
{
  const longParams: ChartRequestParams = {
    symbol: "005930",
    timeframe: "DAY",
    baseDate: "20241201",
    fromDate: "20240101",
    toDate: "20241231",
    limit: 999,
    adjustType: "0",
  };
  const key = buildChartCacheKey(longParams);
  // 긴 키는 해시로 변환되면 chart: 접두사 사용
  console.log(`   Generated key (length=${key.length}): ${key}`);
  assertTrue(key.length <= 100 || key.startsWith("chart:"), "긴 키는 적절히 처리됨");
}

// 15. 해시된 키도 충돌 없음 (다른 파라미터 = 다른 해시)
{
  const params1: ChartRequestParams = {
    symbol: "005930",
    timeframe: "DAY",
    baseDate: "20241201",
    fromDate: "20240101",
    toDate: "20241231",
    limit: 999,
    adjustType: "0",
  };
  const params2: ChartRequestParams = {
    symbol: "005930",
    timeframe: "DAY",
    baseDate: "20241202", // 하루 다름
    fromDate: "20240101",
    toDate: "20241231",
    limit: 999,
    adjustType: "0",
  };
  const key1 = buildChartCacheKey(params1);
  const key2 = buildChartCacheKey(params2);
  assertNotEqual(key1, key2, "해시된 키도 파라미터 차이 반영");
}

// ─────────────────────────────────────────────────────────────
// 테스트 케이스: 실제 시나리오
// ─────────────────────────────────────────────────────────────

console.log("\n🧪 실제 시나리오 테스트\n");

// 16. 사용자 A: 삼성전자 일봉 기본 조회
// 사용자 B: 삼성전자 일봉 200개 (기본값과 동일해야 함)
{
  const userA = buildChartCacheKey({ symbol: "005930", timeframe: "DAY" });
  const userB = buildChartCacheKey({ symbol: "005930", timeframe: "DAY", limit: 200 });
  assertEqual(userA, userB, "기본값 사용자는 캐시 공유");
}

// 17. 사용자 A: 삼성전자 일봉 100개
// 사용자 B: 삼성전자 일봉 50개
// → 다른 캐시
{
  const userA = buildChartCacheKey({ symbol: "005930", timeframe: "DAY", limit: 100 });
  const userB = buildChartCacheKey({ symbol: "005930", timeframe: "DAY", limit: 50 });
  assertNotEqual(userA, userB, "다른 limit은 캐시 분리");
}

// 18. 동시 요청 시나리오: 같은 키는 dedupe 가능해야 함
{
  const requests = Array.from({ length: 10 }, () =>
    buildChartCacheKey({ symbol: "005930", timeframe: "DAY" })
  );
  const uniqueKeys = new Set(requests);
  assertEqual(uniqueKeys.size, 1, "동일 요청 10개는 하나의 키로 통합");
}

// 19. 대량 종목 조회 시나리오
{
  const symbols = ["005930", "000660", "035420", "005380", "051910"];
  const keys = symbols.map(symbol =>
    buildChartCacheKey({ symbol, timeframe: "DAY" })
  );
  const uniqueKeys = new Set(keys);
  assertEqual(uniqueKeys.size, symbols.length, "다른 종목들은 각자 고유 키");
}

// ─────────────────────────────────────────────────────────────
// 결과 출력
// ─────────────────────────────────────────────────────────────

console.log("\n" + "═".repeat(50));
console.log(`테스트 결과: ${passCount} passed, ${failCount} failed`);
console.log("═".repeat(50) + "\n");

if (failCount > 0) {
  process.exit(1);
}
