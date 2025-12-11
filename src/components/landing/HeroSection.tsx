"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Hero 섹션
 * - 상단 네비게이션 바
 * - 핵심 가치 제안 + 메인/보조 CTA
 * - 우측에 UI 미리보기 모형 카드
 */
export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      {/* 배경 그라데이션 */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-50 via-white to-indigo-50/50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-900" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.15),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.1),transparent)]" />

      {/* 상단 네비게이션 */}
      <nav className="border-b border-zinc-200/60 bg-white/70 backdrop-blur-md dark:border-zinc-800/60 dark:bg-zinc-900/70">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 shadow-lg shadow-indigo-500/20">
              <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <span className="text-xl font-bold text-zinc-900 dark:text-white">LIV</span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            <NavLink href="/stocks">종목 조회</NavLink>
            <NavLink href="/compare">종목 비교</NavLink>
            <NavLink href="/stock-guide">투자 가이드</NavLink>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 sm:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              실시간 연동
            </div>
            <Button asChild size="sm" className="shadow-lg shadow-indigo-500/20">
              <Link href="/stocks">시작하기</Link>
            </Button>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* 좌측: 텍스트 + CTA */}
          <div className="text-center lg:text-left">
            {/* 신뢰 배지 */}
            <div className="mb-6 inline-flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white px-3 py-1.5 text-xs font-medium text-indigo-700 shadow-sm dark:border-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300">
                <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                키움증권 공식 API
              </div>
              <div className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 shadow-sm dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Beta
              </div>
            </div>

            {/* 메인 타이틀 */}
            <h1 className="text-3xl font-bold leading-[1.15] tracking-tight text-zinc-900 dark:text-white sm:text-4xl lg:text-[2.75rem]">
              나만의 시각으로
              <br />
              시장을 보다,
              <br />
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-indigo-400">
                LioView.
              </span>
            </h1>

            {/* 서브 카피 */}
            <p className="mt-6 text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
              실시간 시세, AI 기반 차트 분석, 테마별 종목 추천까지.
              <br className="hidden sm:block" />
              <span className="font-medium text-zinc-700 dark:text-zinc-300">투자 결정에 필요한 정보만 빠르게 확인하세요.</span>
            </p>

            {/* CTA 버튼 */}
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
              <Button asChild size="lg" className="w-full shadow-lg shadow-indigo-500/25 sm:w-auto">
                <Link href="/stocks">
                  무료로 시작하기
                  <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                <Link href="/compare">
                  <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  종목 비교하기
                </Link>
              </Button>
            </div>

            {/* 소셜 프루프 */}
            <div className="mt-10 flex flex-col items-center gap-4 border-t border-zinc-200 pt-8 dark:border-zinc-800 sm:flex-row lg:justify-start">
              <div className="flex -space-x-2">
                {["bg-indigo-500", "bg-emerald-500", "bg-amber-500", "bg-rose-500"].map((bg, i) => (
                  <div key={i} className={`h-8 w-8 rounded-full ${bg} ring-2 ring-white dark:ring-zinc-900 flex items-center justify-center text-[10px] font-bold text-white`}>
                    {["K", "S", "H", "L"][i]}
                  </div>
                ))}
              </div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400">
                <span className="font-semibold text-zinc-900 dark:text-white">1,200+</span> 투자자가 사용 중
              </div>
            </div>
          </div>

          {/* 우측: UI 미리보기 모형 */}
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
      className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
    >
      {children}
    </Link>
  );
}

/**
 * UI 미리보기 패널
 * - 실제 데이터 로딩 없이 정적 모형으로 서비스 느낌 전달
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
      {/* 배경 블러 효과 */}
      <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-indigo-500/20 via-violet-500/10 to-sky-500/20 blur-3xl" />

      {/* 메인 카드 */}
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-white/90 shadow-2xl shadow-zinc-900/10 backdrop-blur-sm dark:border-zinc-700/80 dark:bg-zinc-800/90">
        {/* 상단 탭 바 */}
        <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50/80 px-4 py-2 dark:border-zinc-700 dark:bg-zinc-800/80">
          <div className="flex gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="flex items-center gap-2 text-[10px] text-zinc-400">
            <span className="rounded bg-zinc-200 px-1.5 py-0.5 font-medium dark:bg-zinc-700">실시간</span>
          </div>
        </div>

        <div className="p-5">
          {/* 헤더 */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30">
                <span className="text-sm font-bold">삼성</span>
              </div>
              <div>
                <p className="font-semibold text-zinc-900 dark:text-white">삼성전자</p>
                <p className="text-xs text-zinc-500">005930 · KOSPI</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold tabular-nums text-zinc-900 transition-all dark:text-white">
                {currentPrice.toLocaleString()}
              </p>
              <p className={`text-sm font-semibold tabular-nums ${change >= 0 ? "text-rose-500" : "text-blue-500"}`}>
                {change >= 0 ? "+" : ""}{change.toLocaleString()} ({changePercent}%)
              </p>
            </div>
          </div>

          {/* 미니 차트 모형 */}
          <div className="relative mt-5">
            <div className="flex h-28 items-end gap-0.5">
              {[35, 42, 38, 55, 48, 62, 58, 70, 65, 78, 72, 82, 75, 88, 80].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t bg-gradient-to-t from-indigo-500 to-indigo-400 opacity-90 transition-all dark:from-indigo-600 dark:to-indigo-400"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            {/* 차트 오버레이 라인 */}
            <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
              <path
                d="M0,70 Q20,60 40,65 T80,50 T120,45 T160,35 T200,40 T240,30 T280,25 T320,20"
                fill="none"
                stroke="rgba(99,102,241,0.5)"
                strokeWidth="2"
                className="drop-shadow-sm"
              />
            </svg>
          </div>

          {/* 지표 요약 */}
          <div className="mt-4 grid grid-cols-4 gap-2">
            {[
              { label: "시가", value: "55,200", color: "text-zinc-700 dark:text-zinc-300" },
              { label: "고가", value: "55,900", color: "text-rose-500" },
              { label: "저가", value: "54,800", color: "text-blue-500" },
              { label: "거래량", value: "12.3M", color: "text-zinc-700 dark:text-zinc-300" },
            ].map((item) => (
              <div key={item.label} className="rounded-lg bg-zinc-50 p-2 text-center dark:bg-zinc-700/50">
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400">{item.label}</p>
                <p className={`text-xs font-semibold ${item.color}`}>{item.value}</p>
              </div>
            ))}
          </div>

          {/* 하단 기능 탭 */}
          <div className="mt-4 flex gap-1.5">
            {[
              { icon: "📊", label: "차트", active: true },
              { icon: "🤖", label: "AI분석", active: false },
              { icon: "📰", label: "뉴스", active: false },
            ].map((tab) => (
              <button
                key={tab.label}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-colors ${
                  tab.active
                    ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300"
                    : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200 dark:bg-zinc-700/50 dark:text-zinc-400"
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 플로팅 카드: 비교 분석 */}
      <div className="absolute -bottom-6 -left-10 w-52 rounded-xl border border-zinc-200/80 bg-white p-4 shadow-xl dark:border-zinc-700 dark:bg-zinc-800">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">종목 비교</p>
          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400">
            LIVE
          </span>
        </div>
        <div className="mt-3 space-y-2">
          {[
            { name: "삼성전자", change: "+1.28%", color: "text-rose-500", bg: "bg-blue-500" },
            { name: "SK하이닉스", change: "+2.45%", color: "text-rose-500", bg: "bg-emerald-500" },
            { name: "카카오", change: "-0.82%", color: "text-blue-500", bg: "bg-amber-500" },
          ].map((stock) => (
            <div key={stock.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`h-5 w-5 rounded ${stock.bg} flex items-center justify-center text-[8px] font-bold text-white`}>
                  {stock.name[0]}
                </span>
                <span className="text-xs text-zinc-600 dark:text-zinc-400">{stock.name}</span>
              </div>
              <span className={`text-xs font-semibold ${stock.color}`}>{stock.change}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 플로팅 카드: AI 분석 */}
      <div className="absolute -right-8 -top-6 w-48 rounded-xl border border-zinc-200/80 bg-white p-4 shadow-xl dark:border-zinc-700 dark:bg-zinc-800">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/30">
            <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">AI 인사이트</p>
            <p className="text-[10px] text-zinc-500">방금 업데이트</p>
          </div>
        </div>
        <p className="mt-2.5 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
          단기 상승 모멘텀 유지 중. 외국인 순매수 지속으로 추가 상승 여력 존재.
        </p>
        <div className="mt-2 flex gap-1">
          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[9px] font-medium text-rose-600 dark:bg-rose-900/50 dark:text-rose-400">
            매수 우위
          </span>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-medium text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400">
            외국인↑
          </span>
        </div>
      </div>
    </div>
  );
}
