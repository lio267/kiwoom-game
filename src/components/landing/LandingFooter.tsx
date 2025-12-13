import Link from "next/link";
import { Button } from "@/components/ui/button";

/**
 * Final CTA + Footer
 * - 감성 강화형 문구
 * - 법적 정보 포함
 */
export function LandingFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      {/* Final CTA 섹션 */}
      <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:py-24">
        {/* 감성 문구 */}
        <p className="text-lg text-zinc-500 dark:text-zinc-400">
          판단은 당신의 몫입니다.
        </p>
        <h2 className="mt-2 text-2xl font-bold text-zinc-900 dark:text-white sm:text-3xl">
          LIV는 생각을 정리해줄 뿐입니다.
        </h2>

        <div className="mt-8">
          <Button asChild size="lg" className="px-10 shadow-lg shadow-indigo-500/20">
            <Link href="/stocks">
              내 종목으로 시작하기
              <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </Button>
        </div>

        <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-500">
          가입 없이 무료로 시작할 수 있어요
        </p>
      </div>

      {/* 메인 푸터 */}
      <div className="border-t border-zinc-100 dark:border-zinc-800">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {/* 브랜드 */}
            <div className="sm:col-span-2 lg:col-span-1">
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700">
                  <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-zinc-900 dark:text-white">LIV</span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">LioView</span>
                </div>
              </Link>
              <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
                나만의 시각으로 시장을 보다
              </p>
              <p className="mt-2 text-xs text-zinc-400 dark:text-zinc-500">
                Powered by Kiwoom Open API
              </p>
            </div>

            {/* 서비스 */}
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">서비스</h3>
              <ul className="mt-4 space-y-3">
                {[
                  { label: "MY 종목", href: "/stocks" },
                  { label: "종목 비교", href: "/compare" },
                  { label: "AI 인사이트", href: "/ai-insights" },
                  { label: "테마 보기", href: "/stocks" },
                ].map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* 리소스 */}
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">리소스</h3>
              <ul className="mt-4 space-y-3">
                {[
                  { label: "투자 가이드", href: "/stock-guide" },
                  { label: "용어 사전", href: "/stock-guide" },
                  { label: "자주 묻는 질문", href: "#faq" },
                ].map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* 문의 */}
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">문의</h3>
              <ul className="mt-4 space-y-3">
                <li>
                  <span className="text-sm text-zinc-400 dark:text-zinc-500">
                    contact@liv.ai
                  </span>
                  <span className="ml-2 text-xs text-zinc-400 dark:text-zinc-600">(준비 중)</span>
                </li>
              </ul>
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">법적 고지</h3>
                <ul className="mt-3 space-y-2">
                  {[
                    { label: "이용약관", href: "#" },
                    { label: "개인정보처리방침", href: "#" },
                  ].map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="text-xs text-zinc-400 transition-colors hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 하단 바 - 면책 문구 */}
      <div className="border-t border-zinc-100 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-center text-xs text-zinc-500 dark:text-zinc-500 sm:text-left">
              본 서비스는 투자 권유가 아닌 정보 제공 목적입니다.
              투자 판단과 책임은 사용자 본인에게 있습니다.
            </p>
            <p className="text-xs text-zinc-400 dark:text-zinc-600">
              © 2025 LIV (LioView). All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
