"use client";

import { signOut, useSession } from "next-auth/react";

export default function DashboardPage() {
  const { data, status } = useSession();

  if (status === "loading") {
    return (
      <div className="relative min-h-screen">
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]" />
        <div className="mx-auto flex w-full max-w-4xl items-center justify-center px-4 py-20">
          <p className="text-sm text-zinc-500">세션을 확인하는 중입니다...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      {/* 배경 패턴 */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-white via-transparent to-white dark:from-zinc-950 dark:to-zinc-950" />

      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-12">
        {/* 헤더 카드 */}
        <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-gradient-to-br from-white via-indigo-50/30 to-white p-8 shadow-sm dark:border-zinc-800 dark:from-zinc-900 dark:via-indigo-900/10 dark:to-zinc-900/50">
          {/* 배경 장식 */}
          <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-gradient-to-br from-indigo-500/10 to-violet-500/10 blur-3xl" />

          <div className="relative">
            <span className="inline-flex items-center rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
              Dashboard
            </span>
            <h1 className="mt-4 text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              환영합니다,{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                {data?.user?.name ?? "사용자"}
              </span>
              님
            </h1>
            <div className="mt-4 space-y-1">
              <p className="text-sm text-zinc-600 dark:text-zinc-300">
                이메일: {data?.user?.email ?? "확인되지 않음"}
              </p>
              <p className="text-sm text-zinc-600 dark:text-zinc-300">
                사용자 ID: {data?.user?.id ?? "N/A"}
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-900 shadow-sm transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                로그아웃
              </button>
            </div>
          </div>
        </div>

        {/* 안내 카드 */}
        <div className="rounded-2xl border border-indigo-200/50 bg-gradient-to-br from-indigo-50 to-violet-50/50 p-5 dark:border-indigo-800/30 dark:from-indigo-900/20 dark:to-violet-900/10">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-zinc-600 dark:text-zinc-300">
                이 페이지는 proxy에 의해 보호됩니다. 인증이 필요한 다른 경로가 생기면{" "}
                <code className="rounded bg-indigo-100 px-1.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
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
