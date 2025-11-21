import { PageHeader } from "@/components/common/PageHeader";
import { ChartSettingsPanel } from "@/components/settings/ChartSettingsPanel";
import { RealtimeSettingsPanel } from "@/components/settings/RealtimeSettingsPanel";

export default function SettingsPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:py-12 lg:py-16">
      <PageHeader
        eyebrow="SETTINGS"
        title="환경 설정"
        subtitle="실제 API와 연결되기 전이라도 UI에서 동일한 흐름으로 옵션을 구성해 둘 수 있도록 mock 상태를 저장합니다."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartSettingsPanel />
        <RealtimeSettingsPanel />
      </div>
    </div>
  );
}
