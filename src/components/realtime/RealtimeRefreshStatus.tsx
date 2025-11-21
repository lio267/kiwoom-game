"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useRealtimeStore } from "@/store/realtimeStore";
import { useRealtimeSettings } from "@/store/realtimeSettingsStore";

const statusLabel: Record<string, string> = {
  idle: "대기 중",
  connecting: "갱신 준비 중",
  connected: "자동 업데이트 중",
  error: "오류",
};

const statusStyle: Record<string, string> = {
  idle: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200",
  connecting: "bg-amber-200 text-amber-900 dark:bg-amber-400/20 dark:text-amber-200",
  connected: "bg-emerald-500/20 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-200",
  error: "bg-red-500/20 text-red-700 dark:bg-red-400/20 dark:text-red-200",
};

export function RealtimeRefreshStatus() {
  const status = useRealtimeStore((state) => state.status);
  const targetStock = useRealtimeStore((state) => state.targetStock);
  const autoRefresh = useRealtimeSettings((state) => state.autoRefresh);
  const refreshIntervalSec = useRealtimeSettings(
    (state) => state.refreshIntervalSec
  );

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <CardTitle>자동 새로고침 상태</CardTitle>
          <Badge className={statusStyle[status] ?? statusStyle.idle}>
            {statusLabel[status] ?? statusLabel.idle}
          </Badge>
        </div>
        <CardDescription>
          {autoRefresh
            ? `현재 ${refreshIntervalSec}초마다 선택된 종목을 갱신합니다.`
            : "자동 새로고침이 비활성화되어 있습니다."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-zinc-500">선택 종목</span>
          <span className="font-semibold text-zinc-900 dark:text-white">
            {targetStock ? `${targetStock.name} (${targetStock.code})` : "없음"}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">새로고침 간격</span>
          <span className="font-semibold text-zinc-900 dark:text-white">
            {autoRefresh ? `${refreshIntervalSec}초` : "-"}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
