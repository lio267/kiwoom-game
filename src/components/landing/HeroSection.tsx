"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

/**
 * Hero 섹션
 * - 핵심 가치 제안 + 메인/보조 CTA
 * - 우측에 UI 미리보기 모형 카드
 */
export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      {/* 배경 그라데이션 */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-50 via-white to-sky-50 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.12),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.08),transparent)]" />

      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* 좌측: 텍스트 + CTA */}
          <div className="text-center lg:text-left">
            {/* 배지 */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
              테스트 버전 운영 중
            </div>

            {/* 메인 타이틀 */}
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-zinc-900 dark:text-white sm:text-4xl lg:text-5xl">
              종목 분석부터 비교 인사이트까지,
              <br />
              <span className="bg-gradient-to-r from-indigo-600 to-sky-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-sky-400">
                꼭 필요한 화면만 가볍게.
              </span>
            </h1>

            {/* 서브 카피 */}
            <p className="mt-6 text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-lg">
              REST 기반 Next.js 템플릿으로 설계된 주식 뷰어입니다.
              <br className="hidden sm:block" />
              종목 조회, 비교 분석, AI 코멘터리, 테마 인사이트를 한 곳에서.
            </p>

            {/* CTA 버튼 */}
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/stocks">
                  <svg
                    className="mr-2 h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  종목 조회 시작하기
                </Link>
              </Button>
              <div className="flex gap-3">
                <Button asChild variant="outline" size="lg">
                  <Link href="/compare">종목 비교</Link>
                </Button>
                <Button asChild variant="ghost" size="lg">
                  <Link href="/stock-guide">주식가이드</Link>
                </Button>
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

/**
 * UI 미리보기 패널
 * - 실제 데이터 로딩 없이 정적 모형으로 서비스 느낌 전달
 */
function PreviewPanel() {
  return (
    <div className="relative">
      {/* 배경 블러 효과 */}
      <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-indigo-500/20 to-sky-500/20 blur-2xl" />

      {/* 메인 카드 */}
      <div className="relative rounded-2xl border border-zinc-200 bg-white/80 p-6 shadow-2xl backdrop-blur-sm dark:border-zinc-700 dark:bg-zinc-800/80">
        {/* 헤더 */}
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4 dark:border-zinc-700">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-900 dark:text-white">삼성전자</p>
              <p className="text-xs text-zinc-500">005930</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-zinc-900 dark:text-white">55,400</p>
            <p className="text-xs font-medium text-red-500">+1.28%</p>
          </div>
        </div>

        {/* 미니 차트 모형 */}
        <div className="mt-4 flex h-24 items-end gap-1">
          {[40, 55, 45, 60, 50, 70, 65, 75, 68, 80, 72, 85].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t bg-gradient-to-t from-indigo-500 to-indigo-400 dark:from-indigo-600 dark:to-indigo-500"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>

        {/* 하단 기능 미리보기 */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <FeatureChip icon="📊" label="테마 인사이트" />
          <FeatureChip icon="🤖" label="AI 코멘터리" />
          <FeatureChip icon="📰" label="뉴스·공시" />
        </div>
      </div>

      {/* 플로팅 카드: 비교 분석 */}
      <div className="absolute -bottom-4 -left-8 w-48 rounded-xl border border-zinc-200 bg-white p-3 shadow-lg dark:border-zinc-700 dark:bg-zinc-800">
        <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">종목 비교</p>
        <div className="mt-2 flex items-center gap-2">
          <div className="flex -space-x-1">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-600">S</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100 text-[10px] font-bold text-green-600">H</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-[10px] font-bold text-amber-600">K</span>
          </div>
          <span className="text-xs text-zinc-500">3종목 비교중</span>
        </div>
      </div>

      {/* 플로팅 카드: AI 분석 */}
      <div className="absolute -right-6 -top-4 w-44 rounded-xl border border-zinc-200 bg-white p-3 shadow-lg dark:border-zinc-700 dark:bg-zinc-800">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-100 text-sm">🤖</span>
          <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">AI 코멘터리</p>
        </div>
        <p className="mt-1.5 text-[10px] leading-tight text-zinc-500 dark:text-zinc-400">
          기술적 지표와 수급 흐름을 종합 분석...
        </p>
      </div>
    </div>
  );
}

function FeatureChip({ icon, label }: { icon: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-lg bg-zinc-100 px-2 py-1.5 dark:bg-zinc-700">
      <span className="text-xs">{icon}</span>
      <span className="text-[10px] font-medium text-zinc-600 dark:text-zinc-300">{label}</span>
    </div>
  );
}
