"use client";

import { SectionCard } from "@/components/common/SectionCard";

const shortcuts = [
  {
    category: "검색",
    items: [
      { keys: ["⌘", "K"], description: "종목 검색 열기" },
      { keys: ["Esc"], description: "검색/모달 닫기" },
      { keys: ["↑", "↓"], description: "검색 결과 이동" },
      { keys: ["Enter"], description: "선택 확인" },
    ],
  },
  {
    category: "네비게이션",
    items: [
      { keys: ["⌘", "1"], description: "홈으로 이동" },
      { keys: ["⌘", "2"], description: "종목 검색으로 이동" },
      { keys: ["⌘", "3"], description: "종목 비교로 이동" },
      { keys: ["⌘", "4"], description: "인사이트로 이동" },
    ],
  },
  {
    category: "차트",
    items: [
      { keys: ["D"], description: "일봉 보기" },
      { keys: ["W"], description: "주봉 보기" },
      { keys: ["M"], description: "월봉 보기" },
      { keys: ["+", "-"], description: "차트 확대/축소" },
    ],
  },
];

export function ShortcutsSettingsPanel() {
  return (
    <SectionCard
      title="키보드 단축키"
      description="앱을 더 빠르게 사용할 수 있는 단축키 목록입니다."
      padding="md"
      icon={
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z" />
        </svg>
      }
    >
      <div className="space-y-6">
        {shortcuts.map((section) => (
          <div key={section.category} className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              {section.category}
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {section.items.map((shortcut, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-xl bg-zinc-100 px-4 py-3 dark:bg-zinc-800"
                >
                  <span className="text-sm text-zinc-700 dark:text-zinc-200">
                    {shortcut.description}
                  </span>
                  <div className="flex items-center gap-1">
                    {shortcut.keys.map((key, keyIndex) => (
                      <kbd
                        key={keyIndex}
                        className="inline-flex h-6 min-w-[24px] items-center justify-center rounded bg-white px-1.5 text-xs font-medium text-zinc-700 shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-700 dark:text-zinc-200 dark:ring-zinc-600"
                      >
                        {key}
                      </kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* 안내 문구 */}
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/40">
          <div className="flex items-start gap-2">
            <svg className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
            <p className="text-sm text-amber-800 dark:text-amber-200">
              Mac에서는 ⌘ (Command), Windows/Linux에서는 Ctrl 키를 사용합니다.
            </p>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
