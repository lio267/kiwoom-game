"use client";

/**
 * StockSearchPanel.tsx
 *
 * /stocks 페이지의 종목 검색 패널
 *
 * 핵심 해결 전략:
 * 1. Enter 시점 스냅샷 기반 선택: e.currentTarget.value를 직접 읽어 state 의존 최소화
 * 2. 레이스 컨디션 방지: requestId + AbortController로 최신 요청만 결과 반영
 * 3. 한글 IME 조합 처리: isComposing 상태로 조합 중 Enter 무시
 * 4. 렌더링 우선순위: useDeferredValue로 입력은 즉시, 리스트는 지연 갱신
 * 5. ⌘K / Ctrl+K 글로벌 단축키 지원
 * 6. 키보드 네비게이션 (ArrowUp, ArrowDown)
 * 7. ARIA 접근성 속성 적용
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
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";
import type { StockInfoItem } from "@/types";
import { formatDateLabel, formatNumber } from "@/lib/utils";

type SearchResponse = { results: StockInfoItem[] };

const MAX_RESULTS = 10;
const MIN_KEYWORD_LENGTH = 2;

const isSingleJamo = (value: string) => /^[\u3130-\u318F]$/.test(value);

export function StockSearchPanel() {
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState<StockInfoItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isComposing, setIsComposing] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 글로벌 단축키: ⌘K / Ctrl+K로 검색창 포커스
  useEffect(() => {
    const handleGlobalKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };

    document.addEventListener("keydown", handleGlobalKeyDown);
    return () => document.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  // 레이스 컨디션 방지: 최신 요청 ID 추적
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  // 렌더링 우선순위: 입력은 즉시 반영, 리스트 갱신은 지연
  const deferredKeyword = useDeferredValue(keyword);

  const selectedStock = useSelectedStockStore((state) => state.selectedStock);
  const setSelectedStock = useSelectedStockStore(
    (state) => state.setSelectedStock
  );

  const trimmedKeyword = keyword.trim();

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
      const response = await fetch(`/api/stocks/search?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
        signal,
      });

      // 상태 코드별 분기 처리
      if (!response.ok) {
        // 404: 검색 결과 없음 (정상 케이스)
        if (response.status === 404) {
          return [];
        }
        // 429: Rate limit
        if (response.status === 429) {
          throw new Error("요청이 너무 많습니다. 잠시 후 다시 시도해주세요.");
        }
        // 502: 외부 API 호출 실패
        if (response.status === 502) {
          throw new Error("종목 정보를 가져올 수 없습니다. 잠시 후 다시 시도해주세요.");
        }
        // 기타 에러
        throw new Error(`검색 API 실패 (status: ${response.status})`);
      }

      // JSON 파싱 오류 예외 처리
      const text = await response.text();
      let payload: SearchResponse;
      try {
        payload = JSON.parse(text) as SearchResponse;
      } catch {
        throw new Error("응답 데이터 파싱에 실패했습니다.");
      }

      const data = payload.results ?? [];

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
        }
      })
      .catch((error) => {
        // AbortError는 정상적인 취소
        if (error instanceof Error && error.name !== "AbortError") {
          console.error("[StockSearchPanel] 검색 실패", error);
          if (currentRequestId === requestIdRef.current) {
            toast.error(
              error instanceof Error
                ? error.message
                : "종목 검색 중 오류가 발생했습니다."
            );
          }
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
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const list = useMemo(() => {
    if (!Array.isArray(results)) {
      return [];
    }
    return results.slice(0, MAX_RESULTS);
  }, [results]);

  const handleSelect = useCallback(
    (item: StockInfoItem) => {
      if (selectedStock?.code !== item.code) {
        setSelectedStock(item);
      }
      setKeyword(item.name);
      setDropdownOpen(false);
    },
    [selectedStock?.code, setSelectedStock]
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
   * 키보드 네비게이션 및 Enter 처리
   *
   * - ArrowUp/ArrowDown: 결과 목록 탐색
   * - Enter: 선택된 항목 또는 첫 번째 결과 선택
   * - Escape: 드롭다운 닫기
   */
  const handleKeyDown = useCallback(
    async (event: KeyboardEvent<HTMLInputElement>) => {
      // 드롭다운이 열려 있을 때 키보드 네비게이션
      if (dropdownOpen && list.length > 0) {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          setActiveIndex((prev) => (prev + 1) % list.length);
          return;
        }
        if (event.key === "ArrowUp") {
          event.preventDefault();
          setActiveIndex((prev) => (prev - 1 + list.length) % list.length);
          return;
        }
      }

      if (event.key === "Enter") {
        event.preventDefault();

        // 한글 조합 중이면 무시 (조합 완료 후 다시 Enter 필요)
        if (isComposing) {
          return;
        }

        // 드롭다운이 열려 있고 활성 항목이 있으면 해당 항목 선택
        if (dropdownOpen && list.length > 0 && activeIndex < list.length) {
          handleSelect(list[activeIndex]);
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
          if (currentRequestId === requestIdRef.current) {
            if (freshResults.length > 0) {
              const topResult = freshResults[0];
              handleSelect(topResult);
            } else {
              toast.info("검색 결과가 없습니다.");
            }
          }
        } catch (error) {
          if (error instanceof Error && error.name !== "AbortError") {
            console.error("[StockSearchPanel] Enter 검색 실패", error);
            toast.error("검색 중 오류가 발생했습니다.");
          }
        }

        setDropdownOpen(false);
        return;
      }

      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    },
    [isComposing, dropdownOpen, list, activeIndex, fetchSearchResults, handleSelect]
  );

  // 결과가 바뀌면 activeIndex 초기화
  useEffect(() => {
    setActiveIndex(0);
  }, [results]);

  const helperText =
    trimmedKeyword.length === 0
      ? `검색어를 입력하면 최대 ${MAX_RESULTS}개의 결과가 표시됩니다.`
      : trimmedKeyword.length < MIN_KEYWORD_LENGTH
        ? "최소 2글자 이상 입력하면 검색을 시작합니다."
        : "Enter 키로 첫 번째 결과를 빠르게 선택할 수 있습니다.";

  const showDropdown =
    dropdownOpen && trimmedKeyword.length >= MIN_KEYWORD_LENGTH;

  const listboxId = "stocks-search-listbox";
  const getOptionId = (code: string) => `stocks-option-${code}`;

  // OS 감지 (Mac vs Windows/Linux)
  const isMac = typeof navigator !== "undefined" && /Mac|iPod|iPhone|iPad/.test(navigator.userAgent);
  const shortcutKey = isMac ? "⌘K" : "Ctrl+K";

  return (
    <Card ref={containerRef} className="relative overflow-visible">
      <CardHeader className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <CardTitle>종목 검색</CardTitle>
            <kbd className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 sm:inline-flex">
              {shortcutKey}
            </kbd>
          </div>
          <CardDescription>
            종목명 또는 코드를 입력하면 실시간으로 최적화된 순서의 결과를 확인할
            수 있습니다.
          </CardDescription>
        </div>
        <div className="relative">
          <Input
            ref={inputRef}
            id="stocks-search"
            name="stocks-search"
            value={keyword}
            onFocus={() => {
              if (trimmedKeyword.length >= MIN_KEYWORD_LENGTH) {
                setDropdownOpen(true);
              }
            }}
            onChange={(event) => {
              const value = event.target.value;
              setKeyword(value);
              if (value.trim().length >= MIN_KEYWORD_LENGTH) {
                setDropdownOpen(true);
              } else {
                setDropdownOpen(false);
              }
            }}
            placeholder="예) 삼성전자 또는 005930"
            autoComplete="off"
            onKeyDown={handleKeyDown}
            onCompositionStart={handleCompositionStart}
            onCompositionEnd={handleCompositionEnd}
            // Accessibility: Combobox pattern
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls={listboxId}
            aria-activedescendant={
              showDropdown && list.length > 0
                ? getOptionId(list[activeIndex]?.code ?? "")
                : undefined
            }
            aria-haspopup="listbox"
          />
          {showDropdown && (
            <div
              id={listboxId}
              role="listbox"
              aria-label="종목 검색 결과"
              className="absolute left-0 right-0 top-full z-20 mt-3 rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="max-h-[420px] overflow-y-auto p-4">
                {isLoading && (
                  <div className="space-y-3 p-2" role="status" aria-live="polite">
                    {Array.from({ length: 4 }).map((_, index) => (
                      <Skeleton key={index} className="h-16 w-full rounded-xl" />
                    ))}
                    <span className="sr-only">검색 중입니다...</span>
                  </div>
                )}
                {!isLoading && list.length === 0 && (
                  <p className="px-2 py-8 text-center text-base text-slate-500" role="status" aria-live="polite">
                    검색 결과가 없습니다.
                  </p>
                )}
                {!isLoading && list.length > 0 && (
                  <ul className="space-y-2.5">
                    {list.map((item, index) => {
                      const isSelected = selectedStock?.code === item.code;
                      const isHighlighted = index === activeIndex;
                      return (
                        <li
                          key={item.code}
                          id={getOptionId(item.code)}
                          role="option"
                          aria-selected={isHighlighted}
                        >
                          <button
                            type="button"
                            tabIndex={-1}
                            onClick={() => handleSelect(item)}
                            className={`w-full rounded-xl border px-5 py-4 text-left transition-all duration-200 ${
                              isSelected
                                ? "border-[#3182F6] bg-[#3182F6] text-white shadow-lg shadow-blue-200 dark:shadow-blue-900/30"
                                : isHighlighted
                                  ? "border-slate-400 bg-slate-50 shadow-md dark:border-zinc-600 dark:bg-zinc-700"
                                  : "border-slate-200 bg-white hover:border-slate-400 hover:shadow-md dark:border-zinc-700 dark:bg-zinc-800 dark:hover:border-zinc-600"
                            }`}
                          >
                            <div className="flex flex-col gap-2">
                              <div className="flex items-center justify-between">
                                <span className="text-base font-semibold">
                                  {item.name}
                                </span>
                                <span className={`font-mono text-sm ${isSelected ? "text-blue-100" : "text-slate-500"}`}>
                                  {item.code}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-2.5">
                                <Badge variant={isSelected ? "default" : "outline"} className={isSelected ? "bg-blue-500 border-blue-400" : ""}>
                                  {item.marketName || "시장 미정"}
                                </Badge>
                                <span className={`text-sm ${isSelected ? "text-blue-100" : "text-slate-500"}`}>
                                  상장일 {formatDateLabel(item.regDay)}
                                </span>
                                <span className={`text-sm ${isSelected ? "text-blue-100" : "text-slate-500"}`}>
                                  상장주식수 {formatNumber(item.listCount)}
                                </span>
                              </div>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
              {/* 키보드 네비게이션 힌트 */}
              {!isLoading && list.length > 0 && (
                <div className="border-t border-slate-200 px-4 py-2 text-xs text-slate-400 dark:border-zinc-700 dark:text-zinc-500">
                  <span className="inline-flex items-center gap-2">
                    <kbd className="rounded border border-slate-300 px-1 dark:border-zinc-600">↑</kbd>
                    <kbd className="rounded border border-slate-300 px-1 dark:border-zinc-600">↓</kbd>
                    <span>탐색</span>
                    <kbd className="rounded border border-slate-300 px-1 dark:border-zinc-600">Enter</kbd>
                    <span>선택</span>
                    <kbd className="rounded border border-slate-300 px-1 dark:border-zinc-600">Esc</kbd>
                    <span>닫기</span>
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-base text-slate-500 leading-relaxed">{helperText}</p>
      </CardContent>
    </Card>
  );
}
