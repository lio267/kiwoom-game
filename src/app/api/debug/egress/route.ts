/**
 * 서버 Egress IP 확인용 디버그 엔드포인트
 *
 * 목적: 서버에서 외부로 나갈 때 사용되는 public IP 확인
 * - 키움에 등록된 EIP와 일치해야 8050 에러 해결
 * - IPv4/IPv6 여부 확인
 * - NAT Gateway vs Direct EIP 판별
 * - 다중 소스 비교로 불일치 감지
 *
 * 보안: ENABLE_DEBUG_ENDPOINT=1 환경변수가 있을 때만 활성화
 */

import { NextResponse } from "next/server";
import dns from "dns";
import os from "os";
import {
  getPublicIpFromAllSources,
  getServerInstanceInfo,
  getAwsInstanceId,
  type IpLookupResult,
} from "@/lib/net/public-egress-ip";

// Node.js runtime 강제 (Edge runtime 사용 금지)
export const runtime = "nodejs";

// 동적 라우트 (캐시 금지)
export const dynamic = "force-dynamic";

interface EgressInfo {
  timestamp: string;
  // Primary egress IP (첫 번째 성공한 소스)
  publicIp: string | null;
  publicIpSource: string | null;
  // 각 소스별 결과
  ipSources: IpLookupResult[];
  ipMismatch: boolean;
  // 서버 인스턴스 정보
  serverInfo: {
    hostname: string;
    platform: string;
    arch: string;
    nodeVersion: string;
    runtime: string;
    pid: number;
    uptime: number;
  };
  // AWS 정보
  aws: {
    instanceId: string | null;
    region: string | undefined;
    executionEnv: string | undefined;
  };
  // 환경변수
  environment: {
    NODE_ENV: string | undefined;
    HOSTNAME: string | undefined;
    VERCEL: string | undefined;
    VERCEL_REGION: string | undefined;
  };
  // 네트워크 정보
  network: {
    interfaces: Record<
      string,
      { address: string; family: string; internal: boolean }[]
    >;
    kiwoomDnsLookup: {
      ipv4: string[];
      ipv6: string[];
      preferredFamily: string;
    } | null;
  };
  // 요청 헤더에서 추출한 IP 정보
  headers: {
    xForwardedFor: string | null;
    xRealIp: string | null;
    cfConnectingIp: string | null;
  };
  // 경고 및 진단 안내
  warnings: string[];
  diagnosticHints: string[];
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
      const result = await new Promise<{ address: string; family: number }>(
        (resolve, reject) => {
          dns.lookup("api.kiwoom.com", (err, address, family) => {
            if (err) reject(err);
            else resolve({ address, family });
          });
        }
      );
      preferredFamily =
        result.family === 4
          ? "IPv4"
          : result.family === 6
            ? "IPv6"
            : `unknown(${result.family})`;
    } catch {
      // lookup failed
    }

    return { ipv4: ipv4Results, ipv6: ipv6Results, preferredFamily };
  } catch {
    return null;
  }
}

function getNetworkInterfaces(): Record<
  string,
  { address: string; family: string; internal: boolean }[]
> {
  const interfaces = os.networkInterfaces();
  const result: Record<
    string,
    { address: string; family: string; internal: boolean }[]
  > = {};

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
  const diagnosticHints: string[] = [];

  // 1. 모든 소스에서 Public IP 조회 (IPv4 강제)
  const ipInfo = await getPublicIpFromAllSources();
  warnings.push(...ipInfo.warnings);

  // IP 불일치 시 추가 진단 안내
  if (ipInfo.mismatch) {
    diagnosticHints.push(
      "IP mismatch detected! This may indicate multiple NAT paths or load balancer issues."
    );
    diagnosticHints.push(
      "Run on EC2: curl -4 https://api.ipify.org && curl -4 https://ifconfig.me/ip"
    );
    diagnosticHints.push(
      "Compare with this response to identify routing inconsistencies."
    );
  }

  // 2. 서버 인스턴스 정보
  const serverInfo = getServerInstanceInfo();

  // 3. AWS Instance ID 조회
  const instanceId = await getAwsInstanceId();

  // 4. 키움 DNS lookup
  const kiwoomDns = await lookupKiwoomDns();

  if (kiwoomDns?.preferredFamily === "IPv6") {
    warnings.push(
      "CRITICAL: System prefers IPv6 for api.kiwoom.com - EIP is IPv4, this will cause 8050!"
    );
  }

  if (kiwoomDns?.ipv6.length) {
    warnings.push(
      `api.kiwoom.com has IPv6 addresses (${kiwoomDns.ipv6.join(", ")}) - ensure IPv4 is forced`
    );
  }

  // 5. 헤더에서 IP 정보 추출
  const headers = new Headers(request.headers);
  const xForwardedFor = headers.get("x-forwarded-for");
  const xRealIp = headers.get("x-real-ip");
  const cfConnectingIp = headers.get("cf-connecting-ip");

  // 6. 환경 체크
  if (process.env.VERCEL) {
    warnings.push("Running on Vercel - egress IP is Vercel's, not your EIP");
    diagnosticHints.push(
      "Vercel does not support fixed egress IP. Consider EC2, ECS, or a proxy server."
    );
  }

  // 7. Public IP가 없으면 진단 안내
  if (!ipInfo.publicIp) {
    diagnosticHints.push(
      "Could not determine public IP. Check network connectivity and firewall rules."
    );
    diagnosticHints.push("Run on EC2: curl -4 https://api.ipify.org");
  }

  // 8. 키움 등록 IP와 비교 안내
  diagnosticHints.push(
    `Verify this publicIp (${ipInfo.publicIp || "unknown"}) matches the IP registered in Kiwoom Developer Center.`
  );
  diagnosticHints.push(
    "If using NAT Gateway, register the NAT Gateway's EIP, not the EC2 instance's EIP."
  );

  // 9. 응답 구성
  const info: EgressInfo = {
    timestamp: new Date().toISOString(),
    publicIp: ipInfo.publicIp,
    publicIpSource: ipInfo.source,
    ipSources: ipInfo.allResults,
    ipMismatch: ipInfo.mismatch,
    serverInfo: {
      hostname: serverInfo.hostname,
      platform: serverInfo.platform,
      arch: serverInfo.arch,
      nodeVersion: serverInfo.nodeVersion,
      runtime: "nodejs",
      pid: serverInfo.pid,
      uptime: serverInfo.uptime,
    },
    aws: {
      instanceId,
      region: process.env.AWS_REGION,
      executionEnv: process.env.AWS_EXECUTION_ENV,
    },
    environment: {
      NODE_ENV: process.env.NODE_ENV,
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
    diagnosticHints,
  };

  console.log(
    JSON.stringify({
      _type: "debug_egress",
      ...info,
    })
  );

  return NextResponse.json(info);
}
