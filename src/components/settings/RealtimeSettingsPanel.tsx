"use client";

import { SectionCard } from "@/components/common/SectionCard";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useRealtimeSettings } from "@/store/realtimeSettingsStore";

export function RealtimeSettingsPanel() {
  const autoRefresh = useRealtimeSettings((state) => state.autoRefresh);
  const refreshIntervalSec = useRealtimeSettings(
    (state) => state.refreshIntervalSec
  );
  const verboseLogging = useRealtimeSettings((state) => state.verboseLogging);
  const setAutoRefresh = useRealtimeSettings((state) => state.setAutoRefresh);
  const setRefreshIntervalSec = useRealtimeSettings(
    (state) => state.setRefreshIntervalSec
  );
  const setVerboseLogging = useRealtimeSettings(
    (state) => state.setVerboseLogging
  );

  return (
    <SectionCard
      title="실시간 정책"
      description="웹소켓 대신 polling을 사용하므로 자동 새로고침 옵션과 로그 전략을 이곳에서 제어합니다."
      padding="md"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-white/60 px-4 py-3 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-950/40">
          <div>
            <p className="font-semibold text-zinc-900 dark:text-white">
              자동 새로고침
            </p>
            <p className="text-xs text-zinc-500">
              실시간 페이지에서 선택된 종목을 주기적으로 갱신합니다.
            </p>
          </div>
          <Switch checked={autoRefresh} onCheckedChange={setAutoRefresh} />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            새로고침 주기 (초)
          </p>
          <Input
            type="number"
            min={5}
            max={120}
            value={refreshIntervalSec}
            onChange={(event) =>
              setRefreshIntervalSec(Number(event.target.value))
            }
            className="w-32"
          />
          <p className="text-xs text-zinc-500">
            5~120초 범위에서 조절할 수 있습니다.
          </p>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-white/60 px-4 py-3 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-950/40">
          <div>
            <p className="font-semibold text-zinc-900 dark:text-white">
              상세 로그 출력
            </p>
            <p className="text-xs text-zinc-500">
              각 자동 갱신 시점에 로그를 남길지 결정합니다.
            </p>
          </div>
          <Switch
            checked={verboseLogging}
            onCheckedChange={setVerboseLogging}
          />
        </div>
      </div>
    </SectionCard>
  );
}
