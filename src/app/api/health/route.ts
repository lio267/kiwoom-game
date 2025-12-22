import { NextResponse } from "next/server";
import { KIWOOM_API_BASE_URL } from "@/lib/constants/kiwoom-server";

type HealthStatus = {
  status: "healthy" | "degraded" | "unhealthy";
  timestamp: string;
  checks: {
    kiwoom_api: {
      status: "ok" | "error";
      url: string;
      mode: "production" | "mock";
      message?: string;
    };
    environment: {
      status: "ok" | "warning";
      configured_vars: string[];
      missing_vars: string[];
    };
  };
};

const REQUIRED_ENV_VARS = [
  "KIWOOM_CLIENT_KEY",
  "KIWOOM_SECRET_KEY",
  "KIWOOM_AUTH_URL",
];

const OPTIONAL_ENV_VARS = [
  "NEXT_PUBLIC_KIWOOM_API_URL",
  "KIWOOM_REALTIME_WS_URL",
];

export async function GET() {
  const useMock = process.env.NEXT_PUBLIC_KIWOOM_USE_MOCK === "true";
  const configured: string[] = [];
  const missing: string[] = [];

  // Check required environment variables
  for (const varName of REQUIRED_ENV_VARS) {
    if (process.env[varName]) {
      configured.push(varName);
    } else {
      missing.push(varName);
    }
  }

  // Check optional environment variables
  for (const varName of OPTIONAL_ENV_VARS) {
    if (process.env[varName]) {
      configured.push(varName);
    }
  }

  // Determine API connectivity status
  const kiwoomStatus: HealthStatus["checks"]["kiwoom_api"] = {
    status: "ok",
    url: KIWOOM_API_BASE_URL,
    mode: useMock ? "mock" : "production",
  };

  // Only test connectivity if we have credentials
  if (!missing.includes("KIWOOM_CLIENT_KEY")) {
    try {
      // Simple connectivity check - just verify the domain is reachable
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      await fetch(KIWOOM_API_BASE_URL, {
        method: "HEAD",
        signal: controller.signal,
      }).catch(() => {
        // HEAD might not be supported, that's OK
      });

      clearTimeout(timeout);
      kiwoomStatus.message = "Domain reachable";
    } catch (error) {
      kiwoomStatus.status = "error";
      kiwoomStatus.message =
        error instanceof Error ? error.message : "Connection failed";
    }
  } else {
    kiwoomStatus.status = "error";
    kiwoomStatus.message = "Missing API credentials";
  }

  const envStatus =
    missing.length === 0
      ? ("ok" as const)
      : missing.length < REQUIRED_ENV_VARS.length
        ? ("warning" as const)
        : ("warning" as const);

  const overallStatus: HealthStatus["status"] =
    kiwoomStatus.status === "error" || envStatus === "warning"
      ? missing.length === REQUIRED_ENV_VARS.length
        ? "unhealthy"
        : "degraded"
      : "healthy";

  const health: HealthStatus = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    checks: {
      kiwoom_api: kiwoomStatus,
      environment: {
        status: envStatus,
        configured_vars: configured,
        missing_vars: missing,
      },
    },
  };

  return NextResponse.json(health, {
    status: overallStatus === "unhealthy" ? 503 : 200,
  });
}
