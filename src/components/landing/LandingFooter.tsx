import Link from "next/link";
import { Button } from "@/components/ui/button";

/**
 * 랜딩 페이지 Footer
 * - 하단 CTA
 * - 프로젝트 정보
 * - 전문적인 푸터 레이아웃
 */
export function LandingFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      {/* 하단 CTA 섹션 */}
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#3182F6] to-[#1B64DA] p-8 sm:p-12">
          {/* 배경 패턴 */}
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />

          <div className="relative text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              무료로 시작하기
            </span>

            <h2 className="mt-6 text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
              더 나은 투자 결정을 위한
              <br />
              첫 걸음을 시작하세요
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-indigo-100">
              실시간 시세, AI 분석, 종목 비교까지. 투자에 필요한 모든 정보를 한 곳에서 확인하세요.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                asChild
                variant="ghost"
                size="lg"
                className="bg-white px-8 text-[#3182F6] shadow-xl shadow-blue-900/20 hover:bg-blue-50 hover:text-[#1B64DA]"
              >
                <Link href="/stocks">
                  지금 시작하기
                  <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
              >
                <Link href="/stock-guide">투자 가이드 보기</Link>
              </Button>
            </div>

            {/* 소셜 프루프 */}
            <div className="mt-10 flex items-center justify-center gap-4">
              <div className="flex -space-x-2">
                {["bg-blue-400", "bg-emerald-400", "bg-amber-400", "bg-rose-400", "bg-sky-400"].map((bg, i) => (
                  <div key={i} className={`h-8 w-8 rounded-full ${bg} ring-2 ring-blue-600 flex items-center justify-center text-[10px] font-bold text-white`}>
                    {["K", "S", "H", "L", "J"][i]}
                  </div>
                ))}
              </div>
              <p className="text-sm text-indigo-100">
                <span className="font-semibold text-white">1,200+</span> 투자자와 함께하세요
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 메인 푸터 */}
      <div className="border-t border-zinc-100 dark:border-zinc-800">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {/* 브랜드 */}
            <div className="sm:col-span-2 lg:col-span-1">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 shadow-lg shadow-indigo-500/20">
                  <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <div>
                  <span className="text-lg font-bold text-zinc-900 dark:text-white">LIV</span>
                  <span className="ml-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">LioView</span>
                  <span className="ml-2 rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-400">
                    Beta
                  </span>
                </div>
              </Link>
              <p className="mt-4 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                키움증권 공식 API 기반의 실시간 주식 분석 플랫폼. 더 나은 투자 결정을 위한 인사이트를 제공합니다.
              </p>
            </div>

            {/* 서비스 */}
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">서비스</h3>
              <ul className="mt-4 space-y-3">
                {[
                  { label: "종목 조회", href: "/stocks" },
                  { label: "종목 비교", href: "/compare" },
                  { label: "AI 분석", href: "/stocks" },
                  { label: "테마 인사이트", href: "/stocks" },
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
                  { label: "FAQ", href: "#" },
                  { label: "문의하기", href: "#" },
                ].map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* 법적 고지 */}
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">법적 고지</h3>
              <ul className="mt-4 space-y-3">
                {[
                  { label: "이용약관", href: "#" },
                  { label: "개인정보처리방침", href: "#" },
                  { label: "투자 유의사항", href: "#" },
                ].map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 하단 바 */}
      <div className="border-t border-zinc-100 dark:border-zinc-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row">
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            © 2024 LIV (LioView). 본 서비스는 투자 권유가 아닌 정보 제공 목적입니다.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-zinc-400 dark:text-zinc-500">v1.0.0-beta</span>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                시스템 정상
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
