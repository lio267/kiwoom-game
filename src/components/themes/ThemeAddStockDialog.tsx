"use client";

import { useCallback, useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { StockInfoItem } from "@/types";

type ThemeAddStockDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onAddStock: (stockCode: string, stockName: string) => void;
  themeName: string;
  /** 이미 테마에 포함된 종목 코드들 */
  existingCodes: string[];
};

type SearchResponse = { data: StockInfoItem[] };

const MIN_KEYWORD_LENGTH = 2;

export function ThemeAddStockDialog({
  isOpen,
  onClose,
  onAddStock,
  themeName,
  existingCodes,
}: ThemeAddStockDialogProps) {
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState<StockInfoItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isComposing, setIsComposing] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  // 다이얼로그 열릴 때 포커스
  useEffect(() => {
    if (isOpen) {
      setKeyword("");
      setResults([]);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // ESC 키로 닫기
  useEffect(() => {
    if (!isOpen) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  // 검색 API 호출
  const fetchResults = useCallback(async (query: string, reqId: number) => {
    const trimmed = query.trim();
    if (trimmed.length < MIN_KEYWORD_LENGTH) {
      setResults([]);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);

    try {
      const params = new URLSearchParams({ q: trimmed });
      const response = await fetch(`/api/stock/search?${params.toString()}`, {
        signal: controller.signal,
      });

      if (!response.ok) throw new Error("검색 실패");

      const data = (await response.json()) as SearchResponse;

      if (reqId === requestIdRef.current) {
        setResults(data.data ?? []);
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        console.error("[ThemeAddStockDialog] 검색 오류:", error);
      }
    } finally {
      if (reqId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  // 키워드 변경 시 검색
  useEffect(() => {
    const reqId = ++requestIdRef.current;
    const timer = setTimeout(() => fetchResults(keyword, reqId), 200);
    return () => clearTimeout(timer);
  }, [keyword, fetchResults]);

  // 종목 선택
  const handleSelect = useCallback(
    (stock: StockInfoItem) => {
      if (existingCodes.includes(stock.code)) {
        return; // 이미 있는 종목은 무시
      }
      onAddStock(stock.code, stock.name);
      setKeyword("");
      setResults([]);
    },
    [existingCodes, onAddStock]
  );

  // Enter 키 처리
  const handleKeyDown = useCallback(
    async (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && !isComposing) {
        e.preventDefault();
        const snapshotValue = e.currentTarget.value.trim();
        if (snapshotValue.length < MIN_KEYWORD_LENGTH) return;

        // 첫 번째 결과 선택 (이미 있는 종목 제외)
        const available = results.filter((r) => !existingCodes.includes(r.code));
        if (available.length > 0) {
          handleSelect(available[0]);
        }
      }
    },
    [isComposing, results, existingCodes, handleSelect]
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 배경 오버레이 */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* 다이얼로그 */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-700 dark:bg-zinc-900">
        {/* 헤더 */}
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
              종목 추가
            </h3>
            <p className="text-sm text-zinc-500">
              <span className="font-medium text-indigo-600 dark:text-indigo-400">
                {themeName}
              </span>{" "}
              테마에 종목을 추가합니다
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <svg
              className="h-5 w-5 text-zinc-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* 검색 입력 */}
        <Input
          ref={inputRef}
          id="theme-stock-search"
          name="theme-stock-search"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={handleKeyDown}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={() => setIsComposing(false)}
          placeholder="종목명 또는 코드 검색..."
          className="mb-4"
          autoComplete="off"
        />

        {/* 검색 결과 */}
        <div className="max-h-[300px] overflow-y-auto rounded-xl border border-zinc-200 dark:border-zinc-700">
          {isLoading && (
            <div className="p-4 text-center text-sm text-zinc-500">
              검색 중...
            </div>
          )}

          {!isLoading && keyword.trim().length >= MIN_KEYWORD_LENGTH && results.length === 0 && (
            <div className="p-4 text-center text-sm text-zinc-500">
              검색 결과가 없습니다
            </div>
          )}

          {!isLoading && keyword.trim().length < MIN_KEYWORD_LENGTH && (
            <div className="p-4 text-center text-sm text-zinc-500">
              2글자 이상 입력하세요
            </div>
          )}

          {!isLoading && results.length > 0 && (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {results.slice(0, 10).map((stock) => {
                const isExisting = existingCodes.includes(stock.code);

                return (
                  <li key={stock.code}>
                    <button
                      type="button"
                      onClick={() => !isExisting && handleSelect(stock)}
                      disabled={isExisting}
                      className={cn(
                        "flex w-full items-center justify-between px-4 py-3 text-left transition",
                        isExisting
                          ? "cursor-not-allowed opacity-50"
                          : "hover:bg-zinc-50 dark:hover:bg-zinc-800"
                      )}
                    >
                      <div>
                        <p className="font-medium text-zinc-900 dark:text-white">
                          {stock.name}
                        </p>
                        <p className="text-xs text-zinc-500">{stock.code}</p>
                      </div>
                      {isExisting ? (
                        <Badge variant="outline" className="text-xs">
                          이미 추가됨
                        </Badge>
                      ) : (
                        <Badge className="bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs">
                          추가
                        </Badge>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* 하단 버튼 */}
        <div className="mt-4 flex justify-end">
          <Button variant="outline" onClick={onClose}>
            닫기
          </Button>
        </div>
      </div>
    </div>
  );
}
