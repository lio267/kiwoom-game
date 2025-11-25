"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRealtimeStore } from "@/store/realtimeStore";
import { formatNumber } from "@/lib/utils";

const sideColor: Record<string, string> = {
  BUY: "text-red-500",
  SELL: "text-sky-500",
};

export function RealtimeTradesList() {
  const trades = useRealtimeStore((state) => state.trades);
  const status = useRealtimeStore((state) => state.status);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>최근 체결</CardTitle>
      </CardHeader>
      <CardContent className="max-h-96 space-y-3 overflow-y-auto pr-2 text-sm">
        {trades.length === 0 ? (
          <p className="text-zinc-500">
            {status === "connected"
              ? "체결 데이터를 대기하는 중입니다."
              : "웹소켓을 연결하면 실시간 체결이 표시됩니다."}
          </p>
        ) : (
          <ul className="space-y-2">
            {trades.map((trade) => (
              <li
                key={trade.id}
                className="flex items-center justify-between rounded-xl border bg-white/80 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/70"
              >
                <div>
                  <p className={`font-semibold ${sideColor[trade.side] ?? ""}`}>
                    {formatNumber(Math.abs(trade.price))}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {new Date(trade.timestamp).toLocaleTimeString("ko-KR")}
                  </p>
                </div>
                <p className="text-xs text-zinc-500">
                  {formatNumber(trade.volume)}주
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
