import "server-only";

import https from "https";
import dns from "dns";
import os from "os";

/**
 * Public Egress IP 조회 유틸리티
 * - 서버가 인터넷으로 나갈 때 실제로 보이는 공인 IP 확인
 * - IPv4 강제, 5분 캐시, 2개 소스 지원
 */

// IPv4 강제 HTTPS Agent
const ipv4Agent = new https.Agent({
  keepAlive: false,
  lookup: ((hostname: string, options: any, callback: any) => {
    dns.lookup(hostname, { ...options, family: 4 }, callback);
  }) as typeof dns.lookup,
});

// 캐시 설정
const CACHE_TTL_MS = 5 * 60 * 1000; // 5분

interface CachedIp {
  value: string;
  expiresAt: number;
}

let cachedPublicIp: CachedIp | null = null;

// Public IP 조회 소스들
const IP_SOURCES = [
  {
    name: "ipify.org",
    url: "https://api.ipify.org?format=json",
    parse: (data: string) => JSON.parse(data).ip,
  },
  {
    name: "ifconfig.me",
    url: "https://ifconfig.me/ip",
    parse: (data: string) => data.trim(),
  },
  {
    name: "icanhazip.com",
    url: "https://ipv4.icanhazip.com",
    parse: (data: string) => data.trim(),
  },
] as const;

export type IpSource = (typeof IP_SOURCES)[number]["name"];

export interface IpLookupResult {
  ip: string | null;
  source: IpSource;
  error?: string;
}

export interface PublicIpInfo {
  publicIp: string | null;
  source: IpSource | null;
  allResults: IpLookupResult[];
  fromCache: boolean;
  mismatch: boolean;
  warnings: string[];
}

export interface ServerInstanceInfo {
  hostname: string;
  platform: string;
  arch: string;
  nodeVersion: string;
  pid: number;
  uptime: number;
}

/**
 * 단일 소스에서 IPv4 Public IP 조회
 */
async function fetchIpFromSource(
  source: (typeof IP_SOURCES)[number],
  timeoutMs: number = 5000
): Promise<IpLookupResult> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      resolve({
        ip: null,
        source: source.name,
        error: "timeout",
      });
    }, timeoutMs);

    const req = https.get(
      source.url,
      {
        agent: ipv4Agent,
        timeout: timeoutMs,
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () => {
          clearTimeout(timer);
          try {
            const ip = source.parse(data);
            // IPv4 형식 검증
            if (ip && /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(ip)) {
              resolve({ ip, source: source.name });
            } else {
              resolve({
                ip: null,
                source: source.name,
                error: `invalid format: ${ip}`,
              });
            }
          } catch (err) {
            resolve({
              ip: null,
              source: source.name,
              error: `parse error: ${err}`,
            });
          }
        });
      }
    );

    req.on("error", (err) => {
      clearTimeout(timer);
      resolve({
        ip: null,
        source: source.name,
        error: err.message,
      });
    });

    req.on("timeout", () => {
      req.destroy();
      clearTimeout(timer);
      resolve({
        ip: null,
        source: source.name,
        error: "timeout",
      });
    });
  });
}

/**
 * 캐시된 Public IP 반환 (있으면)
 */
export function getCachedPublicIp(): string | null {
  if (cachedPublicIp && cachedPublicIp.expiresAt > Date.now()) {
    return cachedPublicIp.value;
  }
  return null;
}

/**
 * 첫 번째 성공한 소스에서 Public IP 조회 (캐시 우선)
 * - 과도한 외부 호출 방지를 위해 5분 캐시
 */
export async function getPublicEgressIp(): Promise<string | null> {
  // 캐시 확인
  const cached = getCachedPublicIp();
  if (cached) {
    return cached;
  }

  // 순차적으로 소스 조회 (첫 성공 시 반환)
  for (const source of IP_SOURCES) {
    const result = await fetchIpFromSource(source);
    if (result.ip) {
      // 캐시 저장
      cachedPublicIp = {
        value: result.ip,
        expiresAt: Date.now() + CACHE_TTL_MS,
      };
      return result.ip;
    }
    console.warn(
      JSON.stringify({
        _type: "public_ip_lookup_failed",
        source: result.source,
        error: result.error,
        timestamp: new Date().toISOString(),
      })
    );
  }

  console.warn(
    JSON.stringify({
      _type: "public_ip_lookup_all_failed",
      sources: IP_SOURCES.map((s) => s.name),
      timestamp: new Date().toISOString(),
    })
  );

  return null;
}

/**
 * 모든 소스에서 Public IP 조회 (불일치 검증용)
 * - /api/debug/egress에서 사용
 */
export async function getPublicIpFromAllSources(): Promise<PublicIpInfo> {
  const results: IpLookupResult[] = [];
  const warnings: string[] = [];

  // 모든 소스 병렬 조회
  const promises = IP_SOURCES.map((source) => fetchIpFromSource(source));
  const allResults = await Promise.all(promises);
  results.push(...allResults);

  // 성공한 IP들
  const successfulIps = results.filter((r) => r.ip !== null);
  const uniqueIps = new Set(successfulIps.map((r) => r.ip));

  // 첫 번째 성공한 IP
  const primaryResult = successfulIps[0];
  const publicIp = primaryResult?.ip ?? null;
  const source = primaryResult?.source ?? null;

  // 캐시 업데이트
  if (publicIp) {
    cachedPublicIp = {
      value: publicIp,
      expiresAt: Date.now() + CACHE_TTL_MS,
    };
  }

  // 불일치 검사
  const mismatch = uniqueIps.size > 1;
  if (mismatch) {
    const ipList = Array.from(uniqueIps).join(", ");
    warnings.push(
      `CRITICAL: IP mismatch detected across sources: ${ipList}. Check NAT/routing configuration.`
    );
  }

  // 실패한 소스 경고
  const failedSources = results.filter((r) => r.ip === null);
  if (failedSources.length > 0 && successfulIps.length > 0) {
    warnings.push(
      `Some IP sources failed: ${failedSources.map((r) => `${r.source}(${r.error})`).join(", ")}`
    );
  }

  // 모든 소스 실패
  if (successfulIps.length === 0) {
    warnings.push(
      "CRITICAL: All public IP lookups failed. Cannot verify egress IP."
    );
  }

  return {
    publicIp,
    source,
    allResults: results,
    fromCache: false,
    mismatch,
    warnings,
  };
}

/**
 * 서버 인스턴스 정보 조회
 */
export function getServerInstanceInfo(): ServerInstanceInfo {
  return {
    hostname: os.hostname(),
    platform: os.platform(),
    arch: os.arch(),
    nodeVersion: process.version,
    pid: process.pid,
    uptime: process.uptime(),
  };
}

/**
 * AWS EC2 Instance ID 조회 (가능한 경우)
 * - EC2 metadata service v2 사용
 */
export async function getAwsInstanceId(): Promise<string | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), 1000);

    // IMDSv2 토큰 획득
    const tokenReq = https.request(
      {
        hostname: "169.254.169.254",
        path: "/latest/api/token",
        method: "PUT",
        headers: {
          "X-aws-ec2-metadata-token-ttl-seconds": "21600",
        },
        timeout: 1000,
      },
      (tokenRes) => {
        let token = "";
        tokenRes.on("data", (chunk) => {
          token += chunk;
        });
        tokenRes.on("end", () => {
          // 토큰으로 instance-id 조회
          const idReq = https.get(
            {
              hostname: "169.254.169.254",
              path: "/latest/meta-data/instance-id",
              headers: {
                "X-aws-ec2-metadata-token": token,
              },
              timeout: 1000,
            },
            (idRes) => {
              let id = "";
              idRes.on("data", (chunk) => {
                id += chunk;
              });
              idRes.on("end", () => {
                clearTimeout(timer);
                resolve(id.trim() || null);
              });
            }
          );
          idReq.on("error", () => {
            clearTimeout(timer);
            resolve(null);
          });
        });
      }
    );

    tokenReq.on("error", () => {
      clearTimeout(timer);
      resolve(null);
    });

    tokenReq.end();
  });
}
