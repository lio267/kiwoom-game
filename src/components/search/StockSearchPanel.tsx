"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useStockSearch } from "@/hooks/useStockSearch";
import { useSelectedStockStore } from "@/hooks/useSelectedStockStore";
import type { StockInfoItem } from "@/types";
import { formatDateLabel, formatNumber } from "@/lib/utils";

const MAX_RESULTS = 10;
const DROPDOWN_MIN_LENGTH = 2;

export function StockSearchPanel() {
  const [keyword, setKeyword] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debouncedKeyword = useDebouncedValue(keyword, 350);
  const selectedStock = useSelectedStockStore((state) => state.selectedStock);
  const setSelectedStock = useSelectedStockStore(
    (state) => state.setSelectedStock
  );
  const trimmedKeyword = keyword.trim();

  const {
    data: results = [],
    isFetching,
    isError,
    error,
  } = useStockSearch(debouncedKeyword);

  useEffect(() => {
    if (isError) {
      const message =
        error instanceof Error ? error.message : "종목 검색 중 오류가 발생했습니다.";
      toast.error(message);
    }
  }, [isError, error]);

  const list = useMemo(() => {
    if (!Array.isArray(results)) {
      return [];
    }
    return results.slice(0, MAX_RESULTS);
  }, [results]);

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

  const handleSelect = (item: StockInfoItem) => {
    if (selectedStock?.code !== item.code) {
      setSelectedStock(item);
    }
    setKeyword(item.name);
    setDropdownOpen(false);
  };

  const helperText =
    trimmedKeyword.length === 0
      ? `검색어를 입력하면 최대 ${MAX_RESULTS}개의 결과가 표시됩니다.`
      : trimmedKeyword.length < DROPDOWN_MIN_LENGTH
        ? "최소 2글자 이상 입력하면 검색을 시작합니다."
        : "Enter 키로 첫 번째 결과를 빠르게 선택할 수 있습니다.";
  const showDropdown =
    dropdownOpen && trimmedKeyword.length >= DROPDOWN_MIN_LENGTH;

  return (
    <Card ref={containerRef} className="relative overflow-visible">
      <CardHeader className="space-y-4">
        <div className="space-y-3">
          <CardTitle>종목 검색</CardTitle>
          <CardDescription>
            종목명 또는 코드를 입력하면 실시간으로 최적화된 순서의 결과를 확인할 수 있습니다.
          </CardDescription>
        </div>
        <div className="relative">
          <Input
            value={keyword}
            onFocus={() => {
              if (trimmedKeyword.length >= DROPDOWN_MIN_LENGTH) {
                setDropdownOpen(true);
              }
            }}
            onChange={(event) => {
              const value = event.target.value;
              setKeyword(value);
              if (value.trim().length >= DROPDOWN_MIN_LENGTH) {
                setDropdownOpen(true);
              } else {
                setDropdownOpen(false);
              }
            }}
            placeholder="예) 삼성전자 또는 005930"
            autoComplete="off"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                const first = list[0];
                if (first) {
                  handleSelect(first);
                }
                setDropdownOpen(false);
                return;
              }
              if (event.key === "Escape") {
                setDropdownOpen(false);
              }
            }}
          />
          {showDropdown && (
            <div className="absolute left-0 right-0 top-full z-20 mt-3 rounded-2xl border border-zinc-200 bg-white/95 shadow-2xl backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/95">
              <div className="max-h-[420px] overflow-y-auto p-3">
                {isFetching && (
                  <div className="space-y-3 p-2">
                    {Array.from({ length: 4 }).map((_, index) => (
                      <Skeleton key={index} className="h-14 w-full" />
                    ))}
                  </div>
                )}
                {!isFetching && list.length === 0 && (
                  <p className="px-2 py-6 text-sm text-zinc-500">
                    검색 결과가 없습니다.
                  </p>
                )}
                {!isFetching && list.length > 0 && (
                  <ul className="space-y-2">
                    {list.map((item) => {
                      const active = selectedStock?.code === item.code;
                      return (
                        <li key={item.code}>
                          <button
                            type="button"
                            onClick={() => handleSelect(item)}
                            className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                              active
                                ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900"
                                : "border-zinc-200 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600"
                            }`}
                          >
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center justify-between text-sm">
                                <span className="font-semibold">{item.name}</span>
                                <span className="text-xs opacity-80">{item.code}</span>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 text-xs opacity-80">
                                <Badge variant="outline">
                                  {item.marketName || "시장 미정"}
                                </Badge>
                                <span>상장일 {formatDateLabel(item.regDay)}</span>
                                <span>상장주식수 {formatNumber(item.listCount)}</span>
                              </div>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-sm text-zinc-500">{helperText}</p>
      </CardContent>
    </Card>
  );
}
