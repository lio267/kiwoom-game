"use client";

import { Timeframe } from "@/lib/type/stock";

interface TimeSelectorProps {
  value: Timeframe;
  onChange: (next: Timeframe) => void;
}

const OPTIONS: Array<{ label: string; value: Timeframe }> = [
  { label: "년봉", value: "YEAR" },
  { label: "월봉", value: "MONTH" },
  { label: "주봉", value: "WEEK" },
  { label: "일봉", value: "DAY" },
  { label: "분봉", value: "MINUTE" },
];

export function TimeSelector({ value, onChange }: TimeSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {OPTIONS.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              isActive
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
