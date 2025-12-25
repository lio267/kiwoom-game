"use client";

import { toast } from "sonner";
import { SectionCard } from "@/components/common/SectionCard";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  type ChartIntervalPreset,
  type ChartStyleOption,
  useChartSettings,
} from "@/store/chartSettingsStore";

const intervalOptions: Array<{ value: ChartIntervalPreset; label: string; icon: React.ReactNode }> = [
  {
    value: "daily",
    label: "일봉",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
      </svg>
    ),
  },
  {
    value: "weekly",
    label: "주봉",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
      </svg>
    ),
  },
  {
    value: "monthly",
    label: "월봉",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008zm6.75-4.5h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V15zm0 2.25h.008v.008h-.008v-.008zm2.25-4.5h.008v.008H16.5v-.008zm0 2.25h.008v.008H16.5V15z" />
      </svg>
    ),
  },
];

const styleOptions: Array<{ value: ChartStyleOption; label: string; description: string; badge?: string; icon: React.ReactNode }> = [
  {
    value: "line",
    label: "라인 차트",
    description: "종가만 연결한 심플한 추세선",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
      </svg>
    ),
  },
  {
    value: "candle",
    label: "캔들 차트",
    description: "시가/고가/저가/종가 모두 표시",
    badge: "준비 중",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
      </svg>
    ),
  },
];

export function ChartSettingsPanel() {
  const intervalPreset = useChartSettings((state) => state.intervalPreset);
  const setIntervalPreset = useChartSettings((state) => state.setIntervalPreset);
  const chartStyle = useChartSettings((state) => state.chartStyle);
  const setChartStyle = useChartSettings((state) => state.setChartStyle);
  const showIndicators = useChartSettings((state) => state.showIndicators);
  const toggleIndicators = useChartSettings((state) => state.toggleIndicators);

  const handleResetToDefaults = () => {
    setIntervalPreset("daily");
    setChartStyle("line");
    if (showIndicators) toggleIndicators();
    toast.success("차트 설정이 기본값으로 초기화되었습니다.");
  };

  const isDefault = intervalPreset === "daily" && chartStyle === "line" && !showIndicators;

  return (
    <SectionCard
      title="차트 설정"
      description="차트 표시 방식을 설정합니다. 설정은 자동으로 저장됩니다."
      padding="md"
      icon={
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
        </svg>
      }
    >
      <div className="space-y-8">
        {/* 기본 기간 */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <svg className="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              기본 기간
            </p>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            차트를 처음 열었을 때 표시되는 기간을 선택합니다.
          </p>
          <ToggleGroup
            value={intervalPreset}
            onValueChange={(value) =>
              setIntervalPreset(value as ChartIntervalPreset)
            }
          >
            {intervalOptions.map((option) => (
              <ToggleGroupItem key={option.value} value={option.value}>
                <span className="flex items-center gap-1.5">
                  {option.icon}
                  {option.label}
                </span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {/* 차트 타입 */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <svg className="h-4 w-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
            </svg>
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              차트 타입
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {styleOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setChartStyle(option.value)}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all ${
                  chartStyle === option.value
                    ? "border-[#3182F6] bg-blue-50 ring-1 ring-[#3182F6] dark:bg-blue-900/30"
                    : "border-border bg-card hover:border-muted-foreground/30 hover:bg-muted"
                }`}
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                  chartStyle === option.value
                    ? "bg-[#3182F6] text-white"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {option.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className={`font-medium ${
                      chartStyle === option.value
                        ? "text-[#3182F6] dark:text-blue-400"
                        : "text-foreground"
                    }`}>
                      {option.label}
                    </p>
                    {option.badge && (
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                        {option.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {option.description}
                  </p>
                </div>
                {chartStyle === option.value && (
                  <svg className="h-5 w-5 shrink-0 text-[#3182F6]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* 보조 지표 */}
        <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-5 py-4 dark:border-zinc-700 dark:bg-zinc-800">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-900/60 dark:text-indigo-300">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-zinc-900 dark:text-white">
                보조 지표 표시
              </p>
              <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-300">
                거래량, 이동평균선 등 부가 데이터를 함께 표시합니다.
              </p>
            </div>
          </div>
          <Switch
            checked={showIndicators}
            onCheckedChange={toggleIndicators}
            aria-label="보조 지표 표시 토글"
          />
        </div>

        {/* 기본값 초기화 */}
        <div className="flex items-center justify-between border-t border-zinc-200 pt-6 dark:border-zinc-700">
          <div>
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              설정 초기화
            </p>
            <p className="text-xs text-zinc-500">
              모든 차트 설정을 기본값으로 되돌립니다.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleResetToDefaults}
            disabled={isDefault}
            className="text-zinc-600 disabled:opacity-50"
          >
            <svg className="mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            기본값으로 초기화
          </Button>
        </div>
      </div>
    </SectionCard>
  );
}
