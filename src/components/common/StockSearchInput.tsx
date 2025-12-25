"use client";

/**
 * StockSearchInput.tsx
 *
 * 종목 검색 입력 컴포넌트 (공통)
 *
 * 핵심 해결 전략:
 * 1. Enter 시점 스냅샷 기반 선택: e.currentTarget.value를 직접 읽어 state 의존 최소화
 * 2. 레이스 컨디션 방지: requestId + AbortController로 최신 요청만 결과 반영
 * 3. 한글 IME 조합 처리: isComposing 상태로 조합 중 Enter 무시
 * 4. 렌더링 우선순위: useDeferredValue로 입력은 즉시, 리스트는 지연 갱신
 */

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CompositionEvent,
  type KeyboardEvent,
} from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { StockInfoItem } from "@/types";

type StockSearchInputProps = {
  placeholder?: string;
  onSelect: (stock: StockInfoItem) => void;
  className?: string;
};

type SearchResponse = { data: StockInfoItem[] };

const MIN_KEYWORD_LENGTH = 2;
const MAX_RESULTS = 10;

const isSingleJamo = (value: string) => /^[\u3130-\u318F]$/.test(value);

export function StockSearchInput({
  onSelect,
  placeholder = "종목명 또는 코드를 입력하세요",
  className,
}: StockSearchInputProps) {
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState<StockInfoItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isComposing, setIsComposing] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 레이스 컨디션 방지: 최신 요청 ID 추적
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  // 렌더링 우선순위: 입력은 즉시 반영, 리스트 갱신은 지연
  const deferredKeyword = useDeferredValue(keyword);

  /**
   * API 검색 함수 (레이스 컨디션 방지 적용)
   */
  const fetchSearchResults = useCallback(
    async (
      query: string,
      currentRequestId: number,
      signal?: AbortSignal
    ): Promise<StockInfoItem[]> => {
      const trimmed = query.trim();
      if (trimmed.length < MIN_KEYWORD_LENGTH || isSingleJamo(trimmed)) {
        return [];
      }

      const params = new URLSearchParams({ q: trimmed });
      const response = await fetch(`/api/stock/search?${params.toString()}`, {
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
      if (currentRequestId !== requestIdRef.current) {
        return [];
      }

      return data.slice(0, MAX_RESULTS);
    },
    []
  );

  /**
   * 디바운스된 검색 (리스트 표시용)
   */
  useEffect(() => {
    const trimmed = deferredKeyword.trim();
    if (trimmed.length < MIN_KEYWORD_LENGTH || isSingleJamo(trimmed)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 검색어 조건 미충족 시 결과 초기화는 의도적 동작
      setResults([]);
      return;
    }

    // 이전 요청 취소
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const currentRequestId = ++requestIdRef.current;

    setIsLoading(true);

    fetchSearchResults(trimmed, currentRequestId, controller.signal)
      .then((data) => {
        // 최신 요청인 경우에만 결과 반영
        if (currentRequestId === requestIdRef.current) {
          setResults(data);
          setActiveIndex(0);
        }
      })
      .catch((error) => {
        // AbortError는 정상적인 취소
        if (error instanceof Error && error.name !== "AbortError") {
          console.error("[StockSearchInput] 검색 실패", error);
        }
      })
      .finally(() => {
        if (currentRequestId === requestIdRef.current) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [deferredKeyword, fetchSearchResults]);

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = useCallback(
    (stock: StockInfoItem) => {
      onSelect(stock);
      setKeyword("");
      setResults([]);
      setOpen(false);
    },
    [onSelect]
  );

  /**
   * 한글 IME 조합 시작
   */
  const handleCompositionStart = useCallback(() => {
    setIsComposing(true);
  }, []);

  /**
   * 한글 IME 조합 종료
   */
  const handleCompositionEnd = useCallback(
    (event: CompositionEvent<HTMLInputElement>) => {
      setIsComposing(false);
      // 조합 완료 시 최신 값으로 동기화
      setKeyword(event.currentTarget.value);
    },
    []
  );

  /**
   * Enter 키 처리 - 스냅샷 기반 즉시 선택
   *
   * 핵심: state(keyword) 대신 e.currentTarget.value를 직접 읽어
   * React 상태 업데이트 지연으로 인한 오선택 방지
   */
  const handleKeyDown = useCallback(
    async (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter") {
        event.preventDefault();

        // 한글 조합 중이면 무시 (조합 완료 후 다시 Enter 필요)
        if (isComposing) {
          return;
        }

        // 스냅샷: input의 실제 현재 값을 직접 읽음 (state 의존 X)
        // - 이렇게 하면 빠른 타이핑 후 Enter 시에도 정확한 값 사용
        const snapshotValue = event.currentTarget.value;
        const trimmed = snapshotValue.trim();

        if (!trimmed || trimmed.length < MIN_KEYWORD_LENGTH) {
          return;
        }

        // 이전 요청 취소
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }

        const controller = new AbortController();
        abortControllerRef.current = controller;
        const currentRequestId = ++requestIdRef.current;

        try {
          // 즉시 검색 실행 (디바운스 무시)
          const freshResults = await fetchSearchResults(
            trimmed,
            currentRequestId,
            controller.signal
          );

          // 최신 요청인 경우에만 선택 실행
          if (currentRequestId === requestIdRef.current && freshResults.length > 0) {
            const topResult = freshResults[0];
            handleSelect(topResult);
          }
        } catch (error) {
          if (error instanceof Error && error.name !== "AbortError") {
            console.error("[StockSearchInput] Enter 검색 실패", error);
          }
        }

        return;
      }

      // 드롭다운 닫힌 상태면 방향키 무시
      if (!open) {
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((prev) => (prev + 1) % Math.max(results.length, 1));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((prev) =>
          prev - 1 < 0 ? Math.max(results.length - 1, 0) : prev - 1
        );
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    },
    [isComposing, open, results.length, fetchSearchResults, handleSelect]
  );

  const safeActiveIndex = useMemo(
    () => Math.min(activeIndex, Math.max(results.length - 1, 0)),
    [activeIndex, results.length]
  );

  const listboxId = "stock-search-listbox";
  const getOptionId = (code: string) => `stock-option-${code}`;
  const showDropdown = open && keyword.trim().length >= MIN_KEYWORD_LENGTH;

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <Input
        ref={inputRef}
        id="stock-search-input"
        name="stock-search-input"
        value={keyword}
        onChange={(event) => {
          setKeyword(event.target.value);
          setActiveIndex(0);
          if (event.target.value.trim().length >= MIN_KEYWORD_LENGTH) {
            setOpen(true);
          }
        }}
        onFocus={() => {
          if (keyword.trim().length >= MIN_KEYWORD_LENGTH) {
            setOpen(true);
          }
        }}
        placeholder={placeholder}
        onKeyDown={handleKeyDown}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
        autoComplete="off"
        spellCheck={false}
        // Accessibility: Combobox pattern
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showDropdown}
        aria-controls={listboxId}
        aria-activedescendant={
          showDropdown && results.length > 0
            ? getOptionId(results[safeActiveIndex]?.code ?? "")
            : undefined
        }
        aria-haspopup="listbox"
        className={cn(
          "h-12 rounded-2xl border border-zinc-200/80 bg-white/95 px-5 text-sm shadow-sm ring-1 ring-black/5",
          "focus:border-zinc-900 focus:ring-2 focus:ring-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-white"
        )}
      />
      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="종목 검색 결과"
          className="absolute left-0 top-full z-30 mt-3 w-full overflow-hidden rounded-2xl border border-zinc-200/70 bg-white/95 shadow-2xl ring-1 ring-black/5 dark:border-zinc-800 dark:bg-zinc-900/95"
        >
          {isLoading ? (
            <p className="px-4 py-3 text-sm text-zinc-500" role="status" aria-live="polite">
              검색 중입니다...
            </p>
          ) : results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-zinc-500" role="status" aria-live="polite">
              검색 결과가 없습니다.
            </p>
          ) : (
            <ul className="max-h-72 overflow-y-auto py-1">
              {results.map((item, index) => {
                const active = index === safeActiveIndex;
                return (
                  <li
                    key={item.code}
                    id={getOptionId(item.code)}
                    role="option"
                    aria-selected={active}
                  >
                    <button
                      type="button"
                      tabIndex={-1}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => handleSelect(item)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm transition",
                        active
                          ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-700 dark:text-white"
                          : "hover:bg-zinc-50 dark:hover:bg-zinc-800"
                      )}
                    >
                      <div>
                        <p className="font-semibold text-zinc-900 dark:text-white">
                          {item.name}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {item.marketName || "시장 미정"}
                        </p>
                      </div>
                      <span className="text-xs font-mono text-zinc-400">
                        {item.code}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
