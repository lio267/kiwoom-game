import Link from "next/link";
import { Button } from "@/components/ui/button";

/**
 * 사용 시나리오 3-step 안내
 * - 초보 사용자를 위한 시작 가이드
 */

const steps = [
  {
    step: 1,
    title: "종목 검색",
    description: "관심 있는 종목명이나 코드를 검색하여 상세 정보와 차트를 확인하세요.",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
  },
  {
    step: 2,
    title: "관심 종목 비교",
    description: "여러 종목을 선택하여 수익률, 거래량, 지표를 한눈에 비교 분석하세요.",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
      </svg>
    ),
  },
  {
    step: 3,
    title: "테마·뉴스로 확장",
    description: "테마 인사이트, AI 코멘터리, 뉴스·공시로 투자 시야를 넓혀보세요.",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5m.75-9l3-3 2.148 2.148A12.061 12.061 0 0116.5 7.605" />
      </svg>
    ),
  },
];

export function HowItWorks() {
  return (
    <section className="bg-zinc-50 dark:bg-zinc-900/50">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        {/* 섹션 헤더 */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white sm:text-3xl">
            처음이라면 이렇게 시작하세요
          </h2>
          <p className="mt-3 text-zinc-600 dark:text-zinc-400">
            3단계로 주식 분석의 기본을 익힐 수 있습니다
          </p>
        </div>

        {/* 스텝 카드 */}
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map((item, idx) => (
            <div key={item.step} className="relative">
              {/* 연결선 (데스크탑) */}
              {idx < steps.length - 1 && (
                <div className="absolute left-full top-12 hidden h-0.5 w-full -translate-y-1/2 bg-gradient-to-r from-indigo-200 to-transparent md:block" />
              )}

              <div className="relative rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                {/* 스텝 번호 */}
                <div className="absolute -top-3 left-6 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                  {item.step}
                </div>

                {/* 아이콘 */}
                <div className="mt-2 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                  {item.icon}
                </div>

                {/* 제목 */}
                <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white">
                  {item.title}
                </h3>

                {/* 설명 */}
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <Button asChild size="lg">
            <Link href="/stocks">
              지금 바로 시작하기
              <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
