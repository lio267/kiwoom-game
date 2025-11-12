"use client";

import { ensureKiwoomAccessToken } from "@/hooks/useKiwoomToken";
import { getAccessToken } from "@/lib/kiwoom/token";
import { usePriceStore } from "@/lib/store/priceStore";

type StartOptions = {
  token?: string;
  symbols?: string[];
  tradeType?: string;
  groupNo?: string;
  reconnectDelayMs?: number;
  useMockEndpoint?: boolean;
};

type KiwoomRealPayload = {
  type: string;
  name: string;
  item: string;
  values: Record<string, string>;
};

type KiwoomSocketMessage =
  | { trnm: "PING" }
  | { trnm: "LOGIN"; rtn_cd?: string; rtn_msg?: string }
  | { trnm: "REAL"; data: KiwoomRealPayload[] }
  | { trnm: "REG"; rtn_cd?: string; rtn_msg?: string }
  | Record<string, unknown>;

const DEFAULT_TRADE_TYPE = "0B"; // 주식 체결
const DEFAULT_SYMBOLS = ["005930"];
const DEFAULT_GROUP_NO = "1";
const DEFAULT_RECONNECT_DELAY = 5_000;
const REALTIME_WS_ENDPOINT =
  process.env.NEXT_PUBLIC_KIWOOM_WS_URL ||
  "wss://api.kiwoom.com:10000/api/dostk/websocket";
const MOCK_WS_ENDPOINT =
  process.env.NEXT_PUBLIC_KIWOOM_WS_MOCK ||
  "wss://mockapi.kiwoom.com:10000/api/dostk/websocket";

const shouldUseMock =
  process.env.NEXT_PUBLIC_KIWOOM_USE_MOCK === "true" ? true : false;

const isRealMessage = (
  message: KiwoomSocketMessage
): message is { trnm: "REAL"; data: KiwoomRealPayload[] } => {
  return (
    message.trnm === "REAL" &&
    Array.isArray((message as { data?: unknown }).data)
  );
};

class KiwoomWsClient {
  private ws: WebSocket | null = null;
  private token: string | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private symbols: string[] = DEFAULT_SYMBOLS;
  private tradeType = DEFAULT_TRADE_TYPE;
  private groupNo = DEFAULT_GROUP_NO;
  private reconnectDelay = DEFAULT_RECONNECT_DELAY;
  private endpoint = shouldUseMock ? MOCK_WS_ENDPOINT : REALTIME_WS_ENDPOINT;

  async connect(options?: StartOptions) {
    if (typeof window === "undefined") {
      return;
    }

    this.symbols = options?.symbols?.length
      ? options.symbols
      : this.symbols;
    this.tradeType = options?.tradeType ?? this.tradeType;
    this.groupNo = options?.groupNo ?? this.groupNo;
    this.reconnectDelay = options?.reconnectDelayMs ?? this.reconnectDelay;
    const useMock =
      options?.useMockEndpoint ?? (process.env.NEXT_PUBLIC_KIWOOM_USE_MOCK === "true");
    this.endpoint = useMock ? MOCK_WS_ENDPOINT : REALTIME_WS_ENDPOINT;

    this.clearReconnect();

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    usePriceStore.getState().setConnectionStatus("connecting");

    try {
      const token = await this.resolveToken(options?.token);
      if (!token) {
        throw new Error("ACCESS_TOKEN 없음");
      }

      this.token = token;
      console.log("[KiwoomWsClient] ACCESS_TOKEN 확보", token.slice(0, 8), "...");
    } catch (error) {
      console.error("[KiwoomWsClient] 토큰 확보 실패", error);
      usePriceStore.getState().setConnectionStatus("disconnected");
      return;
    }

    console.log("[KiwoomWsClient] Connecting to", this.endpoint);
    this.ws = new WebSocket(this.endpoint);

    this.ws.onopen = () => {
      console.log("[KiwoomWsClient] WebSocket opened");
      this.send({
        trnm: "LOGIN",
        token: this.token!,
      });
    };

    this.ws.onmessage = (event: MessageEvent<string>) => {
      this.handleMessage(event.data);
    };

    this.ws.onerror = (event) => {
      console.error("[KiwoomWsClient] WebSocket error", event);
    };

    this.ws.onclose = (event) => {
      console.warn(
        "[KiwoomWsClient] WebSocket closed",
        event.code,
        event.reason
      );
      usePriceStore.getState().setConnectionStatus("disconnected");
      this.scheduleReconnect();
    };
  }

  disconnect() {
    this.clearReconnect();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    usePriceStore.getState().setConnectionStatus("disconnected");
  }

  private async resolveToken(provided?: string) {
    if (provided) {
      return provided;
    }

    if (this.token) {
      return this.token;
    }

    const stored = getAccessToken();
    if (stored) {
      return stored;
    }

    return ensureKiwoomAccessToken();
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) {
      return;
    }
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      console.log("[KiwoomWsClient] Reconnecting...");
      this.connect().catch((error) =>
        console.error("[KiwoomWsClient] Reconnect failed", error)
      );
    }, this.reconnectDelay);
  }

  private clearReconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private handleMessage(payload: string) {
    let message: KiwoomSocketMessage;
    try {
      message = JSON.parse(payload) as KiwoomSocketMessage;
    } catch (error) {
      console.error("[KiwoomWsClient] JSON parse error", payload, error);
      return;
    }

    if (!message?.trnm) {
      return;
    }

    if (message.trnm === "PING") {
      this.send(message);
      return;
    }

    if (message.trnm === "LOGIN") {
      console.log("[KiwoomWsClient] LOGIN 응답", message);
      usePriceStore.getState().setConnectionStatus("connected");
      this.registerSymbols();
      return;
    }

    if (isRealMessage(message)) {
      this.handleRealData(message.data);
      return;
    }

    console.log("[KiwoomWsClient] 기타 메시지", message);
  }

  private registerSymbols() {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return;
    }

    const payload = {
      trnm: "REG",
      grp_no: this.groupNo,
      refresh: "1",
      data: [
        {
          item: this.symbols,
          type: [this.tradeType],
        },
      ],
    };

    console.log("[KiwoomWsClient] REG 요청", payload);
    this.send(payload);
  }

  private handleRealData(dataset: KiwoomRealPayload[]) {
    dataset.forEach((data) => {
      if (data.type !== this.tradeType) {
        return;
      }

      const rawPrice = data.values["10"];
      const rawTime = data.values["908"];
      const parsedPrice = this.parseNumber(rawPrice);
      const formattedTime = this.formatTime(rawTime);

      const timestamp = rawTime?.length === 6 ? this.toUtcTimestamp(rawTime) : Date.now();

      usePriceStore
        .getState()
        .pushPrice({
          price: parsedPrice,
          rawTime: rawTime || "",
          timeLabel: formattedTime,
          timestamp,
        });

      console.log("[KiwoomWsClient] REAL 수신", {
        item: data.item,
        price: parsedPrice,
        time: formattedTime,
      });
    });
  }

  private parseNumber(value?: string) {
    if (!value) {
      return 0;
    }
    const sanitized = value.replace(/[+,]/g, "");
    const parsed = Number(sanitized);
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  private formatTime(value?: string) {
    if (value && value.length === 6) {
      return `${value.slice(0, 2)}:${value.slice(2, 4)}:${value.slice(4, 6)}`;
    }

    return new Date().toLocaleTimeString("ko-KR", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  private toUtcTimestamp(time: string) {
    const now = new Date();
    const hh = Number(time.slice(0, 2));
    const mm = Number(time.slice(2, 4));
    const ss = Number(time.slice(4, 6));
    const utc = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      hh - 9,
      mm,
      ss
    );
    return utc;
  }

  private send(payload: Record<string, unknown>) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return;
    }
    this.ws.send(JSON.stringify(payload));
  }
}

export const wsClient = new KiwoomWsClient();
