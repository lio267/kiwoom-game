/**
 * 운영 알림 (Slack/Discord 웹훅)
 *
 * 8050 에러, 서킷브레이커 오픈 등 중요 이벤트를 알림:
 * - 5분 윈도우에서 8050이 N회 이상 발생 시 알림
 * - 서킷브레이커 OPEN 전환 시 알림
 * - 동일 키 알림 throttle (10분에 1회)
 *
 * 환경변수:
 * - SLACK_WEBHOOK_URL: Slack 웹훅 URL
 * - DISCORD_WEBHOOK_URL: Discord 웹훅 URL
 * - OPS_ALERT_THRESHOLD: 알림 임계치 (기본: 3)
 * - OPS_ALERT_WINDOW_MS: 윈도우 크기 (기본: 5분)
 * - OPS_ALERT_THROTTLE_MS: 동일 키 알림 간격 (기본: 10분)
 */

import type { ChartErrorCode, ChartRequestParams } from "./chart-types";
import { buildChartCacheKey } from "./chart-types";

// ─────────────────────────────────────────────────────────────
// 설정
// ─────────────────────────────────────────────────────────────

interface AlertConfig {
  slackWebhookUrl: string | null;
  discordWebhookUrl: string | null;
  threshold: number;           // 알림 임계치 (N회)
  windowMs: number;            // 윈도우 크기 (ms)
  throttleMs: number;          // 동일 키 알림 간격 (ms)
  enabled: boolean;
}

const config: AlertConfig = {
  slackWebhookUrl: process.env.SLACK_WEBHOOK_URL ?? null,
  discordWebhookUrl: process.env.DISCORD_WEBHOOK_URL ?? null,
  threshold: parseInt(process.env.OPS_ALERT_THRESHOLD ?? "3", 10),
  windowMs: parseInt(process.env.OPS_ALERT_WINDOW_MS ?? String(5 * 60_000), 10),
  throttleMs: parseInt(process.env.OPS_ALERT_THROTTLE_MS ?? String(10 * 60_000), 10),
  enabled: !!(process.env.SLACK_WEBHOOK_URL || process.env.DISCORD_WEBHOOK_URL),
};

// ─────────────────────────────────────────────────────────────
// 상태 저장소
// ─────────────────────────────────────────────────────────────

interface ErrorRecord {
  timestamps: number[];      // 발생 시점 목록
  lastAlertAt: number | null; // 마지막 알림 시점
}

// 에러 기록 (키별)
const errorRecords = new Map<string, ErrorRecord>();

// 서킷 오픈 알림 기록
const circuitAlertRecords = new Map<string, number>(); // key -> lastAlertAt

// ─────────────────────────────────────────────────────────────
// 에러 기록 + 알림 트리거
// ─────────────────────────────────────────────────────────────

export interface AlertContext {
  params: ChartRequestParams;
  errorCode: ChartErrorCode;
  requestId: string;
  errorMessage?: string;
  cooldownUntil?: string;
  circuitState?: string;
}

/**
 * 에러 발생 기록 + 임계치 초과 시 알림
 */
export async function recordErrorAndAlert(context: AlertContext): Promise<void> {
  if (!config.enabled) return;

  const { params, errorCode, requestId } = context;
  const cacheKey = buildChartCacheKey(params);
  const now = Date.now();

  // 8050 에러만 집계 (가장 심각)
  if (errorCode !== "8050") return;

  // 기록 가져오기/생성
  let record = errorRecords.get(cacheKey);
  if (!record) {
    record = { timestamps: [], lastAlertAt: null };
    errorRecords.set(cacheKey, record);
  }

  // 타임스탬프 추가
  record.timestamps.push(now);

  // 윈도우 밖 기록 정리
  record.timestamps = record.timestamps.filter(
    (ts) => now - ts < config.windowMs
  );

  // 임계치 체크
  if (record.timestamps.length < config.threshold) {
    return;
  }

  // throttle 체크
  if (record.lastAlertAt && now - record.lastAlertAt < config.throttleMs) {
    return;
  }

  // 알림 발송
  record.lastAlertAt = now;
  await sendAlert({
    type: "error_threshold",
    context,
    count: record.timestamps.length,
    windowMs: config.windowMs,
  });
}

/**
 * 서킷브레이커 OPEN 알림
 */
export async function alertCircuitOpen(context: {
  key: string;
  failureCount: number;
  retryAfterMs?: number;
  recentErrors?: Array<{ code: ChartErrorCode; symbol: string; timestamp: number }>;
}): Promise<void> {
  if (!config.enabled) return;

  const { key } = context;
  const now = Date.now();

  // throttle 체크
  const lastAlert = circuitAlertRecords.get(key);
  if (lastAlert && now - lastAlert < config.throttleMs) {
    return;
  }

  circuitAlertRecords.set(key, now);

  await sendAlert({
    type: "circuit_open",
    context,
  });
}

// ─────────────────────────────────────────────────────────────
// 웹훅 발송
// ─────────────────────────────────────────────────────────────

interface AlertPayload {
  type: "error_threshold" | "circuit_open";
  context: AlertContext | {
    key: string;
    failureCount: number;
    retryAfterMs?: number;
    recentErrors?: Array<{ code: ChartErrorCode; symbol: string; timestamp: number }>;
  };
  count?: number;
  windowMs?: number;
}

async function sendAlert(payload: AlertPayload): Promise<void> {
  const message = formatAlertMessage(payload);

  // Slack 발송
  if (config.slackWebhookUrl) {
    await sendSlackAlert(message);
  }

  // Discord 발송
  if (config.discordWebhookUrl) {
    await sendDiscordAlert(message);
  }

  // 로그 출력 (웹훅이 없어도)
  console.warn(`[OpsAlert] ${payload.type}:`, message.title, message.fields);
}

interface FormattedMessage {
  title: string;
  color: string;
  fields: Array<{ name: string; value: string; inline?: boolean }>;
  timestamp: string;
}

function formatAlertMessage(payload: AlertPayload): FormattedMessage {
  const timestamp = new Date().toISOString();

  if (payload.type === "error_threshold") {
    const ctx = payload.context as AlertContext;
    const windowMinutes = Math.round((payload.windowMs ?? config.windowMs) / 60_000);

    return {
      title: `🚨 8050 에러 임계치 초과`,
      color: "#FF0000",
      fields: [
        { name: "종목", value: ctx.params.symbol, inline: true },
        { name: "타임프레임", value: ctx.params.timeframe, inline: true },
        { name: "발생 횟수", value: `${payload.count ?? 0}회 / ${windowMinutes}분`, inline: true },
        { name: "에러 코드", value: ctx.errorCode, inline: true },
        { name: "Request ID", value: ctx.requestId, inline: true },
        { name: "캐시 키", value: buildChartCacheKey(ctx.params), inline: false },
        ...(ctx.cooldownUntil ? [{ name: "쿨다운 종료", value: ctx.cooldownUntil, inline: true }] : []),
        ...(ctx.errorMessage ? [{ name: "메시지", value: ctx.errorMessage.slice(0, 100), inline: false }] : []),
      ],
      timestamp,
    };
  }

  if (payload.type === "circuit_open") {
    const ctx = payload.context as {
      key: string;
      failureCount: number;
      retryAfterMs?: number;
      recentErrors?: Array<{ code: ChartErrorCode; symbol: string; timestamp: number }>;
    };

    const recentSummary = ctx.recentErrors
      ? ctx.recentErrors
          .slice(-5)
          .map((e) => `${e.symbol}(${e.code})`)
          .join(", ")
      : "N/A";

    return {
      title: `⚡ 서킷브레이커 OPEN`,
      color: "#FFA500",
      fields: [
        { name: "서킷 키", value: ctx.key, inline: true },
        { name: "실패 횟수", value: String(ctx.failureCount), inline: true },
        { name: "복구 예정", value: ctx.retryAfterMs ? `${Math.round(ctx.retryAfterMs / 1000)}초 후` : "N/A", inline: true },
        { name: "최근 에러", value: recentSummary, inline: false },
      ],
      timestamp,
    };
  }

  return {
    title: "Unknown Alert",
    color: "#808080",
    fields: [],
    timestamp,
  };
}

async function sendSlackAlert(message: FormattedMessage): Promise<void> {
  if (!config.slackWebhookUrl) return;

  try {
    const slackPayload = {
      attachments: [
        {
          color: message.color,
          title: message.title,
          fields: message.fields.map((f) => ({
            title: f.name,
            value: f.value,
            short: f.inline ?? false,
          })),
          ts: Math.floor(new Date(message.timestamp).getTime() / 1000),
        },
      ],
    };

    await fetch(config.slackWebhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(slackPayload),
    });
  } catch (error) {
    console.error("[OpsAlert] Slack send failed:", error);
  }
}

async function sendDiscordAlert(message: FormattedMessage): Promise<void> {
  if (!config.discordWebhookUrl) return;

  try {
    const discordPayload = {
      embeds: [
        {
          title: message.title,
          color: parseInt(message.color.replace("#", ""), 16),
          fields: message.fields.map((f) => ({
            name: f.name,
            value: f.value,
            inline: f.inline ?? false,
          })),
          timestamp: message.timestamp,
        },
      ],
    };

    await fetch(config.discordWebhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(discordPayload),
    });
  } catch (error) {
    console.error("[OpsAlert] Discord send failed:", error);
  }
}

// ─────────────────────────────────────────────────────────────
// 통계/디버깅
// ─────────────────────────────────────────────────────────────

/**
 * 현재 에러 집계 상태
 */
export function getAlertStats(): {
  errorRecordCount: number;
  circuitAlertCount: number;
  recentErrors: Array<{ key: string; count: number; lastAlertAt: number | null }>;
} {
  const now = Date.now();
  const recentErrors: Array<{ key: string; count: number; lastAlertAt: number | null }> = [];

  for (const [key, record] of errorRecords) {
    // 윈도우 내 에러만
    const recentCount = record.timestamps.filter(
      (ts) => now - ts < config.windowMs
    ).length;

    if (recentCount > 0) {
      recentErrors.push({
        key,
        count: recentCount,
        lastAlertAt: record.lastAlertAt,
      });
    }
  }

  return {
    errorRecordCount: errorRecords.size,
    circuitAlertCount: circuitAlertRecords.size,
    recentErrors: recentErrors.sort((a, b) => b.count - a.count),
  };
}

/**
 * 알림 상태 초기화 (테스트용)
 */
export function resetAlertState(): void {
  errorRecords.clear();
  circuitAlertRecords.clear();
}

/**
 * 알림 설정 조회
 */
export function getAlertConfig(): {
  enabled: boolean;
  hasSlack: boolean;
  hasDiscord: boolean;
  threshold: number;
  windowMs: number;
  throttleMs: number;
} {
  return {
    enabled: config.enabled,
    hasSlack: !!config.slackWebhookUrl,
    hasDiscord: !!config.discordWebhookUrl,
    threshold: config.threshold,
    windowMs: config.windowMs,
    throttleMs: config.throttleMs,
  };
}
