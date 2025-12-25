"use client";

import Link from "next/link";

/**
 * 주요 사용 안내 섹션
 * - 3단계로 플랫폼 사용법 안내
 * - 신규 사용자의 첫 경험 가이드
 */

const steps = [
  {
    step: 1,
    title: "종목 검색",
    description: "관심 있는 종목을 검색창에 입력하세요",
    detail: "삼성전자, SK하이닉스 등 종목명 또는 종목코드로 검색",
    href: "/stocks",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607z" />
      </svg>
    ),
  },
  {
    step: 2,
    title: "차트 & 지표 확인",
    description: "추세 차트와 주요 지표를 한눈에 확인하세요",
    detail: "현재가, 등락률, 거래량 등 핵심 정보 제공",
    href: "/stocks",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
      </svg>
    ),
  },
  {
    step: 3,
    title: "AI 분석 읽기",
    description: "AI가 정리한 차트 해설과 시장 인사이트를 확인하세요",
    detail: "기술적 지표, 수급, 뉴스를 종합한 AI 코멘터리",
    href: "/ai-insights",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
      </svg>
    ),
  },
];

const tips = [
  {
    label: "비교하기",
    text: "종목 비교 페이지에서 여러 종목을 나란히 비교해보세요",
    href: "/compare",
  },
  {
    label: "가이드",
    text: "투자 가이드에서 용어와 지표 설명을 확인하세요",
    href: "/stock-guide",
  },
];

export function UsageGuide() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-secondary to-background">
      {/* 배경 장식 */}
      <div className="absolute left-1/2 top-0 -z-10 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-br from-blue-100/50 to-indigo-100/30 blur-3xl dark:from-blue-500/5 dark:to-indigo-500/5" />

      <div className="mx-auto max-w-6xl px-4 py-20 sm:py-24">
        {/* 섹션 헤더 */}
        <div className="mb-16 text-center">
          <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-500/20 dark:text-blue-400">
            시작하기
          </span>
          <h2 className="mt-4 text-2xl font-bold text-foreground sm:text-3xl">
            3단계로 시작하세요
          </h2>
          <p className="mt-3 text-muted-foreground">
            복잡한 가입 없이 바로 사용할 수 있어요
          </p>
        </div>

        {/* 단계 카드 */}
        <div className="grid gap-6 sm:grid-cols-3">
          {steps.map((item, index) => (
            <Link
              key={item.step}
              href={item.href}
              className="group relative flex flex-col rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary/50 hover:shadow-lg"
            >
              {/* 연결선 (모바일에서 숨김) */}
              {index < steps.length - 1 && (
                <div className="absolute -right-3 top-1/2 z-10 hidden h-0.5 w-6 -translate-y-1/2 bg-gradient-to-r from-border to-transparent sm:block" />
              )}

              {/* 단계 번호 */}
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3182F6] text-sm font-bold text-white">
                  {item.step}
                </span>
                <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-blue-50 text-[#3182F6] dark:bg-blue-500/20 dark:text-blue-400">
                  {item.icon}
                </div>
              </div>

              {/* 제목 */}
              <h3 className="text-lg font-semibold text-foreground">
                {item.title}
              </h3>

              {/* 설명 */}
              <p className="mt-2 text-sm font-medium text-card-foreground">
                {item.description}
              </p>

              {/* 세부 내용 */}
              <p className="mt-1 text-xs text-muted-foreground">
                {item.detail}
              </p>

              {/* 호버 효과 */}
              <div className="mt-4 flex items-center text-sm font-medium text-[#3182F6] opacity-0 transition-opacity group-hover:opacity-100 dark:text-blue-400">
                바로가기
                <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>
            </Link>
          ))}
        </div>

        {/* 추가 팁 */}
        <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
          {tips.map((tip) => (
            <Link
              key={tip.label}
              href={tip.href}
              className="group flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm transition-all hover:border-primary/30 hover:shadow-sm"
            >
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground">
                {tip.label}
              </span>
              <span className="text-muted-foreground group-hover:text-foreground">
                {tip.text}
              </span>
              <svg className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
