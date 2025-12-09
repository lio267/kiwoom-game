import { Suspense } from "react";
import { AiInsightsClientPage } from "./AiInsightsClientPage";

function AiInsightsFallback() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-16 sm:py-24">
      <div className="rounded-2xl border border-dashed border-zinc-200 bg-white/50 p-6 text-center text-sm text-zinc-500 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        AI 차트 코멘터리를 준비 중입니다...
      </div>
    </div>
  );
}

export default function AIInsightsPage() {
  return (
    <Suspense fallback={<AiInsightsFallback />}>
      <AiInsightsClientPage />
    </Suspense>
  );
}
