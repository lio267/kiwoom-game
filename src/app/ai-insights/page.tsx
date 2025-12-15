import { Suspense } from "react";
import { Metadata } from "next";
import { AiInsightsClientPage } from "./AiInsightsClientPage";

export const metadata: Metadata = {
  title: "AI 인사이트",
  description:
    "LIV (LioView) AI 인사이트 - 차트, 수급, 뉴스를 AI가 분석하여 한 문장으로 요약해드립니다. 복잡한 데이터를 읽을 수 있는 문장으로.",
  openGraph: {
    title: "AI 인사이트 | LIV (LioView)",
    description: "LIV (LioView) - AI가 분석한 주식 인사이트를 확인하세요.",
  },
};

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
