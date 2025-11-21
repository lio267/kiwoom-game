"use client";

import { signOut, useSession } from "next-auth/react";

export default function DashboardPage() {
  const { data, status } = useSession();

  if (status === "loading") {
    return (
      <div className="mx-auto flex w-full max-w-4xl items-center justify-center px-4 py-20">
        <p className="text-sm text-zinc-500">세션을 확인하는 중입니다...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-12">
      <div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm uppercase tracking-wide text-zinc-500">Dashboard</p>
        <h1 className="mt-2 text-3xl font-semibold text-zinc-900 dark:text-zinc-50">
          환영합니다, {data?.user?.name ?? "사용자"}님
        </h1>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300">
          이메일: {data?.user?.email ?? "확인되지 않음"}
        </p>
        <p className="text-sm text-zinc-600 dark:text-zinc-300">
          사용자 ID: {data?.user?.id ?? "N/A"}
        </p>
        <div className="mt-6">
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="inline-flex items-center rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-900 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700"
          >
            로그아웃
          </button>
        </div>
      </div>
      <div className="rounded-3xl border border-dashed border-zinc-200/70 bg-white/70 p-6 text-sm text-zinc-600 dark:border-zinc-800/70 dark:bg-zinc-900/70 dark:text-zinc-300">
        이 페이지는 middleware에 의해 보호됩니다. 인증이 필요한 다른 경로가 생기면{" "}
        <code className="rounded bg-zinc-100 px-1 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
          src/middleware.ts
        </code>{" "}
        의 matcher 배열에 경로를 추가하세요.
      </div>
    </div>
  );
}
