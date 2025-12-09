import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * 핵심 기능 5개 소개 그리드
 * - 각 카드는 아이콘, 제목, 설명, 링크로 구성
 */

const features = [
  {
    title: "종목 검색·차트",
    description: "코스피/코스닥 전체 종목을 빠르게 찾고, 상세 정보와 다중 차트를 한 화면에서 확인하세요.",
    href: "/stocks",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
    iconBg: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
  },
  {
    title: "종목 비교 분석",
    description: "선택한 여러 종목의 수익률과 지표를 정규화된 차트와 표에서 한눈에 비교하세요.",
    href: "/compare",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
      </svg>
    ),
    iconBg: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400",
  },
  {
    title: "테마 인사이트",
    description: "AI, 반도체, 2차전지 등 테마별 추천 종목과 나만의 관심 종목을 함께 모니터링하세요.",
    href: "/stocks",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
      </svg>
    ),
    iconBg: "bg-violet-100 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400",
  },
  {
    title: "AI 차트 코멘터리",
    description: "기술적 지표, 수급 변화, 뉴스 이벤트를 종합한 AI 기반 차트 분석을 확인하세요.",
    href: "/stocks",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
      </svg>
    ),
    iconBg: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
  },
  {
    title: "주식가이드",
    description: "주식 입문자를 위한 기초 용어, 지표 해석, 투자 전략 학습 가이드를 제공합니다.",
    href: "/stock-guide",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
      </svg>
    ),
    iconBg: "bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400",
  },
];

export function FeatureGrid() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
      {/* 섹션 헤더 */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-white sm:text-3xl">
          핵심 기능
        </h2>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400">
          투자 분석에 필요한 기능들을 간결하게 제공합니다
        </p>
      </div>

      {/* 기능 그리드 */}
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, idx) => (
          <Link
            key={feature.title}
            href={feature.href}
            className={cn(
              "group relative rounded-2xl border border-zinc-200 bg-white p-6 transition-all hover:-translate-y-1 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900",
              // 마지막 카드가 홀수일 때 가운데 정렬
              idx === features.length - 1 && features.length % 3 === 1 && "lg:col-start-2"
            )}
          >
            {/* 아이콘 */}
            <div className={cn("inline-flex h-12 w-12 items-center justify-center rounded-xl", feature.iconBg)}>
              {feature.icon}
            </div>

            {/* 제목 */}
            <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white">
              {feature.title}
            </h3>

            {/* 설명 */}
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {feature.description}
            </p>

            {/* 링크 표시 */}
            <div className="mt-4 flex items-center text-sm font-medium text-indigo-600 dark:text-indigo-400">
              살펴보기
              <svg
                className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
