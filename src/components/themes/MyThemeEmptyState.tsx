"use client";

import { Button } from "@/components/ui/button";

type MyThemeEmptyStateProps = {
  onAddStock: () => void;
};

/**
 * MY 테마 빈 상태 UI
 * 사용자가 아직 종목을 추가하지 않았을 때 표시
 */
export function MyThemeEmptyState({ onAddStock }: MyThemeEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50/50 py-16 text-center dark:border-zinc-700 dark:bg-zinc-800/30">
      {/* 아이콘 */}
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
        <svg
          className="h-8 w-8 text-zinc-400 dark:text-zinc-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
          />
        </svg>
      </div>

      {/* 텍스트 */}
      <h4 className="mb-2 text-lg font-semibold text-zinc-700 dark:text-zinc-300">
        현재 MY 종목이 없습니다
      </h4>
      <p className="mb-6 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
        &apos;종목 추가&apos; 버튼을 눌러 나만의 관심 종목을 추가해 보세요.
        <br />
        추가한 종목은 자동으로 저장됩니다.
      </p>

      {/* 종목 추가 버튼 */}
      <Button onClick={onAddStock} variant="outline" className="gap-2">
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 4v16m8-8H4"
          />
        </svg>
        종목 추가하기
      </Button>
    </div>
  );
}
