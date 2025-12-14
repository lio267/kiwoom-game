#!/usr/bin/env node
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import WebSocket, { WebSocketServer } from "ws";
import axios from "axios";

const KIWOOM_CLIENT_KEY = process.env.KIWOOM_CLIENT_KEY;
const KIWOOM_SECRET_KEY = process.env.KIWOOM_SECRET_KEY;
// Production URLs as fallback - ensure .env.local overrides if needed
const KIWOOM_REALTIME_WS_URL =
  process.env.KIWOOM_REALTIME_WS_URL ??
  "wss://api.kiwoom.com:10000/api/dostk/websocket";
const REALTIME_PROXY_PORT = Number(process.env.REALTIME_PROXY_PORT) || 3001;
const KIWOOM_AUTH_URL =
  process.env.KIWOOM_AUTH_URL ??
  process.env.NEXT_PUBLIC_KIWOOM_AUTH_URL ??
  "https://api.kiwoom.com";
const KIWOOM_TOKEN_PATH =
  process.env.KIWOOM_TOKEN_PATH ??
  process.env.NEXT_PUBLIC_KIWOOM_TOKEN_PATH ??
  "/oauth2/token";
const DEFAULT_GROUP_NO = "1";
const DEFAULT_TR_TYPES = ["0B"];

if (!KIWOOM_CLIENT_KEY || !KIWOOM_SECRET_KEY) {
  console.error(
    "[Realtime Proxy] Missing KIWOOM_CLIENT_KEY or KIWOOM_SECRET_KEY env var."
  );
  process.exit(1);
}

const wss = new WebSocketServer({ port: REALTIME_PROXY_PORT });
console.info(
  `[Realtime Proxy] Client WebSocket listening on :${REALTIME_PROXY_PORT}`
);

let upstream = null;
let reconnectTimer = null;
let lastToken = null;
let upstreamLoggedIn = false;
const clientSubscriptions = new Map();

async function requestToken() {
  let tokenUrl;
  try {
    tokenUrl = new URL(KIWOOM_TOKEN_PATH, KIWOOM_AUTH_URL).toString();
  } catch (error) {
    console.error("[Realtime Proxy] Invalid Kiwoom auth URL configuration");
    throw error;
  }

  const response = await axios.post(
    tokenUrl,
    {
      grant_type: "client_credentials",
      appkey: KIWOOM_CLIENT_KEY,
      secretkey: KIWOOM_SECRET_KEY,
    },
    {
      headers: {
        "Content-Type": "application/json;charset=UTF-8",
      },
    }
  );

  if (Number(response.data.return_code ?? 0) !== 0) {
    throw new Error(response.data.return_msg || "Token issue failed");
  }

  return response.data.access_token || response.data.token;
}

async function connectUpstream() {
  try {
    lastToken = await requestToken();
    console.info("[Realtime Proxy] Issued Kiwoom token");
  } catch (error) {
    console.error("[Realtime Proxy] Failed to issue token", error);
    scheduleReconnect();
    return;
  }

  console.info("[Realtime Proxy] Connecting to Kiwoom realtime gateway...");
  upstream = new WebSocket(KIWOOM_REALTIME_WS_URL, {
    headers: {
      Authorization: `Bearer ${lastToken}`,
      "Content-Type": "application/json;charset=UTF-8",
    },
  });
  upstreamLoggedIn = false;

  upstream.on("open", () => {
    console.info("[Realtime Proxy] Connected to Kiwoom realtime.");
    const loginPacket = JSON.stringify({
      trnm: "LOGIN",
      token: lastToken,
    });
    upstream.send(loginPacket);
    console.info("[Realtime Proxy] Sent LOGIN packet");
  });

  upstream.on("message", (raw) => {
    const payload = raw.toString();
    let data;
    try {
      data = JSON.parse(payload);
    } catch (error) {
      console.warn("[Realtime Proxy] Non-JSON upstream payload", error);
      return;
    }

    if (data.trnm === "PING") {
      upstream?.send(payload);
      return;
    }

    if (data.trnm === "LOGIN") {
      if (Number(data.return_code ?? 0) === 0) {
        upstreamLoggedIn = true;
        console.info("[Realtime Proxy] LOGIN 성공");
        resubscribeAll();
      } else {
        console.error("[Realtime Proxy] LOGIN failed:", data.return_msg);
        upstream.close();
      }
      return;
    }

    if (data.trnm === "REAL") {
      const events = normalizeRealPayloads(data.data);
      events.forEach((event) => broadcastEvent(event));
      return;
    }

    if (data.trnm === "REG") {
      console.info("[Realtime Proxy] REG 응답", data);
      return;
    }

    if (data.trnm === "REMOVE") {
      console.info("[Realtime Proxy] REMOVE 응답", data);
      return;
    }
  });

  upstream.on("close", (code) => {
    console.warn("[Realtime Proxy] Kiwoom socket closed", code);
    upstream = null;
    upstreamLoggedIn = false;
    scheduleReconnect();
  });

  upstream.on("error", (error) => {
    console.error("[Realtime Proxy] Kiwoom socket error", error);
    upstream.close();
  });
}

function broadcastEvent(event) {
  const payload = JSON.stringify(event);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

function scheduleReconnect() {
  if (reconnectTimer) {
    return;
  }
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectUpstream();
  }, 3_000);
}

wss.on("connection", (client) => {
  console.info(
    `[Realtime Proxy] Frontend connected (total: ${wss.clients.size})`
  );

  getClientSubscriptionMap(client);

  client.on("message", (raw) => {
    handleClientMessage(client, raw.toString());
  });

  client.on("close", () => {
    cleanupClient(client);
    console.info(
      `[Realtime Proxy] Frontend disconnected (total: ${wss.clients.size})`
    );
  });
});

connectUpstream();

function handleClientMessage(client, raw) {
  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    console.warn("[Realtime Proxy] Invalid client message (JSON parse failed)");
    return;
  }

  if (!payload || typeof payload !== "object") {
    return;
  }

  switch (payload.action) {
    case "subscribe":
      handleSubscribe(client, payload);
      break;
    case "unsubscribe_all":
      cleanupClient(client);
      break;
    default:
      console.warn("[Realtime Proxy] Unknown client action", payload.action);
  }
}

function handleSubscribe(client, payload) {
  const code = typeof payload.code === "string" ? payload.code.trim() : "";
  if (!code) {
    console.warn("[Realtime Proxy] subscribe 요청에 code가 없습니다.");
    return;
  }
  const trTypes = Array.isArray(payload.trTypes) && payload.trTypes.length
    ? payload.trTypes
    : DEFAULT_TR_TYPES;
  const clientMap = getClientSubscriptionMap(client);
  clientMap.set(code, trTypes);

  if (!upstreamLoggedIn) {
    console.info(
      `[Realtime Proxy] Upstream LOGIN 대기 중. 구독을 보류합니다(${code}).`
    );
    return;
  }

  sendRegPacket(code, trTypes);
}

function cleanupClient(client) {
  const subscriptions = clientSubscriptions.get(client);
  if (!subscriptions) {
    return;
  }
  subscriptions.forEach((types, code) => {
    sendRemovePacket(code, types);
  });
  clientSubscriptions.delete(client);
}

function sendRegPacket(code, trTypes) {
  if (!ensureUpstreamOpen()) {
    return;
  }
  const packet = {
    trnm: "REG",
    grp_no: DEFAULT_GROUP_NO,
    refresh: "1",
    data: [
      {
        item: [code],
        type: trTypes,
      },
    ],
  };
  upstream.send(JSON.stringify(packet));
  console.info("[Realtime Proxy] Sent REG packet", packet);
}

function sendRemovePacket(code, trTypes) {
  if (!ensureUpstreamOpen()) {
    return;
  }
  const packet = {
    trnm: "REMOVE",
    grp_no: DEFAULT_GROUP_NO,
    data: [
      {
        item: [code],
        type: trTypes,
      },
    ],
  };
  upstream.send(JSON.stringify(packet));
  console.info("[Realtime Proxy] Sent REMOVE packet", packet);
}

function ensureUpstreamOpen() {
  if (!upstream || upstream.readyState !== WebSocket.OPEN) {
    console.warn("[Realtime Proxy] Upstream socket is not ready");
    return false;
  }
  return true;
}

function resubscribeAll() {
  clientSubscriptions.forEach((subscriptions) => {
    subscriptions.forEach((types, code) => {
      sendRegPacket(code, types);
    });
  });
}

function getClientSubscriptionMap(client) {
  let map = clientSubscriptions.get(client);
  if (!map) {
    map = new Map();
    clientSubscriptions.set(client, map);
  }
  return map;
}

function normalizeRealPayloads(dataset) {
  if (!Array.isArray(dataset)) {
    return [];
  }
  const events = [];
  dataset.forEach((entry) => {
    const normalized = normalizeRealEntry(entry);
    if (!normalized) {
      return;
    }
    if (Array.isArray(normalized)) {
      normalized.forEach((event) => events.push(event));
    } else {
      events.push(normalized);
    }
  });
  return events;
}

function normalizeRealEntry(entry) {
  if (!entry || typeof entry !== "object") {
    return null;
  }
  const code = Array.isArray(entry.item) ? entry.item[0] : entry.item;
  const type = entry.type;

  if (!code || !type || typeof entry.values !== "object") {
    return null;
  }

  if (type === "0B") {
    return buildTradeEvent(code, entry.values);
  }

  if (type === "0g" || type === "0U") {
    return buildPriceEvent(code, entry.values);
  }

  return null;
}

function buildTradeEvent(code, values) {
  const price = parseNumber(values["10"]);
  const volume = parseNumber(values["911"]);
  if (!price && !volume) {
    return null;
  }
  const ts = deriveTimestamp(values["908"] ?? values["20"]);
  const sideBasis = parseNumber(values["12"] ?? values["11"]);

  return {
    type: "trade",
    code,
    price,
    volume,
    side: sideBasis >= 0 ? "BUY" : "SELL",
    ts,
  };
}

function buildPriceEvent(code, values) {
  const price = parseNumber(values["10"] ?? values["16"] ?? values["28"]);
  if (!price) {
    return null;
  }
  const ts = deriveTimestamp(values["908"] ?? values["20"]);
  return {
    type: "price",
    code,
    price,
    ts,
  };
}

function parseNumber(value) {
  if (value === undefined || value === null) {
    return 0;
  }
  const parsed = Number(String(value).replace(/[+,]/g, ""));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function deriveTimestamp(raw) {
  if (typeof raw === "string" && raw.length === 6) {
    const now = new Date();
    const hh = Number(raw.slice(0, 2));
    const mm = Number(raw.slice(2, 4));
    const ss = Number(raw.slice(4, 6));
    now.setHours(hh, mm, ss, 0);
    return now.getTime();
  }
  if (typeof raw === "number") {
    return raw;
  }
  return Date.now();
}
