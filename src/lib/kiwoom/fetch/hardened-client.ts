/**
 * Hardened Axios Client for Kiwoom API
 *
 * 모든 Kiwoom API 호출에 사용되는 강화된 HTTP 클라이언트
 * - IPv4 강제 (EIP와 일치시키기 위함)
 * - 요청/응답 로깅
 * - egress IP 추적
 */
import "server-only";

import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from "axios";
import https from "https";
import dns from "dns";
import os from "os";
import {
  getCachedPublicIp,
  getPublicEgressIp,
  getServerInstanceInfo,
  getAwsInstanceId,
} from "@/lib/net/public-egress-ip";

// ─────────────────────────────────────────────────────────────
// IPv4 강제 HTTPS Agent
// ─────────────────────────────────────────────────────────────

/**
 * IPv4 강제 HTTPS Agent
 * - EIP는 IPv4이므로 반드시 IPv4로 나가야 함
 * - IPv6로 resolve되면 EIP와 불일치하여 8050 발생
 */
export const ipv4HttpsAgent = new https.Agent({
  keepAlive: true,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  lookup: ((hostname: string, options: any, callback: any) => {
    dns.lookup(hostname, { ...options, family: 4 }, callback);
  }) as typeof dns.lookup,
});

// ─────────────────────────────────────────────────────────────
// DNS Lookup 유틸리티
// ─────────────────────────────────────────────────────────────

export async function resolveHostnameIPv4(hostname: string): Promise<{ ip: string; family: number } | null> {
  try {
    return await new Promise((resolve, reject) => {
      dns.lookup(hostname, { family: 4 }, (err, address, family) => {
        if (err) reject(err);
        else resolve({ ip: address, family });
      });
    });
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// 로깅 타입 및 유틸리티
// ─────────────────────────────────────────────────────────────

export interface KiwoomNetworkLog {
  _type: "kiwoom_network";
  phase: "request" | "response" | "error";
  clientRequestId?: string;
  internalRequestId: string;
  method: string;
  url: string;
  hostname: string;
  resolvedIp?: string;
  family?: number;
  // 실제 egress public IP (서버가 인터넷에 나갈 때 보이는 공인IP)
  publicIp?: string | null;
  serverHostname: string;
  instanceId?: string | null;
  awsRegion?: string;
  nodeEnv?: string;
  timestamp: string;
  // response/error 전용
  status?: number;
  durationMs?: number;
  returnCode?: number | string;
  errorMessage?: string;
  is8050?: boolean;
}

export function generateRequestId(): string {
  return `kw_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function logNetwork(log: KiwoomNetworkLog): void {
  console.log(JSON.stringify(log));
}

// ─────────────────────────────────────────────────────────────
// Hardened Axios Client 생성
// ─────────────────────────────────────────────────────────────

export interface HardenedClientOptions {
  baseURL?: string;
  timeout?: number;
}

/**
 * IPv4 강제 + 로깅이 적용된 Axios 인스턴스 생성
 */
export function createHardenedAxiosClient(options: HardenedClientOptions = {}): AxiosInstance {
  const client = axios.create({
    baseURL: options.baseURL,
    timeout: options.timeout ?? 10_000,
    httpsAgent: ipv4HttpsAgent,
    headers: {
      "Content-Type": "application/json;charset=UTF-8",
    },
  });

  // 인스턴스 ID 캐시 (한 번만 조회)
  let cachedInstanceId: string | null | undefined = undefined;

  // Request Interceptor - 요청 로깅
  client.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
      const internalRequestId = generateRequestId();
      const clientRequestId = config.headers?.["x-client-request-id"] as string | undefined;

      // Public IP 조회 (캐시 우선, 없으면 새로 조회)
      let publicIp = getCachedPublicIp();
      if (!publicIp) {
        // 비동기로 조회하되, 요청을 블로킹하지 않기 위해 background에서 실행
        getPublicEgressIp().catch(() => null);
        publicIp = null;
      }

      // AWS Instance ID 조회 (한 번만)
      if (cachedInstanceId === undefined) {
        cachedInstanceId = await getAwsInstanceId();
      }

      // 메타데이터 저장 (response에서 사용)
      (config as any)._meta = {
        internalRequestId,
        clientRequestId,
        startTime: Date.now(),
        publicIp,
        instanceId: cachedInstanceId,
      };

      // 내부 요청 ID 헤더 추가
      config.headers["X-Request-Id"] = internalRequestId;

      // URL에서 hostname 추출
      const url = new URL(config.url || "", config.baseURL || "");
      const hostname = url.hostname;

      // DNS resolve (IPv4 강제)
      const dnsResult = await resolveHostnameIPv4(hostname);

      const log: KiwoomNetworkLog = {
        _type: "kiwoom_network",
        phase: "request",
        clientRequestId,
        internalRequestId,
        method: config.method?.toUpperCase() || "GET",
        url: url.toString(),
        hostname,
        resolvedIp: dnsResult?.ip,
        family: dnsResult?.family,
        publicIp,
        serverHostname: os.hostname(),
        instanceId: cachedInstanceId,
        awsRegion: process.env.AWS_REGION,
        nodeEnv: process.env.NODE_ENV,
        timestamp: new Date().toISOString(),
      };

      logNetwork(log);

      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response Interceptor - 응답 로깅
  client.interceptors.response.use(
    (response: AxiosResponse) => {
      const meta = (response.config as any)?._meta;
      const durationMs = meta?.startTime ? Date.now() - meta.startTime : undefined;

      const returnCode = response.data?.return_code;

      const log: KiwoomNetworkLog = {
        _type: "kiwoom_network",
        phase: "response",
        clientRequestId: meta?.clientRequestId,
        internalRequestId: meta?.internalRequestId || "unknown",
        method: response.config.method?.toUpperCase() || "GET",
        url: response.config.url || "",
        hostname: new URL(response.config.url || "", response.config.baseURL || "").hostname,
        publicIp: meta?.publicIp,
        serverHostname: os.hostname(),
        instanceId: meta?.instanceId,
        timestamp: new Date().toISOString(),
        status: response.status,
        durationMs,
        returnCode,
        is8050: returnCode === 8050 || returnCode === "8050",
      };

      logNetwork(log);

      return response;
    },
    async (error) => {
      const config = error.config;
      const meta = config?._meta;
      const durationMs = meta?.startTime ? Date.now() - meta.startTime : undefined;

      const returnCode = error.response?.data?.return_code;
      const is8050 = returnCode === 8050 || returnCode === "8050" ||
        error.message?.includes("8050");

      const log: KiwoomNetworkLog = {
        _type: "kiwoom_network",
        phase: "error",
        clientRequestId: meta?.clientRequestId,
        internalRequestId: meta?.internalRequestId || "unknown",
        method: config?.method?.toUpperCase() || "GET",
        url: config?.url || "",
        hostname: config?.url ? new URL(config.url, config.baseURL || "").hostname : "unknown",
        publicIp: meta?.publicIp,
        serverHostname: os.hostname(),
        instanceId: meta?.instanceId,
        timestamp: new Date().toISOString(),
        status: error.response?.status,
        durationMs,
        returnCode,
        errorMessage: error.message,
        is8050,
      };

      logNetwork(log);

      return Promise.reject(error);
    }
  );

  return client;
}

// ─────────────────────────────────────────────────────────────
// 싱글턴 클라이언트 (재사용)
// ─────────────────────────────────────────────────────────────

let _defaultClient: AxiosInstance | null = null;

/**
 * 기본 Hardened Axios Client 반환 (싱글턴)
 */
export function getHardenedAxiosClient(): AxiosInstance {
  if (!_defaultClient) {
    _defaultClient = createHardenedAxiosClient();
  }
  return _defaultClient;
}
