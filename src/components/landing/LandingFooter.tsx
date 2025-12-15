"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LegalModal } from "@/components/legal";

/**
 * Final CTA + Footer
 * - 감성 강화형 문구
 * - 법적 정보 포함
 * - 모바일 최적화
 */
export function LandingFooter() {
  const [modalType, setModalType] = useState<"terms" | "privacy" | null>(null);

  return (
    <footer className="overflow-hidden border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      {/* Final CTA 섹션 */}
      <div className="mx-auto max-w-4xl px-4 py-12 text-center sm:py-20">
        {/* 감성 문구 */}
        <p className="text-base text-zinc-500 dark:text-zinc-400 sm:text-lg">
          판단은 당신의 몫입니다.
        </p>
        <h2 className="mt-2 text-xl font-bold text-zinc-900 dark:text-white sm:text-3xl">
          LIV <span className="text-zinc-400 dark:text-zinc-500">(LioView)</span>는 생각을 정리해줄 뿐입니다.
        </h2>

        <div className="mt-6 sm:mt-8">
          <Button asChild size="lg" className="w-full px-6 shadow-lg shadow-indigo-500/20 sm:w-auto sm:px-10">
            <Link href="/stocks">
              <span className="truncate">내 종목으로 시작하기</span>
              <svg className="ml-2 h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </Button>
        </div>

        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-500 sm:mt-4 sm:text-sm">
          가입 없이 무료로 시작할 수 있어요
        </p>
      </div>

      {/* 메인 푸터 */}
      <div className="border-t border-zinc-100 dark:border-zinc-800">
        <div className="mx-auto max-w-6xl px-4 py-6 lg:py-12">
          {/* 모바일/태블릿: 초컴팩트 레이아웃 (1024px 미만) */}
          <div className="lg:hidden">
            {/* 브랜드 + Powered by */}
            <div className="flex items-center justify-between">
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-700">
                  <svg className="h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-bold text-zinc-900 dark:text-white">LIV</span>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500">(LioView)</span>
                </div>
              </Link>
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                Powered by Kiwoom
              </span>
            </div>

            {/* 링크 - 가로 플렉스 */}
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
              {[
                { label: "MY 종목", href: "/stocks" },
                { label: "종목 비교", href: "/compare" },
                { label: "AI 인사이트", href: "/ai-insights" },
                { label: "투자 가이드", href: "/stock-guide" },
                { label: "FAQ", href: "#faq" },
              ].map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-xs text-zinc-500 dark:text-zinc-400"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* 법적 고지 - 인라인 */}
            <div className="mt-3 flex items-center gap-2 text-[10px] text-zinc-400 dark:text-zinc-500">
              <button
                onClick={() => setModalType("terms")}
                className="hover:text-zinc-600 dark:hover:text-zinc-300"
              >
                이용약관
              </button>
              <span>·</span>
              <button
                onClick={() => setModalType("privacy")}
                className="hover:text-zinc-600 dark:hover:text-zinc-300"
              >
                개인정보처리방침
              </button>
            </div>
          </div>

          {/* 데스크톱: 4열 그리드 (1024px 이상) */}
          <div className="hidden lg:grid lg:grid-cols-4 lg:gap-8">
            {/* 브랜드 */}
            <div>
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700">
                  <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-bold text-zinc-900 dark:text-white">LIV</span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">(LioView)</span>
                </div>
              </Link>
              <p className="mt-4 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                LIV (LioView)는 키움증권 Open API 기반의 AI 주식 정보 서비스입니다.
                실시간 시세와 수급 데이터를 쉬운 문장으로 정리해드립니다.
              </p>
            </div>

            {/* 서비스 */}
            <div>
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">서비스</h3>
              <ul className="mt-4 space-y-3">
                {[
                  { label: "LIV (LioView) MY 종목", href: "/stocks" },
                  { label: "LIV (LioView) 종목 비교", href: "/compare" },
                  { label: "LIV (LioView) AI 인사이트", href: "/ai-insights" },
                  { label: "테마별 종목 보기", href: "/stocks" },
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
                  <li>
                    <button
                      onClick={() => setModalType("terms")}
                      className="text-xs text-zinc-400 transition-colors hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300"
                    >
                      이용약관
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => setModalType("privacy")}
                      className="text-xs text-zinc-400 transition-colors hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-300"
                    >
                      개인정보처리방침
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 하단 바 - 면책 문구 */}
      <div className="border-t border-zinc-100 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="mx-auto max-w-6xl px-4 py-3 lg:py-6">
          <div className="flex flex-col items-center justify-between gap-1.5 lg:flex-row lg:gap-4">
            <p className="text-center text-[10px] leading-relaxed text-zinc-500 dark:text-zinc-500 lg:text-left lg:text-xs">
              본 서비스는 투자 권유가 아닌 정보 제공 목적입니다. 투자 판단과 책임은 사용자 본인에게 있습니다.
            </p>
            <p className="text-[10px] text-zinc-400 dark:text-zinc-600 lg:text-xs">
              © 2025 LIV (LioView). All rights reserved.
            </p>
          </div>
        </div>
      </div>

      {/* Legal Modals */}
      <LegalModal
        isOpen={modalType !== null}
        onClose={() => setModalType(null)}
        type={modalType ?? "terms"}
      />
    </footer>
  );
}
