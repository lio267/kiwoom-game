import Link from "next/link";
import { Button } from "@/components/ui/button";

/**
 * 랜딩 페이지 Footer
 * - 하단 CTA
 * - 프로젝트 정보
 * - 면책/버전/문의 placeholder
 */
export function LandingFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      {/* 하단 CTA 섹션 */}
      <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-sky-600 p-8 text-center sm:p-12">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            지금 바로 시작해보세요
          </h2>
          <p className="mt-3 text-indigo-100">
            종목 검색부터 테마 인사이트까지, 투자 분석의 첫 걸음
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="bg-white text-indigo-600 hover:bg-indigo-50"
            >
              <Link href="/stocks">
                종목 조회 시작하기
                <svg
                  className="ml-2 h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/30 bg-transparent text-white hover:bg-white/10"
            >
              <Link href="/stock-guide">주식가이드 보기</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* 푸터 정보 */}
      <div className="border-t border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row">
          {/* 프로젝트 이름 */}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
            </div>
            <span className="font-semibold text-zinc-900 dark:text-white">
              Next Info
            </span>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
              Beta
            </span>
          </div>

          {/* 링크 */}
          <div className="flex items-center gap-6 text-sm text-zinc-500 dark:text-zinc-400">
            <Link href="/stocks" className="hover:text-zinc-900 dark:hover:text-white">
              종목 조회
            </Link>
            <Link href="/compare" className="hover:text-zinc-900 dark:hover:text-white">
              종목 비교
            </Link>
            <Link href="/stock-guide" className="hover:text-zinc-900 dark:hover:text-white">
              주식가이드
            </Link>
          </div>

          {/* 면책/버전 */}
          <div className="text-center text-xs text-zinc-400 dark:text-zinc-500 sm:text-right">
            <p>본 서비스는 정보 제공 목적이며 투자 권유가 아닙니다.</p>
            <p className="mt-1">v0.1.0 · © 2024 Next Info</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
