/**
 * 실시간 웹소켓 서버용 스켈레톤.
 * Next.js App Router 환경에서는 별도 Node 서버 혹은 Edge Runtime WebSocket을
 * 구성해야 하므로, 이 파일은 향후 통합 시 참고할 수 있는 형태로만 제공합니다.
 */

export type RealtimePayload =
  | {
      type: "trade";
      price: number;
      volume: number;
      side: "BUY" | "SELL";
      ts: number;
    }
  | {
      type: "price";
      price: number;
      ts: number;
    };

export type WebSocketBroadcaster = {
  broadcast: (payload: RealtimePayload) => void;
};

export function createRealtimeWebSocketServer() {
  console.warn(
    "[Realtime] 웹소켓 서버 스텁이 실행되었습니다. 실제 키움 실시간 API 혹은 중계 서버를 연결하세요."
  );

  const broadcaster: WebSocketBroadcaster = {
    broadcast: (payload: RealtimePayload) => {
      // TODO: 실제 WebSocket 클라이언트에게 payload를 전달하도록 구현
      console.log("[Realtime] broadcast stub", payload);
    },
  };

  return broadcaster;
}
