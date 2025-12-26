"use client";

import Link from "next/link";

/**
 * 핵심 기능 섹션 (7개)
 * - MY 종목 한눈에
 * - 종목 비교
 * - AI 인사이트
 * - 테마별 보기
 * - 초보자 친화 설명
 * - 실시간 업데이트
 * - 투자 게임
 */

const features = [
  {
    title: "MY 종목 한눈에",
    description: "관심 종목을 모아 흐름만 빠르게 파악",
    detail: "내 관심사만 모아보니 시장이 더 쉬워요",
    href: "/stocks",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
      </svg>
    ),
    color: "bg-amber-500",
    lightBg: "bg-amber-50 dark:bg-amber-900/20",
  },
  {
    title: "종목 비교",
    description: "PER·PBR·ROE를 나란히 비교",
    detail: "같은 기준으로 보니 차이가 보여요",
    href: "/compare",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
      </svg>
    ),
    color: "bg-emerald-500",
    lightBg: "bg-emerald-50 dark:bg-emerald-900/20",
  },
  {
    title: "AI 인사이트",
    description: "차트·수급·뉴스를 한 문장으로 요약",
    detail: "복잡한 데이터를 읽을 수 있는 문장으로",
    href: "/ai-insights",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
      </svg>
    ),
    color: "bg-indigo-500",
    lightBg: "bg-indigo-50 dark:bg-indigo-900/20",
  },
  {
    title: "테마별 보기",
    description: "지금 시장에서 움직이는 섹터 한 번에",
    detail: "AI, 반도체, 2차전지 등 테마별 모아보기",
    href: "/stocks",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
      </svg>
    ),
    color: "bg-rose-500",
    lightBg: "bg-rose-50 dark:bg-rose-900/20",
  },
  {
    title: "초보자 친화 설명",
    description: "용어 설명 + 참고 신호 제공",
    detail: "어려운 지표도 쉬운 말로 풀어드려요",
    href: "/stock-guide",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
      </svg>
    ),
    color: "bg-sky-500",
    lightBg: "bg-sky-50 dark:bg-sky-900/20",
  },
  {
    title: "실시간 업데이트",
    description: "키움증권 API 기반 실시간 시세",
    detail: "시장이 열린 동안 데이터가 계속 갱신돼요",
    href: "/stocks",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
      </svg>
    ),
    color: "bg-violet-500",
    lightBg: "bg-violet-50 dark:bg-violet-900/20",
  },
  {
    title: "투자 게임",
    description: "게임으로 배우는 포트폴리오 전략",
    detail: "리스크와 수익의 trade-off를 직접 체험해요",
    href: "/practice",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 6.087c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.036-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959v0a.64.64 0 01-.657.643 48.39 48.39 0 01-4.163-.3c.186 1.613.293 3.25.315 4.907a.656.656 0 01-.658.663v0c-.355 0-.676-.186-.959-.401a1.647 1.647 0 00-1.003-.349c-1.036 0-1.875 1.007-1.875 2.25s.84 2.25 1.875 2.25c.369 0 .713-.128 1.003-.349.283-.215.604-.401.959-.401v0c.31 0 .555.26.532.57a48.039 48.039 0 01-.642 5.056c1.518.19 3.058.309 4.616.354a.64.64 0 00.657-.643v0c0-.355-.186-.676-.401-.959a1.647 1.647 0 01-.349-1.003c0-1.035 1.008-1.875 2.25-1.875 1.243 0 2.25.84 2.25 1.875 0 .369-.128.713-.349 1.003-.215.283-.4.604-.4.959v0c0 .333.277.599.61.58a48.1 48.1 0 005.427-.63 48.05 48.05 0 00.582-4.717.532.532 0 00-.533-.57v0c-.355 0-.676.186-.959.401-.29.221-.634.349-1.003.349-1.035 0-1.875-1.007-1.875-2.25s.84-2.25 1.875-2.25c.37 0 .713.128 1.003.349.283.215.604.401.96.401v0a.656.656 0 00.658-.663 48.422 48.422 0 00-.37-5.36c-1.886.342-3.81.574-5.766.689a.578.578 0 01-.61-.58v0z" />
      </svg>
    ),
    color: "bg-pink-500",
    lightBg: "bg-pink-50 dark:bg-pink-900/20",
  },
];

export function FeatureGrid() {
  return (
    <section className="bg-white dark:bg-zinc-900">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:py-24">
        {/* 섹션 헤더 */}
        <div className="mb-16 text-center">
          <span className="inline-flex items-center rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
            핵심 기능
          </span>
          <h2 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-white sm:text-3xl">
            투자 정보, 더 쉽게 정리해드려요
          </h2>
          <p className="mt-3 text-zinc-600 dark:text-zinc-400">
            복잡한 숫자를 &ldquo;읽을 수 있는 문장&rdquo;으로 바꿔드립니다
          </p>
        </div>

        {/* 기능 그리드 */}
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {features.map((feature) => (
            <Link
              key={feature.title}
              href={feature.href}
              className="group overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-5 transition-all hover:border-zinc-300 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 sm:p-6"
            >
              {/* 아이콘 */}
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl text-white sm:h-12 sm:w-12 ${feature.color}`}>
                {feature.icon}
              </div>

              {/* 제목 */}
              <h3 className="mt-3 text-base font-semibold text-zinc-900 dark:text-white sm:mt-4 sm:text-lg">
                {feature.title}
              </h3>

              {/* 설명 */}
              <p className="mt-1 text-sm font-medium text-zinc-700 dark:text-zinc-300 sm:text-base">
                {feature.description}
              </p>

              {/* 좋은 점 */}
              <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 sm:text-sm">
                {feature.detail}
              </p>

              {/* 호버 시 링크 표시 */}
              <div className="mt-4 flex items-center text-sm font-medium text-indigo-600 opacity-0 transition-opacity group-hover:opacity-100 dark:text-indigo-400">
                자세히 보기
                <svg className="ml-1 h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>
            </Link>
          ))}
        </div>

        {/* 추가 문구 */}
        <div className="mt-12 text-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            실제 투자자들이 가장 오래 머무는 페이지는 <span className="font-medium text-zinc-700 dark:text-zinc-300">&lsquo;종목 비교&rsquo;</span>입니다
          </p>
        </div>
      </div>
    </section>
  );
}
