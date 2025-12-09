"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeInsightSection } from "./ThemeInsightSection";

/**
 * 테마 인사이트 패널
 *
 * 기능:
 * - 테마별 추천 종목 표시
 * - 커스텀 종목 추가/삭제 (localStorage)
 * - TTL 기반 캐싱
 * - 반응형 (모바일: 카드뷰, 데스크탑: 테이블뷰)
 */
export function ThemeInsightPanel() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>테마 인사이트</CardTitle>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          관심 있는 테마를 선택하고, 나만의 종목을 추가해 보세요.
        </p>
      </CardHeader>
      <CardContent className="w-full">
        <ThemeInsightSection />
      </CardContent>
    </Card>
  );
}
