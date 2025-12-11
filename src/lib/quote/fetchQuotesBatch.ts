/**
 * 테마 인사이트용 배치 Quote 로딩 유틸
 *
 * 특징:
 * - 동시성 제한 (기본 4개)
 * - 요청별 타임아웃 (기본 5초)
 * - 자동 재시도 (1회, 300ms 백오프)
 * - 개별 종목 단위 성공/실패 관리
 * - AbortController 지원
 */

export type QuoteData = {
  code: string;
  name: string;
  price: number;
  change: number;
  changeRate: number;
  volume: number;
};

export type QuoteResult = {
  code: string;
  status: "success" | "error" | "timeout" | "aborted";
  data?: QuoteData;
  error?: string;
};

type StockBasicApiResponse = {
  output?: {
    stck_prpr: string;
    prdy_vrss: string;
    prdy_ctrt: string;
    acml_vol: string;
    stck_nm?: string;
  };
  error?: string;
};

type FetchQuotesBatchOptions = {
  /** 동시 요청 수 제한 (기본 2) */
  concurrency?: number;
  /** 개별 요청 타임아웃 ms (기본 8000) */
  timeout?: number;
  /** 재시도 횟수 (기본 3) */
  retries?: number;
  /** 재시도 백오프 ms (기본 1500) */
  retryDelay?: number;
  /** 요청 간 딜레이 ms (기본 300) - rate limit 방지 */
  requestDelay?: number;
  /** 요청 취소용 AbortSignal */
  signal?: AbortSignal;
  /** 개별 결과 콜백 (progressive update용) */
  onProgress?: (result: QuoteResult, completed: number, total: number) => void;
};

/**
 * 타임아웃이 있는 fetch 래퍼
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit & { timeout?: number }
): Promise<Response> {
  const { timeout = 5000, ...fetchOptions } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  // 외부 signal과 타임아웃 signal 병합
  const originalSignal = fetchOptions.signal;
  if (originalSignal) {
    originalSignal.addEventListener("abort", () => controller.abort());
  }

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * 단일 종목 quote 가져오기 (재시도 포함)
 */
async function fetchSingleQuote(
  code: string,
  options: {
    timeout: number;
    retries: number;
    retryDelay: number;
    signal?: AbortSignal;
  }
): Promise<QuoteResult> {
  const { timeout, retries, retryDelay, signal } = options;

  let lastError: string | undefined;
  let lastStatus: number | undefined;

  for (let attempt = 0; attempt <= retries; attempt++) {
    // 외부에서 취소됐는지 확인
    if (signal?.aborted) {
      return { code, status: "aborted", error: "Request was aborted" };
    }

    try {
      // 재시도 시 지수 백오프 적용
      if (attempt > 0) {
        const backoffDelay = retryDelay * Math.pow(2, attempt - 1);
        console.log(`[fetchSingleQuote] ${code} retry ${attempt}/${retries}, waiting ${backoffDelay}ms`);
        await new Promise((resolve) => setTimeout(resolve, backoffDelay));
      }

      const response = await fetchWithTimeout(`/api/stocks/${code}/basic`, {
        timeout,
        signal,
      });

      lastStatus = response.status;

      // 429 Rate Limit - 재시도
      if (response.status === 429) {
        console.warn(`[fetchSingleQuote] ${code} 429 rate limit, attempt ${attempt + 1}/${retries + 1}`);
        lastError = "Rate limit exceeded";
        continue;
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data: StockBasicApiResponse = await response.json();

      if (!data.output) {
        throw new Error(data.error || "No output data");
      }

      const output = data.output;

      return {
        code,
        status: "success",
        data: {
          code,
          name: output.stck_nm || code,
          price: Number(output.stck_prpr) || 0,
          change: Number(output.prdy_vrss) || 0,
          changeRate: Number(output.prdy_ctrt) || 0,
          volume: Number(output.acml_vol) || 0,
        },
      };
    } catch (error) {
      if (signal?.aborted) {
        return { code, status: "aborted", error: "Request was aborted" };
      }

      if (error instanceof Error) {
        if (error.name === "AbortError") {
          // 타임아웃으로 인한 abort
          lastError = "Request timeout";
          // 타임아웃은 재시도
        } else {
          lastError = error.message;
        }
      } else {
        lastError = "Unknown error";
      }
    }
  }

  // 모든 재시도 실패 - 로그 출력
  console.error(`[fetchSingleQuote] ${code} failed after ${retries + 1} attempts: ${lastError} (status: ${lastStatus})`);

  // 모든 재시도 실패
  return {
    code,
    status: lastError?.includes("timeout") ? "timeout" : "error",
    error: lastError,
  };
}

/**
 * 순차 실행 (rate limit 방지를 위해 동시성 1로 고정)
 */
async function runSequentially<T, R>(
  items: T[],
  executor: (item: T, index: number) => Promise<R>,
  delayMs: number,
  onComplete?: (result: R, completed: number, total: number) => void
): Promise<R[]> {
  const results: R[] = [];

  for (let i = 0; i < items.length; i++) {
    const result = await executor(items[i], i);
    results.push(result);

    if (onComplete) {
      onComplete(result, i + 1, items.length);
    }

    // 마지막 요청이 아니면 딜레이
    if (i < items.length - 1 && delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  return results;
}

/**
 * 여러 종목의 quote를 배치로 로딩
 *
 * @param codes 종목 코드 배열
 * @param options 옵션
 * @returns 종목별 결과 맵
 */
export async function fetchQuotesBatch(
  codes: string[],
  options: FetchQuotesBatchOptions = {}
): Promise<Map<string, QuoteResult>> {
  const {
    timeout = 8000,
    retries = 3,
    retryDelay = 1500,
    requestDelay = 300,
    signal,
    onProgress,
  } = options;

  if (codes.length === 0) {
    return new Map();
  }

  // 중복 제거 및 정규화
  const uniqueCodes = [...new Set(codes.map((c) => c.trim()))];

  // Rate limit 방지를 위해 순차 실행 + 요청 간 딜레이
  const results = await runSequentially(
    uniqueCodes,
    async (code) => {
      return fetchSingleQuote(code, { timeout, retries, retryDelay, signal });
    },
    requestDelay,
    onProgress
  );

  const resultMap = new Map<string, QuoteResult>();
  results.forEach((result) => {
    resultMap.set(result.code, result);
  });

  return resultMap;
}

/**
 * QuoteResult에서 성공한 데이터만 추출
 */
export function extractSuccessfulQuotes(
  results: Map<string, QuoteResult>
): Map<string, QuoteData> {
  const successMap = new Map<string, QuoteData>();

  results.forEach((result, code) => {
    if (result.status === "success" && result.data) {
      successMap.set(code, result.data);
    }
  });

  return successMap;
}

/**
 * 실패한 종목 코드 목록 추출
 */
export function getFailedCodes(results: Map<string, QuoteResult>): string[] {
  const failed: string[] = [];

  results.forEach((result, code) => {
    if (result.status !== "success") {
      failed.push(code);
    }
  });

  return failed;
}
