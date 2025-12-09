/**
 * 랜딩 페이지 (홈 `/`)
 *
 * 구성:
 * - HeroSection: 핵심 가치 제안 + 메인/보조 CTA + UI 미리보기
 * - FeatureGrid: 5가지 핵심 기능 소개
 * - HowItWorks: 3-step 시작 가이드 (초보 친화)
 * - TrustNotice: 테스트 단계/데이터 성격/면책 안내
 * - LandingFooter: 하단 CTA + 프로젝트 정보
 *
 * 로그인 처리 (옵션 1 선택):
 * - 기존 NaverLoginButton 제거
 * - Hero 섹션에 "테스트 버전 운영 중" 배지로 대체
 * - 백엔드/DB/인증 연동 없이 프론트만 올리는 구조 유지
 */

import {
  HeroSection,
  FeatureGrid,
  HowItWorks,
  TrustNotice,
  LandingFooter,
} from "@/components/landing";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* 메인 콘텐츠 */}
      <main className="flex-1">
        {/* Hero: 핵심 가치 + CTA + UI 미리보기 */}
        <HeroSection />

        {/* 핵심 기능 5개 소개 */}
        <FeatureGrid />

        {/* 3-step 시작 가이드 */}
        <HowItWorks />

        {/* 신뢰/안내 섹션 */}
        <TrustNotice />
      </main>

      {/* Footer: 하단 CTA + 프로젝트 정보 */}
      <LandingFooter />
    </div>
  );
}
