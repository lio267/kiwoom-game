"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRealtimeStore } from "@/store/realtimeStore";

export function RealtimeLogPanel() {
  const logs = useRealtimeStore((state) => state.logs);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>실시간 로그</CardTitle>
      </CardHeader>
      <CardContent className="max-h-80 space-y-2 overflow-y-auto pr-2 text-xs font-mono">
        {logs.length === 0 ? (
          <p className="text-zinc-500">
            연결 이벤트와 스트림 로그가 이곳에 표시됩니다.
          </p>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="rounded-lg border border-zinc-200/80 bg-zinc-50/80 p-2 dark:border-zinc-800/70 dark:bg-zinc-900/60"
            >
              <p className="text-[10px] text-zinc-400">
                {new Date(log.timestamp).toLocaleTimeString("ko-KR")}
              </p>
              <p>{log.message}</p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
