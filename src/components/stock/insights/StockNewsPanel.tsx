"use client";

import Link from "next/link";
import { SectionCard } from "@/components/common/SectionCard";
import { Badge } from "@/components/ui/badge";
import type { StockInsightsPayload } from "@/types/insights";
import { cleanNewsText } from "@/lib/utils";

type NewsPanelProps = {
  items: StockInsightsPayload["news"];
  code?: string;
  isLoading?: boolean;
};

const categoryLabel: Record<string, string> = {
  news: "뉴스",
  filing: "공시",
  report: "리포트",
};

const categoryStyle: Record<string, string> = {
  news: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-200",
  filing: "bg-sky-500/15 text-sky-700 dark:text-sky-200",
  report: "bg-violet-500/15 text-violet-700 dark:text-violet-200",
};

export function StockNewsPanel({ items, code, isLoading }: NewsPanelProps) {
  return (
    <SectionCard
      title="뉴스·공시"
      description="선택한 종목과 관련된 최신 뉴스, 공시, 증권사 리포트를 모아서 제공합니다."
      padding="md"
      titleSpacing="normal"
    >
      {isLoading ? (
        <p className="py-8 text-center text-sm text-zinc-500">
          뉴스를 불러오는 중입니다...
        </p>
      ) : items.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-500">
          {code ? `${code} 관련 소식이 없습니다.` : "종목을 선택하면 뉴스가 표시됩니다."}
        </p>
      ) : (
        <ul className="space-y-4">
          {items.map((article) => (
            <li
              key={article.id}
              className="rounded-2xl border border-zinc-200/70 bg-white/60 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-950/40"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                      <p className="text-sm text-zinc-500">{article.source}</p>
                      <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                        {cleanNewsText(article.title)}
                      </h3>
                    </div>
                    <Badge className={categoryStyle[article.category] ?? ""}>
                      {categoryLabel[article.category] ?? article.category}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
                    {cleanNewsText(article.summary)}
                  </p>
              <div className="mt-3 flex flex-col gap-2 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
                <span>{new Date(article.publishedAt).toLocaleString("ko-KR")}</span>
                <Link
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:underline dark:text-indigo-300"
                >
                  상세 보기 →
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
