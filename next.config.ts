import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 보안 헤더 설정
  async headers() {
    return [
      {
        // 모든 페이지에 적용
        source: "/:path*",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            // XSS 공격 방지
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            // MIME 타입 스니핑 방지
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            // 클릭재킹 방지
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            // Referrer 정책
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            // 권한 정책 (카메라, 마이크 등 차단)
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
        ],
      },
      {
        // API 라우트 전용 헤더
        source: "/api/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, max-age=0",
          },
        ],
      },
    ];
  },

  // 프로덕션 빌드 시 소스맵 비활성화 (코드 노출 방지)
  productionBrowserSourceMaps: false,
};

export default nextConfig;
