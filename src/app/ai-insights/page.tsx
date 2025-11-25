"use client";

import { useRouter } from "next/navigation";
import { SearchStockInput } from "@/components/SearchStockInput";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const POPULAR_STOCKS = [
  { code: "005930", name: "삼성전자" },
  { code: "000660", name: "SK하이닉스" },
  { code: "035420", name: "NAVER" },
  { code: "035720", name: "카카오" },
  { code: "373220", name: "LG에너지솔루션" },
];

export default function AIInsightsPage() {
  const router = useRouter();

  const handleSelect = (code: string) => {
    router.push(`/stock/${code}`);
  };

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-16 sm:py-24">
      <div className="flex flex-col items-center text-center">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
          {/* Sparkles Icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
          AI 차트 코멘터리
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
          기술적 지표, 수급, 뉴스 데이터를 종합하여 AI가 분석한 차트 해설을 확인해보세요.
          복잡한 차트를 알기 쉽게 설명해드립니다.
        </p>
      </div>

      <div className="mx-auto w-full max-w-lg">
        <SearchStockInput
          onSelect={handleSelect}
          placeholder="분석할 종목을 검색하세요 (예: 삼성전자)"
          className="shadow-lg"
        />
      </div>

      <div className="mt-8">
        <p className="mb-4 text-center text-sm font-medium text-zinc-500">
          인기 종목 바로가기
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {POPULAR_STOCKS.map((stock) => (
            <Button
              key={stock.code}
              variant="outline"
              onClick={() => handleSelect(stock.code)}
              className="rounded-full"
            >
              {stock.name}
            </Button>
          ))}
        </div>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        <FeatureCard
          title="기술적 분석"
          description="RSI, MACD, 이동평균선 등 주요 지표를 자동으로 계산하고 해석합니다."
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" x2="18" y1="20" y2="10" />
              <line x1="12" x2="12" y1="20" y2="4" />
              <line x1="6" x2="6" y1="20" y2="14" />
            </svg>
          }
        />
        <FeatureCard
          title="수급 분석"
          description="외국인, 기관의 매매 동향을 파악하여 수급 주체의 의도를 분석합니다."
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          }
        />
        <FeatureCard
          title="뉴스 요약"
          description="최신 뉴스와 공시를 실시간으로 수집하여 차트에 미치는 영향을 설명합니다."
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
              <path d="M18 14h-8" />
              <path d="M15 18h-5" />
              <path d="M10 6h8v4h-8V6Z" />
            </svg>
          }
        />
      </div>
    </main>
  );
}

function FeatureCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <Card className="border-zinc-200 bg-white/50 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
      <CardHeader>
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
          {icon}
        </div>
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
      </CardContent>
    </Card>
  );
}
