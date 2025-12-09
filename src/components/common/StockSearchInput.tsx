"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { StockInfoItem } from "@/types";

type StockSearchInputProps = {
  placeholder?: string;
  onSelect: (stock: StockInfoItem) => void;
  className?: string;
};

type SearchResponse = { data: StockInfoItem[] };

export function StockSearchInput({
  onSelect,
  placeholder = "종목명 또는 코드를 입력하세요",
  className,
}: StockSearchInputProps) {
  const [keyword, setKeyword] = useState("");
  const debouncedKeyword = useDebouncedValue(keyword, 350);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchSearchResults = useCallback(async (query: string) => {
    const params = new URLSearchParams();
    if (query) {
      params.set("q", query);
    }
    const response = await fetch(`/api/stock/search?${params.toString()}`);
    if (!response.ok) {
      throw new Error("종목 검색에 실패했습니다.");
    }
    const payload = (await response.json()) as SearchResponse;
    return payload.data;
  }, []);

  const { data = [], isFetching } = useQuery({
    queryKey: ["stock-search", debouncedKeyword],
    queryFn: () => fetchSearchResults(debouncedKeyword),
    staleTime: 60_000,
    placeholderData: () => [],
  });

  const results = useMemo(() => data, [data]);

  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const resolveSafeIndex = useCallback(
    (list: StockInfoItem[]) =>
      Math.min(activeIndex, Math.max(list.length - 1, 0)),
    [activeIndex]
  );

  const handleSelect = useCallback(
    (stock: StockInfoItem) => {
      onSelect(stock);
      setKeyword("");
      setOpen(false);
    },
    [onSelect]
  );

  const selectCandidate = useCallback(
    (list: StockInfoItem[], overrideIndex?: number) => {
      if (!list.length) {
        return;
      }
      const index =
        overrideIndex !== undefined ? overrideIndex : resolveSafeIndex(list);
      const candidate = list[index] ?? list[0];
      if (candidate) {
        handleSelect(candidate);
      }
    },
    [handleSelect, resolveSafeIndex]
  );

  const handleKeyDown = async (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Enter") {
      event.preventDefault();
      const trimmed = keyword.trim();
      if (!trimmed) {
        return;
      }
      if (trimmed !== debouncedKeyword) {
        try {
          const freshResults = await fetchSearchResults(trimmed);
          selectCandidate(freshResults, 0);
        } catch (error) {
          console.error("[StockSearchInput] 즉시 검색 실패", error);
        }
      } else {
        selectCandidate(results);
      }
      return;
    }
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
    }
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <Input
        value={keyword}
        onChange={(event) => {
          setKeyword(event.target.value);
          setActiveIndex(0);
        }}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        spellCheck={false}
        className={cn(
          "h-12 rounded-2xl border border-zinc-200/80 bg-white/95 px-5 text-sm shadow-sm ring-1 ring-black/5",
          "focus:border-zinc-900 focus:ring-2 focus:ring-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-white"
        )}
      />
      {open && (
        <div className="absolute left-0 top-full z-30 mt-3 w-full overflow-hidden rounded-2xl border border-zinc-200/70 bg-white/95 shadow-2xl ring-1 ring-black/5 dark:border-zinc-800 dark:bg-zinc-900/95">
          {isFetching ? (
            <p className="px-4 py-3 text-sm text-zinc-500">검색 중입니다...</p>
          ) : results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-zinc-500">
              검색 결과가 없습니다.
            </p>
          ) : (
            <ul className="max-h-72 overflow-y-auto py-1">
              {results.map((item, index) => {
                const active = index === resolveSafeIndex(results);
                return (
                  <li key={item.code}>
                    <button
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => handleSelect(item)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm transition",
                        active
                          ? "bg-zinc-900/5 text-zinc-900 dark:bg-white/10 dark:text-white"
                          : "hover:bg-zinc-50 dark:hover:bg-zinc-800/70"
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
