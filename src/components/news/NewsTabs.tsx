"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { NewsTabType } from "@/lib/news";

type NewsTabsProps = {
  value: NewsTabType;
  onChange: (value: NewsTabType) => void;
  counts?: Record<NewsTabType, number>;
};

const tabs: { value: NewsTabType; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "news", label: "뉴스" },
  { value: "disclosure", label: "공시" },
  { value: "report", label: "리포트" },
];

export function NewsTabs({ value, onChange, counts }: NewsTabsProps) {
  return (
    <ToggleGroup
      value={value}
      onValueChange={(v: string) => onChange(v as NewsTabType)}
      size="sm"
      className="flex-wrap"
    >
      {tabs.map((tab) => {
        const count = counts?.[tab.value];
        // 카운트가 0이고 all이 아니면 비활성화
        const isEmpty = count === 0 && tab.value !== "all";

        return (
          <ToggleGroupItem
            key={tab.value}
            value={tab.value}
            disabled={isEmpty}
            className="gap-1"
          >
            {tab.label}
            {count !== undefined && count > 0 && (
              <span className="ml-0.5 text-[10px] opacity-60">{count}</span>
            )}
          </ToggleGroupItem>
        );
      })}
    </ToggleGroup>
  );
}
