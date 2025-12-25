"use client";

import { useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { ChartSettingsPanel } from "@/components/settings/ChartSettingsPanel";
import { AppearanceSettingsPanel } from "@/components/settings/AppearanceSettingsPanel";
import { DataSettingsPanel } from "@/components/settings/DataSettingsPanel";
import { ShortcutsSettingsPanel } from "@/components/settings/ShortcutsSettingsPanel";
import { cn } from "@/lib/utils";

const settingsSections = [
  {
    id: "appearance",
    label: "외관",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.098 19.902a3.75 3.75 0 005.304 0l6.401-6.402M6.75 21A3.75 3.75 0 013 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 003.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008z" />
      </svg>
    ),
  },
  {
    id: "chart",
    label: "차트",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
      </svg>
    ),
  },
  {
    id: "data",
    label: "데이터",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
      </svg>
    ),
  },
  {
    id: "shortcuts",
    label: "단축키",
    icon: (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z" />
      </svg>
    ),
  },
];

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("appearance");

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="relative min-h-screen">
      {/* 배경 패턴 */}
      <div className="page-pattern" />
      <div className="page-gradient-overlay" />

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:py-12 lg:py-16">
        <PageHeader
          eyebrow="SETTINGS"
          title="환경 설정"
          subtitle="앱의 외관, 차트, 데이터 설정을 관리합니다. 모든 설정은 자동으로 저장됩니다."
          gradient="violet"
        />

        <div className="flex flex-col gap-8 lg:flex-row lg:gap-12">
          {/* 사이드 네비게이션 (데스크톱) */}
          <nav className="hidden lg:block lg:w-56 lg:shrink-0" aria-label="설정 메뉴">
            <div className="sticky top-24 space-y-1">
              {settingsSections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => scrollToSection(section.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition-all",
                    activeSection === section.id
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  {section.icon}
                  {section.label}
                </button>
              ))}
            </div>
          </nav>

          {/* 모바일 탭 네비게이션 */}
          <nav className="lg:hidden" aria-label="설정 메뉴">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {settingsSections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => scrollToSection(section.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all",
                    activeSection === section.id
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                  )}
                >
                  {section.icon}
                  {section.label}
                </button>
              ))}
            </div>
          </nav>

          {/* 설정 패널들 */}
          <div className="flex-1 space-y-8">
            <section id="appearance" aria-labelledby="appearance-heading">
              <AppearanceSettingsPanel />
            </section>

            <section id="chart" aria-labelledby="chart-heading">
              <ChartSettingsPanel />
            </section>

            <section id="data" aria-labelledby="data-heading">
              <DataSettingsPanel />
            </section>

            <section id="shortcuts" aria-labelledby="shortcuts-heading">
              <ShortcutsSettingsPanel />
            </section>

            {/* 개발자 안내 */}
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5 dark:border-blue-800 dark:bg-blue-900/30">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-zinc-900 dark:text-white">개발자 참고</p>
                  <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-200">
                    현재 일부 설정은 Mock 상태입니다. 실제 API 연동 시 모든 설정이 적용됩니다.
                    설정 값은 브라우저 로컬 스토리지에 저장되어 새로고침 후에도 유지됩니다.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
