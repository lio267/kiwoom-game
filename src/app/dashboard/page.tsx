"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { useInsightStore } from "@/store/insightStore";
import { useCompareStore } from "@/store/useCompareStore";
import { LoadingState } from "@/components/ui/states";

/** 퀵 네비게이션 카드 데이터 */
const QUICK_LINKS = [
  {
    title: "종목 검색",
    description: "관심 종목을 검색하고 상세 정보를 확인하세요",
    href: "/stocks",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
      </svg>
    ),
    color: "from-blue-500 to-cyan-500",
    bgColor: "bg-blue-500/10 dark:bg-blue-500/20",
    shortcut: "⌘K",
  },
  {
    title: "종목 비교",
    description: "여러 종목을 동시에 비교 분석하세요",
    href: "/compare",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
      </svg>
    ),
    color: "from-violet-500 to-purple-500",
    bgColor: "bg-violet-500/10 dark:bg-violet-500/20",
  },
  {
    title: "AI 인사이트",
    description: "AI가 분석한 시장 인사이트를 확인하세요",
    href: "/ai-insights",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" />
      </svg>
    ),
    color: "from-amber-500 to-orange-500",
    bgColor: "bg-amber-500/10 dark:bg-amber-500/20",
  },
  {
    title: "인사이트 피드",
    description: "다양한 투자 인사이트를 탐색하세요",
    href: "/insights",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6v-3z" />
      </svg>
    ),
    color: "from-emerald-500 to-teal-500",
    bgColor: "bg-emerald-500/10 dark:bg-emerald-500/20",
  },
];

/** 키보드 단축키 정보 */
const KEYBOARD_SHORTCUTS = [
  { keys: ["⌘", "K"], description: "종목 검색" },
  { keys: ["Esc"], description: "모달 닫기" },
  { keys: ["↑", "↓"], description: "목록 이동" },
  { keys: ["Enter"], description: "선택 확인" },
];

export default function DashboardPage() {
  const { data, status } = useSession();
  const savedInsightCount = useInsightStore((state) => state.savedIds.length);
  const compareSelections = useCompareStore((state) => state.selections);

  if (status === "loading") {
    return (
      <div className="relative min-h-screen">
        <div className="page-pattern" />
        <LoadingState message="세션을 확인하는 중입니다..." className="min-h-[60vh]" />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      {/* 배경 패턴 */}
      <div className="page-pattern" />
      <div className="page-gradient-overlay" />

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-12">
        {/* 헤더 카드 */}
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-8 shadow-sm">
          {/* 배경 장식 */}
          <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-gradient-to-br from-primary/10 to-primary/5 blur-3xl" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                Dashboard
              </span>
              <h1 className="mt-4 text-3xl font-bold text-foreground">
                환영합니다,{" "}
                <span className="bg-gradient-to-r from-[#3182F6] to-[#60A5FA] bg-clip-text text-transparent">
                  {data?.user?.name ?? "사용자"}
                </span>
                님
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {data?.user?.email ?? "이메일 정보 없음"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground shadow-sm transition hover:bg-secondary"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              로그아웃
            </button>
          </div>
        </div>

        {/* 활동 요약 카드 */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 dark:bg-blue-500/20 dark:text-blue-400">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
                </svg>
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{savedInsightCount}</p>
                <p className="text-sm text-muted-foreground">저장한 인사이트</p>
              </div>
            </div>
            {savedInsightCount > 0 && (
              <Link
                href="/insights"
                className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80"
              >
                보러 가기
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Link>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500 dark:bg-violet-500/20 dark:text-violet-400">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625z" />
                </svg>
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{compareSelections.length}</p>
                <p className="text-sm text-muted-foreground">비교 중인 종목</p>
              </div>
            </div>
            {compareSelections.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {compareSelections.slice(0, 3).map((stock) => (
                  <span
                    key={stock.code}
                    className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
                  >
                    {stock.name}
                  </span>
                ))}
                {compareSelections.length > 3 && (
                  <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    +{compareSelections.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 dark:bg-emerald-500/20 dark:text-emerald-400">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
              </div>
              <div>
                <p className="text-base font-semibold text-foreground">인증됨</p>
                <p className="text-sm text-muted-foreground">세션 활성 상태</p>
              </div>
            </div>
          </div>
        </div>

        {/* 퀵 네비게이션 */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-foreground">
            빠른 이동
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {QUICK_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md hover:border-primary/30"
              >
                <div className="flex items-start gap-4">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${link.bgColor} text-foreground`}>
                    {link.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground">
                        {link.title}
                      </h3>
                      {link.shortcut && (
                        <kbd className="rounded bg-secondary px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
                          {link.shortcut}
                        </kbd>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {link.description}
                    </p>
                  </div>
                  <svg
                    className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </div>
                {/* Hover gradient overlay */}
                <div className={`absolute inset-0 -z-10 bg-gradient-to-r ${link.color} opacity-0 transition-opacity group-hover:opacity-5`} />
              </Link>
            ))}
          </div>
        </div>

        {/* 키보드 단축키 */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <svg className="h-5 w-5 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z" />
            </svg>
            <h2 className="text-base font-semibold text-foreground">
              키보드 단축키
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {KEYBOARD_SHORTCUTS.map((shortcut, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-xl bg-secondary px-4 py-3"
              >
                <span className="text-sm text-muted-foreground">
                  {shortcut.description}
                </span>
                <div className="flex items-center gap-1">
                  {shortcut.keys.map((key, keyIndex) => (
                    <kbd
                      key={keyIndex}
                      className="inline-flex h-6 min-w-[24px] items-center justify-center rounded bg-card px-1.5 text-xs font-medium text-foreground shadow-sm ring-1 ring-border"
                    >
                      {key}
                    </kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 개발자 안내 */}
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-foreground">개발자 참고</p>
              <p className="mt-1 text-sm text-muted-foreground">
                이 페이지는 proxy에 의해 보호됩니다. 인증이 필요한 다른 경로가 생기면{" "}
                <code className="rounded bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">
                  src/proxy.ts
                </code>{" "}
                의 matcher 배열에 경로를 추가하세요.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
