import Link from "next/link";
import { Button } from "@/components/ui/button";

/**
 * 사용 시나리오 3-step 안내
 * - 초보 사용자를 위한 시작 가이드
 * - 타임라인 스타일 디자인
 */

const steps = [
  {
    step: 1,
    title: "종목 검색",
    description: "관심 있는 종목명이나 코드를 검색하여 실시간 시세와 차트를 확인하세요.",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
    gradient: "from-blue-500 to-cyan-500",
    preview: (
      <div className="mt-4 flex items-center gap-2 rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800">
        <div className="h-8 w-8 rounded bg-blue-500 flex items-center justify-center text-[10px] font-bold text-white">삼성</div>
        <div className="flex-1">
          <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">삼성전자</p>
          <p className="text-[10px] text-zinc-500">005930</p>
        </div>
        <span className="text-xs font-semibold text-rose-500">+1.28%</span>
      </div>
    ),
  },
  {
    step: 2,
    title: "종목 비교 분석",
    description: "여러 종목을 선택하여 수익률, 거래량, 지표를 정규화 차트로 비교하세요.",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
      </svg>
    ),
    gradient: "from-emerald-500 to-teal-500",
    preview: (
      <div className="mt-4 flex h-16 items-end gap-1 rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800">
        {[40, 55, 45, 60, 75, 65, 80].map((h, i) => (
          <div key={i} className="flex-1 flex gap-0.5">
            <div className="flex-1 rounded-t bg-blue-400" style={{ height: `${h}%` }} />
            <div className="flex-1 rounded-t bg-emerald-400" style={{ height: `${h - 10 + Math.random() * 20}%` }} />
          </div>
        ))}
      </div>
    ),
  },
  {
    step: 3,
    title: "AI 인사이트 확인",
    description: "AI 기반 차트 분석과 테마 인사이트로 투자 시야를 넓혀보세요.",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
      </svg>
    ),
    gradient: "from-violet-500 to-purple-500",
    preview: (
      <div className="mt-4 rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800">
        <div className="flex items-center gap-2">
          <span className="text-lg">🤖</span>
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">AI 분석 요약</span>
        </div>
        <p className="mt-1.5 text-[10px] leading-relaxed text-zinc-500 dark:text-zinc-400">
          단기 상승 모멘텀 유지. 외국인 순매수 지속...
        </p>
      </div>
    ),
  },
];

export function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-white dark:bg-zinc-900">
      {/* 배경 장식 */}
      <div className="absolute left-1/2 top-0 h-full w-px bg-gradient-to-b from-transparent via-zinc-200 to-transparent dark:via-zinc-800" />

      <div className="mx-auto max-w-6xl px-4 py-20 sm:py-24">
        {/* 섹션 헤더 */}
        <div className="text-center">
          <span className="inline-flex items-center rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-700 dark:bg-violet-900/50 dark:text-violet-300">
            시작 가이드
          </span>
          <h2 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-white sm:text-3xl lg:text-4xl">
            3단계로 시작하는
            <br className="sm:hidden" />
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent"> 스마트 투자</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-zinc-600 dark:text-zinc-400">
            복잡한 설정 없이, 바로 시작할 수 있습니다.
          </p>
        </div>

        {/* 스텝 카드 - 타임라인 스타일 */}
        <div className="relative mt-16">
          {/* 연결선 */}
          <div className="absolute left-1/2 top-0 hidden h-full w-0.5 -translate-x-1/2 bg-gradient-to-b from-blue-500 via-emerald-500 to-violet-500 md:block" />

          <div className="space-y-12 md:space-y-0">
            {steps.map((item, idx) => (
              <div
                key={item.step}
                className={`relative md:flex md:items-center md:gap-8 ${idx % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}
              >
                {/* 타임라인 점 */}
                <div className="absolute left-1/2 hidden h-4 w-4 -translate-x-1/2 rounded-full border-4 border-white bg-gradient-to-r shadow-lg dark:border-zinc-900 md:block" style={{ background: `linear-gradient(to right, var(--tw-gradient-stops))` }}>
                  <div className={`h-full w-full rounded-full bg-gradient-to-r ${item.gradient}`} />
                </div>

                {/* 카드 */}
                <div className={`md:w-1/2 ${idx % 2 === 0 ? "md:pr-12 md:text-right" : "md:pl-12"}`}>
                  <div className="group relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-sm transition-all hover:shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
                    {/* 스텝 번호 + 아이콘 */}
                    <div className={`flex items-center gap-3 ${idx % 2 === 0 ? "md:flex-row-reverse" : ""}`}>
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r text-white shadow-lg ${item.gradient}`}>
                        {item.icon}
                      </div>
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-sm font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                        {item.step}
                      </div>
                    </div>

                    {/* 제목 */}
                    <h3 className={`mt-4 text-xl font-bold text-zinc-900 dark:text-white ${idx % 2 === 0 ? "md:text-right" : ""}`}>
                      {item.title}
                    </h3>

                    {/* 설명 */}
                    <p className={`mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 ${idx % 2 === 0 ? "md:text-right" : ""}`}>
                      {item.description}
                    </p>

                    {/* 미리보기 */}
                    {item.preview}
                  </div>
                </div>

                {/* 스페이서 */}
                <div className="hidden md:block md:w-1/2" />
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <Button asChild size="lg" className="shadow-lg shadow-indigo-500/25">
            <Link href="/stocks">
              지금 바로 시작하기
              <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </Button>
          <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
            회원가입 없이 무료로 이용 가능
          </p>
        </div>
      </div>
    </section>
  );
}
