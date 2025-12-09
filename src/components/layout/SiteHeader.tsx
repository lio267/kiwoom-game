"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navItems = [
  { href: "/", label: "홈" },
  { href: "/stocks", label: "종목 조회" },
  { href: "/compare", label: "종목 비교" },
  { href: "/ai-insights", label: "AI 코멘터리" },
  { href: "/stock-guide", label: "주식가이드" },
  { href: "/settings", label: "설정" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isActive = (href: string) =>
    href === "/"
      ? pathname === href
      : pathname?.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-white/80 backdrop-blur-xl dark:border-zinc-900/40 dark:bg-zinc-950/80">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-zinc-900 transition hover:text-zinc-700 dark:text-white dark:hover:text-zinc-200"
        >
          Next Info
        </Link>
        <nav className="hidden items-center gap-1 rounded-full border border-zinc-200 bg-white/70 p-1 text-sm font-medium shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-full px-4 py-2 transition-colors",
                isActive(item.href)
                  ? "bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-900"
                  : "text-zinc-500 hover:bg-white hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-full border border-zinc-200 p-2 text-zinc-600 outline-none transition hover:bg-white hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white lg:hidden"
          aria-expanded={mobileOpen}
          aria-label="메뉴 열기"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <span className="sr-only">메뉴</span>
          <div className="flex flex-col gap-1">
            <span className="block h-0.5 w-5 rounded-full bg-current" />
            <span className="block h-0.5 w-4 rounded-full bg-current" />
            <span className="block h-0.5 w-5 rounded-full bg-current" />
          </div>
        </button>
      </div>
      <div
        className={cn(
          "border-t border-zinc-200/70 bg-white/95 px-4 py-3 shadow-md dark:border-zinc-900/50 dark:bg-zinc-950/95 lg:hidden",
          mobileOpen ? "block" : "hidden"
        )}
      >
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "rounded-2xl px-4 py-3 text-sm font-medium transition",
                isActive(item.href)
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                  : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900/70"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
