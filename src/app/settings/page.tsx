import { PageHeader } from "@/components/common/PageHeader";
import { ChartSettingsPanel } from "@/components/settings/ChartSettingsPanel";

export default function SettingsPage() {
  return (
    <div className="relative min-h-screen">
      {/* 배경 패턴 */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white via-transparent to-white dark:from-zinc-950 dark:to-zinc-950" />

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:py-12 lg:py-16">
        <PageHeader
          eyebrow="SETTINGS"
          title="환경 설정"
          subtitle="실제 API와 연결되기 전이라도 UI에서 동일한 흐름으로 옵션을 구성해 둘 수 있도록 mock 상태를 저장합니다."
          gradient="violet"
        />
        <ChartSettingsPanel />
      </div>
    </div>
  );
}
