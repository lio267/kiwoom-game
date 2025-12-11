"use client";

import { useEffect, useState } from "react";

/**
 * 신뢰 지표 + 통계 섹션
 * - 실시간 느낌의 통계 카운터
 * - 신뢰 배지
 * - 안내 사항
 */

const stats = [
  { label: "등록 종목", value: 2847, suffix: "개", icon: "📈" },
  { label: "일간 분석", value: 15420, suffix: "건", icon: "🔍" },
  { label: "활성 사용자", value: 1247, suffix: "명", icon: "👥" },
  { label: "AI 인사이트", value: 8934, suffix: "건", icon: "🤖" },
];

const trustBadges = [
  { icon: "🔒", label: "SSL 보안 연결", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
  { icon: "✓", label: "키움증권 공식 API", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  { icon: "⚡", label: "실시간 데이터", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
];

function AnimatedCounter({ value, duration = 2000 }: { value: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const increment = value / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [value, duration]);

  return <span>{count.toLocaleString()}</span>;
}

export function TrustNotice() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
      {/* 통계 섹션 */}
      <div className="mb-12 text-center">
        <span className="inline-flex items-center rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          실시간 현황
        </span>
        <h2 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-white sm:text-3xl">
          신뢰할 수 있는 투자 파트너
        </h2>
      </div>

      {/* 통계 카드 */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="group relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-6 transition-all hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="absolute -right-4 -top-4 text-6xl opacity-10 transition-transform group-hover:scale-110">
              {stat.icon}
            </div>
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{stat.label}</p>
            <p className="mt-2 text-3xl font-bold text-zinc-900 dark:text-white">
              <AnimatedCounter value={stat.value} />
              <span className="ml-1 text-lg text-zinc-400">{stat.suffix}</span>
            </p>
          </div>
        ))}
      </div>

      {/* 신뢰 배지 */}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {trustBadges.map((badge) => (
          <div
            key={badge.label}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${badge.color}`}
          >
            <span>{badge.icon}</span>
            {badge.label}
          </div>
        ))}
      </div>

      {/* 안내 배너 */}
      <div className="mt-12 overflow-hidden rounded-2xl border border-zinc-200/80 bg-gradient-to-r from-zinc-50 to-zinc-100 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-800/50">
        <div className="grid gap-0 divide-y divide-zinc-200 dark:divide-zinc-800 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            {
              icon: (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 15.3m14.8 0l.9.225a4.5 4.5 0 01.9.45m-15.6 0l-.9.225a4.5 4.5 0 00-.9.45m17.4 0a48.574 48.574 0 00-9.9-.075m-9.9.075A48.573 48.573 0 0112 16.5a48.573 48.573 0 019.9-.075m-9.9 0v-5.723" />
                </svg>
              ),
              title: "Beta 버전",
              desc: "지속적으로 기능이 개선됩니다",
            },
            {
              icon: (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
              title: "실시간 데이터",
              desc: "키움 API 기반 실시간 시세",
            },
            {
              icon: (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
              ),
              title: "투자 참고용",
              desc: "투자 판단은 본인 책임입니다",
            },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-200/50 text-zinc-600 dark:bg-zinc-700/50 dark:text-zinc-400">
                {item.icon}
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-white">{item.title}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
