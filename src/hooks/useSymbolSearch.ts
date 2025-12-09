/**
 * useSymbolSearch.ts
 *
 * 종목 검색을 위한 공통 훅
 *
 * 핵심 해결 전략:
 * 1. Enter 시점 스냅샷 기반 선택: inputRef.current.value를 직접 읽어 state 의존 최소화
 * 2. 레이스 컨디션 방지: requestId로 최신 요청만 결과 반영
 * 3. 한글 IME 조합 처리: isComposing 상태로 조합 중 Enter 무시
 */

import {
  useCallback,
  useDeferredValue,
  useRef,
  useState,
  type RefObject,
} from "react";
import type { StockInfoItem } from "@/types";

const MIN_KEYWORD_LENGTH = 2;
const isSingleJamo = (value: string) => /^[\u3130-\u318F]$/.test(value);

type SearchResponse = { data: StockInfoItem[] };

type UseSymbolSearchOptions = {
  /** 검색 결과 최대 개수 (기본: 10) */
  maxResults?: number;
  /** API 엔드포인트 (기본: /api/stock/search) */
  endpoint?: string;
  /** 디바운스 시간 (ms, 기본: 200) */
  debounceMs?: number;
};

type UseSymbolSearchReturn = {
  /** 현재 검색어 */
  query: string;
  /** 검색어 설정 함수 */
  setQuery: (value: string) => void;
  /** 렌더링용 지연된 검색어 (startTransition 효과) */
  deferredQuery: string;
  /** 현재 검색 결과 */
  results: StockInfoItem[];
  /** 로딩 상태 */
  isLoading: boolean;
  /** 한글 조합 중 여부 */
  isComposing: boolean;
  /** 한글 조합 시작 핸들러 */
  handleCompositionStart: () => void;
  /** 한글 조합 종료 핸들러 */
  handleCompositionEnd: (value: string) => void;
  /** input ref (스냅샷 값 읽기용) */
  inputRef: RefObject<HTMLInputElement | null>;
  /**
   * Enter 시점의 스냅샷 기반 1순위 종목 선택
   * - state 대신 inputRef.current.value를 직접 사용
   * - 레이스 컨디션 방지를 위해 즉시 fetch 후 결과 반환
   */
  selectTopBySnapshot: () => Promise<StockInfoItem | null>;
  /**
   * 특정 query로 즉시 검색 (Enter 처리용)
   * - 디바운스 무시하고 즉시 실행
   * - 레이스 컨디션 방지: requestId 체크
   */
  searchImmediate: (snapshotQuery: string) => Promise<StockInfoItem[]>;
  /** 검색어 초기화 */
  resetQuery: () => void;
};

export function useSymbolSearch(
  options: UseSymbolSearchOptions = {}
): UseSymbolSearchReturn {
  const {
    maxResults = 10,
    endpoint = "/api/stock/search",
  } = options;

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<StockInfoItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isComposing, setIsComposing] = useState(false);

  // 렌더링 우선순위 조절: 입력은 즉시, 리스트 갱신은 지연
  const deferredQuery = useDeferredValue(query);

  // 스냅샷 값 읽기용 ref
  const inputRef = useRef<HTMLInputElement | null>(null);

  // 레이스 컨디션 방지: 최신 요청 ID 추적
  const requestIdRef = useRef(0);

  // AbortController 참조 (이전 요청 취소용)
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * API fetch 함수 (레이스 컨디션 방지 적용)
   */
  const fetchResults = useCallback(
    async (
      searchQuery: string,
      currentRequestId: number,
      signal?: AbortSignal
    ): Promise<StockInfoItem[]> => {
      const trimmed = searchQuery.trim();
      if (trimmed.length < MIN_KEYWORD_LENGTH || isSingleJamo(trimmed)) {
        return [];
      }

      const params = new URLSearchParams({ q: trimmed });
      const response = await fetch(`${endpoint}?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
        signal,
      });

      if (!response.ok) {
        throw new Error("종목 검색에 실패했습니다.");
      }

      const payload = (await response.json()) as SearchResponse;
      const data = payload.data ?? [];

      // 레이스 컨디션 방지: 최신 요청인지 확인
      // - 이전 요청 결과가 늦게 도착해도 무시됨
      if (currentRequestId !== requestIdRef.current) {
        return [];
      }

      return data.slice(0, maxResults);
    },
    [endpoint, maxResults]
  );

  /**
   * 즉시 검색 (Enter 처리용)
   * - 디바운스 무시
   * - 이전 요청 취소
   * - 최신 requestId로만 결과 반영
   */
  const searchImmediate = useCallback(
    async (snapshotQuery: string): Promise<StockInfoItem[]> => {
      const trimmed = snapshotQuery.trim();
      if (trimmed.length < MIN_KEYWORD_LENGTH || isSingleJamo(trimmed)) {
        return [];
      }

      // 이전 요청 취소
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // 새 AbortController 생성
      const controller = new AbortController();
      abortControllerRef.current = controller;

      // requestId 증가 (레이스 컨디션 방지)
      const currentRequestId = ++requestIdRef.current;

      setIsLoading(true);

      try {
        const data = await fetchResults(
          trimmed,
          currentRequestId,
          controller.signal
        );

        // 최신 요청인 경우에만 결과 반영
        if (currentRequestId === requestIdRef.current) {
          setResults(data);
        }

        return data;
      } catch (error) {
        // AbortError는 정상적인 취소이므로 무시
        if (error instanceof Error && error.name === "AbortError") {
          return [];
        }
        throw error;
      } finally {
        // 최신 요청인 경우에만 로딩 상태 해제
        if (currentRequestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    },
    [fetchResults]
  );

  /**
   * Enter 시점 스냅샷 기반 1순위 선택
   *
   * 핵심: state(query) 대신 inputRef.current.value를 직접 읽어
   * React 상태 업데이트 지연으로 인한 오선택 방지
   */
  const selectTopBySnapshot = useCallback(async (): Promise<StockInfoItem | null> => {
    // 한글 조합 중이면 무시
    if (isComposing) {
      return null;
    }

    // 스냅샷: input의 실제 현재 값을 직접 읽음 (state 의존 X)
    const snapshotValue = inputRef.current?.value ?? query;
    const trimmed = snapshotValue.trim();

    if (!trimmed || trimmed.length < MIN_KEYWORD_LENGTH) {
      return null;
    }

    try {
      const data = await searchImmediate(trimmed);
      return data[0] ?? null;
    } catch {
      return null;
    }
  }, [isComposing, query, searchImmediate]);

  const handleCompositionStart = useCallback(() => {
    setIsComposing(true);
  }, []);

  const handleCompositionEnd = useCallback((value: string) => {
    setIsComposing(false);
    // 조합 완료 시 최신 값으로 동기화
    setQuery(value);
  }, []);

  const resetQuery = useCallback(() => {
    setQuery("");
    setResults([]);
  }, []);

  return {
    query,
    setQuery,
    deferredQuery,
    results,
    isLoading,
    isComposing,
    handleCompositionStart,
    handleCompositionEnd,
    inputRef,
    selectTopBySnapshot,
    searchImmediate,
    resetQuery,
  };
}
