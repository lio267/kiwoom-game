/**
 * 서버 Egress IP 확인용 디버그 엔드포인트
 *
 * 목적: 서버에서 외부로 나갈 때 사용되는 public IP 확인
 * - 키움에 등록된 EIP와 일치해야 8050 에러 해결
 * - IPv4/IPv6 여부 확인
 * - NAT Gateway vs Direct EIP 판별
 *
 * 보안: ENABLE_DEBUG_ENDPOINT=1 환경변수가 있을 때만 활성화
 */

import { NextResponse } from "next/server";
import dns from "dns";
import os from "os";

// Node.js runtime 강제 (Edge runtime 사용 금지)
export const runtime = "nodejs";

// 동적 라우트 (캐시 금지)
export const dynamic = "force-dynamic";

interface EgressInfo {
  timestamp: string;
  publicIp: string | null;
  publicIpSource: string;
  ipifyResponse: unknown;
  ifconfigResponse: string | null;
  serverInfo: {
    hostname: string;
    platform: string;
    arch: string;
    nodeVersion: string;
    runtime: string;
  };
  environment: {
    NODE_ENV: string | undefined;
    AWS_REGION: string | undefined;
    AWS_EXECUTION_ENV: string | undefined;
    HOSTNAME: string | undefined;
    VERCEL: string | undefined;
    VERCEL_REGION: string | undefined;
  };
  network: {
    interfaces: Record<string, { address: string; family: string; internal: boolean }[]>;
    kiwoomDnsLookup: {
      ipv4: string[];
      ipv6: string[];
      preferredFamily: string;
    } | null;
  };
  headers: {
    xForwardedFor: string | null;
    xRealIp: string | null;
    cfConnectingIp: string | null;
  };
  warnings: string[];
}

async function fetchPublicIpFromIpify(): Promise<{ ip: string | null; raw: unknown }> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const response = await fetch("https://api.ipify.org?format=json", {
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const data = await response.json();
    return { ip: data.ip || null, raw: data };
  } catch (error) {
    return { ip: null, raw: { error: String(error) } };
  }
}

async function fetchPublicIpFromIfconfig(): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const response = await fetch("https://ifconfig.me/ip", {
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const text = await response.text();
    return text.trim() || null;
  } catch {
    return null;
  }
}

async function lookupKiwoomDns(): Promise<{
  ipv4: string[];
  ipv6: string[];
  preferredFamily: string;
} | null> {
  try {
    const ipv4Results: string[] = [];
    const ipv6Results: string[] = [];

    // IPv4 lookup
    try {
      const ipv4 = await new Promise<string[]>((resolve, reject) => {
        dns.resolve4("api.kiwoom.com", (err, addresses) => {
          if (err) reject(err);
          else resolve(addresses);
        });
      });
      ipv4Results.push(...ipv4);
    } catch {
      // IPv4 lookup failed
    }

    // IPv6 lookup
    try {
      const ipv6 = await new Promise<string[]>((resolve, reject) => {
        dns.resolve6("api.kiwoom.com", (err, addresses) => {
          if (err) reject(err);
          else resolve(addresses);
        });
      });
      ipv6Results.push(...ipv6);
    } catch {
      // IPv6 lookup failed (normal if no AAAA record)
    }

    // Check preferred family
    let preferredFamily = "unknown";
    try {
      const result = await new Promise<{ address: string; family: number }>((resolve, reject) => {
        dns.lookup("api.kiwoom.com", (err, address, family) => {
          if (err) reject(err);
          else resolve({ address, family });
        });
      });
      preferredFamily = result.family === 4 ? "IPv4" : result.family === 6 ? "IPv6" : `unknown(${result.family})`;
    } catch {
      // lookup failed
    }

    return { ipv4: ipv4Results, ipv6: ipv6Results, preferredFamily };
  } catch {
    return null;
  }
}

function getNetworkInterfaces(): Record<string, { address: string; family: string; internal: boolean }[]> {
  const interfaces = os.networkInterfaces();
  const result: Record<string, { address: string; family: string; internal: boolean }[]> = {};

  for (const [name, addrs] of Object.entries(interfaces)) {
    if (addrs) {
      result[name] = addrs.map((addr) => ({
        address: addr.address,
        family: addr.family,
        internal: addr.internal,
      }));
    }
  }

  return result;
}

export async function GET(request: Request): Promise<NextResponse> {
  // 보안: 디버그 엔드포인트 활성화 여부 확인
  const debugEnabled =
    process.env.ENABLE_DEBUG_ENDPOINT === "1" ||
    process.env.NEXT_PUBLIC_DEBUG_CHART === "1" ||
    process.env.NODE_ENV === "development";

  if (!debugEnabled) {
    return NextResponse.json(
      { error: "Debug endpoint disabled", hint: "Set ENABLE_DEBUG_ENDPOINT=1" },
      { status: 404 }
    );
  }

  const warnings: string[] = [];

  // 1. Public IP 조회 (ipify)
  const ipifyResult = await fetchPublicIpFromIpify();

  // 2. Public IP 조회 (ifconfig.me - 백업)
  const ifconfigIp = await fetchPublicIpFromIfconfig();

  // 3. 최종 public IP 결정
  let publicIp = ipifyResult.ip;
  let publicIpSource = "ipify.org";

  if (!publicIp && ifconfigIp) {
    publicIp = ifconfigIp;
    publicIpSource = "ifconfig.me";
  }

  if (!publicIp) {
    warnings.push("Failed to determine public IP from external services");
  }

  // 4. 키움 DNS lookup
  const kiwoomDns = await lookupKiwoomDns();

  if (kiwoomDns?.preferredFamily === "IPv6") {
    warnings.push("CRITICAL: System prefers IPv6 for api.kiwoom.com - EIP is IPv4, this will cause 8050!");
  }

  if (kiwoomDns?.ipv6.length) {
    warnings.push(`api.kiwoom.com has IPv6 addresses (${kiwoomDns.ipv6.join(", ")}) - ensure IPv4 is forced`);
  }

  // 5. 헤더에서 IP 정보 추출
  const headers = new Headers(request.headers);
  const xForwardedFor = headers.get("x-forwarded-for");
  const xRealIp = headers.get("x-real-ip");
  const cfConnectingIp = headers.get("cf-connecting-ip");

  // 6. 환경 체크
  if (process.env.VERCEL) {
    warnings.push("Running on Vercel - egress IP is Vercel's, not your EIP");
  }

  // 7. 응답 구성
  const info: EgressInfo = {
    timestamp: new Date().toISOString(),
    publicIp,
    publicIpSource,
    ipifyResponse: ipifyResult.raw,
    ifconfigResponse: ifconfigIp,
    serverInfo: {
      hostname: os.hostname(),
      platform: os.platform(),
      arch: os.arch(),
      nodeVersion: process.version,
      runtime: "nodejs",
    },
    environment: {
      NODE_ENV: process.env.NODE_ENV,
      AWS_REGION: process.env.AWS_REGION,
      AWS_EXECUTION_ENV: process.env.AWS_EXECUTION_ENV,
      HOSTNAME: process.env.HOSTNAME,
      VERCEL: process.env.VERCEL,
      VERCEL_REGION: process.env.VERCEL_REGION,
    },
    network: {
      interfaces: getNetworkInterfaces(),
      kiwoomDnsLookup: kiwoomDns,
    },
    headers: {
      xForwardedFor,
      xRealIp,
      cfConnectingIp,
    },
    warnings,
  };

  console.log("[Debug/Egress] Server egress info:", JSON.stringify(info, null, 2));

  return NextResponse.json(info);
}
