"use client";

import { ComparePeriod } from "@/types/compare";
import { useCompareStore } from "@/store/useCompareStore";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const PERIOD_OPTIONS: { label: string; value: ComparePeriod }[] = [
  { label: "1주", value: "1W" },
  { label: "1개월", value: "1M" },
  { label: "3개월", value: "3M" },
  { label: "6개월", value: "6M" },
];

export function ComparePeriodToggle() {
  const period = useCompareStore((state) => state.period);
  const setPeriod = useCompareStore((state) => state.setPeriod);

  const handleChange = (nextValue: string) => {
    const found = PERIOD_OPTIONS.find((option) => option.value === nextValue);
    if (found) {
      setPeriod(found.value);
    }
  };

  return (
    <ToggleGroup value={period} onValueChange={handleChange} size="sm">
      {PERIOD_OPTIONS.map((option) => (
        <ToggleGroupItem key={option.value} value={option.value}>
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
