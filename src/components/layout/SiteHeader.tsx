"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useCallback, useEffect, useRef, useState } from "react";

const navItems = [
  { href: "/", label: "홈", icon: "🏠" },
  { href: "/stocks", label: "종목 조회", icon: "📈" },
  { href: "/compare", label: "종목 비교", icon: "📊" },
  { href: "/ai-insights", label: "AI 코멘터리", icon: "🤖" },
  { href: "/insights", label: "인사이트", icon: "💡" },
  { href: "/stock-guide", label: "투자 가이드", icon: "📚" },
  { href: "/practice", label: "투자 게임", icon: "🎮" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLanding = pathname === "/";
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const lastLinkRef = useRef<HTMLAnchorElement>(null);

  const isActive = (href: string) =>
    href === "/" ? pathname === href : pathname?.startsWith(href);

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  // ESC 키로 모바일 메뉴 닫기
  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMobileMenu();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, closeMobileMenu]);

  // 포커스 트랩: 모바일 메뉴 열리면 첫 번째 링크로 포커스 이동
  useEffect(() => {
    if (mobileOpen && firstLinkRef.current) {
      firstLinkRef.current.focus();
    }
  }, [mobileOpen]);

  // 포커스 트랩 핸들러
  const handleFocusTrap = useCallback(
    (e: React.KeyboardEvent, isFirst: boolean, isLast: boolean) => {
      if (e.key !== "Tab") return;

      if (isLast && !e.shiftKey) {
        e.preventDefault();
        firstLinkRef.current?.focus();
      } else if (isFirst && e.shiftKey) {
        e.preventDefault();
        lastLinkRef.current?.focus();
      }
    },
    []
  );

  // 랜딩페이지에서는 헤더 숨김 (랜딩에 자체 네비게이션 있음)
  if (isLanding) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
        {/* 로고 */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3182F6] shadow-sm transition-transform group-hover:scale-105">
            <svg
              className="h-5 w-5 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
              />
            </svg>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xl font-bold text-foreground">
              LIV
            </span>
            <span className="hidden text-xs text-muted-foreground sm:inline">
              (LioView)
            </span>
          </div>
        </Link>

        {/* 데스크탑 네비게이션 */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="메인 네비게이션">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-xl px-4 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0.5 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-primary" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* 우측 영역 */}
        <div className="flex items-center gap-2">
          {/* 설정 버튼 */}
          <Link
            href="/settings"
            aria-current={pathname === "/settings" ? "page" : undefined}
            className={cn(
              "inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-all",
              pathname === "/settings"
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:bg-secondary hover:text-foreground hover:border-border"
            )}
            aria-label="설정"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </Link>

          {/* 모바일 메뉴 버튼 */}
          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-muted-foreground transition-all hover:bg-secondary hover:text-foreground lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "메뉴 닫기" : "메뉴 열기"}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* 모바일 메뉴 */}
      <div
        id="mobile-menu"
        ref={mobileMenuRef}
        className={cn(
          "border-t border-border bg-card px-4 py-4 lg:hidden",
          mobileOpen ? "block" : "hidden"
        )}
        role="navigation"
        aria-label="모바일 메뉴"
      >
        <nav className="flex flex-col gap-1.5">
          {navItems.map((item, index) => {
            const active = isActive(item.href);
            const isFirst = index === 0;

            return (
              <Link
                key={item.href}
                ref={isFirst ? firstLinkRef : undefined}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={closeMobileMenu}
                onKeyDown={(e) => handleFocusTrap(e, isFirst, false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-4 py-3.5 text-base font-medium transition-all",
                  active
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary"
                )}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
          {/* 설정 링크 */}
          <div className="my-2 border-t border-border" />
          <Link
            ref={lastLinkRef}
            href="/settings"
            aria-current={pathname === "/settings" ? "page" : undefined}
            onClick={closeMobileMenu}
            onKeyDown={(e) => handleFocusTrap(e, false, true)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-3.5 text-base font-medium transition-all",
              pathname === "/settings"
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:bg-secondary"
            )}
          >
            <span className="text-lg">⚙️</span>
            설정
          </Link>
        </nav>
      </div>
    </header>
  );
}
