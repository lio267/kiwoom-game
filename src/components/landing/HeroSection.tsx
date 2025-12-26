"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Hero 섹션 - 완전한 버전
 * 포함 요소:
 * - 로고 + Beta 배지
 * - SEO H1/H2
 * - Primary/Secondary CTA
 * - 사회적 증거 (통계)
 * - 미리보기 이미지
 */
export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      {/* 배경 */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-secondary to-background" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(99,102,241,0.08),transparent)]" />

      {/* 네비게이션 */}
      <nav className="border-b border-border bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          {/* 로고 */}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 shadow-lg shadow-indigo-500/20">
              <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-foreground">LIV</span>
              <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-400">
                Beta
              </span>
            </div>
          </Link>

          {/* 네비게이션 링크 */}
          <div className="hidden items-center gap-1 md:flex">
            <NavLink href="/stocks">MY 종목</NavLink>
            <NavLink href="/compare">종목 비교</NavLink>
            <NavLink href="/ai-insights">AI 인사이트</NavLink>
            <NavLink href="/stock-guide">투자 가이드</NavLink>
            <NavLink href="/practice">투자 게임</NavLink>
          </div>

          {/* 우측 영역 */}
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
              <svg className="h-3.5 w-3.5 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Powered by Kiwoom API
            </div>
            <Button asChild size="sm">
              <Link href="/stocks">시작하기</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero 콘텐츠 */}
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* 좌측: 텍스트 */}
          <div className="text-center lg:text-left">
            {/* H1 - SEO 최적화 */}
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              나만의 시각으로 시장을 보다
              <span className="mt-2 block text-base font-medium text-muted-foreground sm:text-2xl">
                AI 기반 주식 인사이트 & 종목 비교 플랫폼{" "}
                <span className="bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-transparent">
                  LIV
                </span>
                <span className="text-muted-foreground"> (LioView)</span>
              </span>
            </h1>

            {/* H2 - 감성 문구 */}
            <p className="mt-6 text-base text-muted-foreground sm:text-lg">
              복잡한 숫자 대신,
              <br />
              <span className="font-medium text-foreground">
                지금 당신이 봐야 할 흐름만 정리해드립니다.
              </span>
            </p>

            {/* CTA 버튼 */}
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
              <Button asChild size="lg" className="w-full px-6 shadow-lg shadow-indigo-500/20 sm:w-auto sm:px-8">
                <Link href="/stocks">
                  <span className="truncate">지금 바로 내 종목 보기</span>
                  <svg className="ml-2 h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
              </Button>
              <Button asChild variant="ghost" size="lg" className="w-full text-muted-foreground hover:text-foreground sm:w-auto">
                <Link href="/compare">회원가입 없이 둘러보기</Link>
              </Button>
            </div>

            {/* CTA 아래 안내 문구 */}
            <p className="mt-4 text-sm text-muted-foreground">
              가입 없이 무료로 사용 가능합니다
            </p>

            {/* 사회적 증거 - 통계 */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4 border-t border-border pt-8 sm:gap-6 lg:justify-start">
              <StatItem icon="📊" value="50만+" label="일간 데이터 조회" />
              <StatItem icon="⭐" value="3,000+" label="MY 종목 등록" />
              <StatItem icon="🔄" value="2,400+" label="실시간 종목" />
            </div>
          </div>

          {/* 우측: 미리보기 */}
          <div className="relative hidden lg:block">
            <PreviewPanel />
          </div>
        </div>
      </div>
    </section>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
    >
      {children}
    </Link>
  );
}

function StatItem({ icon, value, label }: { icon: string; value: string; label: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="shrink-0 text-lg">{icon}</span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">{value}</p>
        <p className="truncate text-xs text-foreground/70">{label}</p>
      </div>
    </div>
  );
}

/**
 * 미리보기 패널 - 실제 UI 느낌
 */
function PreviewPanel() {
  const [priceIndex, setPriceIndex] = useState(0);
  const prices = [55400, 55500, 55350, 55600, 55450, 55700];

  useEffect(() => {
    const interval = setInterval(() => {
      setPriceIndex((prev) => (prev + 1) % prices.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [prices.length]);

  const currentPrice = prices[priceIndex];
  const change = currentPrice - 54700;
  const changePercent = ((change / 54700) * 100).toFixed(2);

  return (
    <div className="relative">
      {/* 배경 효과 */}
      <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-indigo-500/10 via-transparent to-blue-500/10 blur-2xl" />

      {/* 메인 카드 */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-2xl backdrop-blur-sm">
        {/* 헤더 */}
        <div className="flex items-center justify-between border-b border-border bg-secondary px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 text-xs font-bold text-white">
              삼성
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">삼성전자</p>
              <p className="text-xs text-muted-foreground">005930</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold tabular-nums text-foreground">
              {currentPrice.toLocaleString()}
            </p>
            <p className={`text-xs font-semibold tabular-nums ${change >= 0 ? "text-rose-500" : "text-blue-500"}`}>
              {change >= 0 ? "+" : ""}{change.toLocaleString()} ({changePercent}%)
            </p>
          </div>
        </div>

        {/* AI 인사이트 카드 */}
        <div className="p-4">
          <div className="rounded-xl p-4 bg-gradient-to-br from-indigo-50 to-blue-50 dark:bg-none dark:bg-indigo-950/80">
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-500">
                <svg className="h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                </svg>
              </div>
              <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">AI 인사이트</span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ai-insight-text)' }}>
              &ldquo;최근 5일간 외국인과 기관이 함께 사고 있어요.
              개인은 차익실현 흐름이에요.&rdquo;
            </p>
            <div className="mt-3 flex gap-1.5">
              <span className="rounded-full px-2 py-0.5 text-[10px] font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-500/30 dark:text-emerald-300">
                외국인 순매수
              </span>
              <span className="rounded-full px-2 py-0.5 text-[10px] font-medium bg-blue-100 text-blue-700 dark:bg-blue-500/30 dark:text-blue-300">
                기관 순매수
              </span>
            </div>
          </div>

          {/* 슬로건 */}
          <p className="mt-4 text-center text-xs text-muted-foreground">
            숫자가 아니라, <span className="font-medium text-foreground">이해되는 문장</span>으로 보는 주식
          </p>
        </div>
      </div>

      {/* 플로팅 카드: 비교 */}
      <div className="absolute -bottom-4 -left-8 w-48 rounded-xl border border-border bg-card p-3 shadow-xl">
        <p className="text-xs font-semibold text-foreground">종목 비교</p>
        <div className="mt-2 space-y-1.5">
          {[
            { name: "삼성전자", per: "12.5", color: "text-rose-500" },
            { name: "SK하이닉스", per: "8.3", color: "text-emerald-500" },
          ].map((stock) => (
            <div key={stock.name} className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{stock.name}</span>
              <span className={`font-medium ${stock.color}`}>PER {stock.per}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
