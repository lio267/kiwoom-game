"use client";

import { SectionCard } from "@/components/common/SectionCard";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Switch } from "@/components/ui/switch";
import {
  type ChartIntervalPreset,
  type ChartStyleOption,
  useChartSettings,
} from "@/store/chartSettingsStore";

const intervalOptions: Array<{ value: ChartIntervalPreset; label: string }> = [
  { value: "daily", label: "일" },
  { value: "weekly", label: "주" },
  { value: "monthly", label: "월" },
];

const styleOptions: Array<{ value: ChartStyleOption; label: string }> = [
  { value: "line", label: "라인" },
  { value: "candle", label: "캔들" },
];

export function ChartSettingsPanel() {
  const intervalPreset = useChartSettings((state) => state.intervalPreset);
  const setIntervalPreset = useChartSettings((state) => state.setIntervalPreset);
  const chartStyle = useChartSettings((state) => state.chartStyle);
  const setChartStyle = useChartSettings((state) => state.setChartStyle);
  const showIndicators = useChartSettings((state) => state.showIndicators);
  const toggleIndicators = useChartSettings((state) => state.toggleIndicators);

  return (
    <SectionCard
      title="차트 기본값"
      description="mock 상태에서도 설정 값을 저장해 두면 추후 실 API와 연결했을 때 동일하게 반영됩니다."
      padding="md"
    >
      <div className="space-y-6">
        <div className="space-y-3">
          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              기본 기간
            </p>
            <p className="text-xs text-zinc-500">
              /stocks 차트 버튼과 /compare 기간 토글의 초기값을 제어합니다.
            </p>
          </div>
          <ToggleGroup
            value={intervalPreset}
            onValueChange={(value) =>
              setIntervalPreset(value as ChartIntervalPreset)
            }
          >
            {intervalOptions.map((option) => (
              <ToggleGroupItem key={option.value} value={option.value}>
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              차트 타입
            </p>
            <p className="text-xs text-zinc-500">
              라인 또는 캔들 중 기본 표시 방식을 지정합니다.
            </p>
          </div>
          <ToggleGroup
            value={chartStyle}
            onValueChange={(value) =>
              setChartStyle(value as ChartStyleOption)
            }
          >
            {styleOptions.map((option) => (
              <ToggleGroupItem key={option.value} value={option.value}>
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-white/60 px-4 py-3 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-950/40">
          <div>
            <p className="font-semibold text-zinc-900 dark:text-white">
              보조 지표 표시
            </p>
            <p className="text-xs text-zinc-500">
              거래량 막대 등 부가 데이터를 표시할지 제어합니다.
            </p>
          </div>
          <Switch checked={showIndicators} onCheckedChange={toggleIndicators} />
        </div>
      </div>
    </SectionCard>
  );
}
