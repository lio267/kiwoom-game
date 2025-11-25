"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import type { StockInfoItem } from "@/lib/kiwoom/api/stock-info";
import { StockSearchInput as BaseStockSearchInput } from "@/components/common/StockSearchInput";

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
      router.push(`/stock/${stock.code}`);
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
