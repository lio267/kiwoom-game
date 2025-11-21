"use client";

import { SectionCard } from "@/components/common/SectionCard";
import { useRealtimeSettings } from "@/store/realtimeSettingsStore";

export function RealtimeSettingsSummary() {
  const autoRefresh = useRealtimeSettings((state) => state.autoRefresh);
  const refreshIntervalSec = useRealtimeSettings(
    (state) => state.refreshIntervalSec
  );
  const verboseLogging = useRealtimeSettings((state) => state.verboseLogging);

  return (
    <SectionCard
      title="실시간 정책 미리보기"
      description="실시간 페이지는 아래 설정에 따라 자동으로 새로고침됩니다."
      padding="md"
      shadow="none"
      radius="md"
    >
      <dl className="grid gap-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs uppercase tracking-wide text-zinc-500">
            자동 새로고침
          </dt>
          <dd className="mt-1 font-semibold text-zinc-900 dark:text-white">
            {autoRefresh ? "사용" : "중지"}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-zinc-500">
            주기(초)
          </dt>
          <dd className="mt-1 font-semibold text-zinc-900 dark:text-white">
            {refreshIntervalSec}초
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-zinc-500">
            상세 로그
          </dt>
          <dd className="mt-1 font-semibold text-zinc-900 dark:text-white">
            {verboseLogging ? "ON" : "OFF"}
          </dd>
        </div>
      </dl>
    </SectionCard>
  );
}
