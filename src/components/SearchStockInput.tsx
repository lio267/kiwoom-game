"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import type { StockInfoItem } from "@/types";
import { StockSearchInput as BaseStockSearchInput } from "@/components/common/StockSearchInput";
import { buildAiInsightsUrl } from "@/lib/utils";

type SearchStockInputProps = {
  className?: string;
  placeholder?: string;
  onSelect?: (code: string, stock: StockInfoItem) => void;
};

export function SearchStockInput({
  className,
  placeholder,
  onSelect,
}: SearchStockInputProps) {
  const router = useRouter();

  const handleSelect = useCallback(
    (stock: StockInfoItem) => {
      if (onSelect) {
        onSelect(stock.code, stock);
        return;
      }
      // AI 인사이트 페이지로 이동
      router.push(buildAiInsightsUrl({
        code: stock.code,
        name: stock.name,
        market: stock.marketName || stock.marketCode || "거래소",
      }));
    },
    [onSelect, router]
  );

  return (
    <BaseStockSearchInput
      className={className}
      placeholder={placeholder}
      onSelect={handleSelect}
    />
  );
}
