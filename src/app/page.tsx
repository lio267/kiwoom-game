/**
 * 랜딩 페이지 (홈 `/`)
 *
 * LIV (LioView) - AI 기반 주식 인사이트 & 종목 비교 플랫폼
 *
 * 11가지 필수 요소 포함:
 * 1. SEO 친화적 URL 구조
 * 2. 로고 + Beta 배지 + Powered by Kiwoom API
 * 3. SEO 최적화 H1/H2
 * 4. Primary/Secondary CTA
 * 5. 사회적 증거 (통계)
 * 6. 미리보기 이미지
 * 7. 핵심 기능 6개
 * 8. 고객 후기 6개
 * 9. FAQ 7개
 * 10. Final CTA (감성 문구)
 * 11. 연락처 & 법적 정보
 */

import {
  HeroSection,
  FeatureGrid,
  UsageGuide,
  Testimonials,
  FAQSection,
  LandingFooter,
} from "@/components/landing";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <main className="flex-1 overflow-x-hidden">
        {/* Hero: H1/H2 + CTA + 통계 + 미리보기 */}
        <HeroSection />

        {/* 핵심 기능 6개 */}
        <FeatureGrid />

        {/* 주요 사용 안내 (3단계) */}
        <UsageGuide />

        {/* 고객 후기 6개 */}
        <Testimonials />

        {/* FAQ 7개 */}
        <section id="faq">
          <FAQSection />
        </section>
      </main>

      {/* Final CTA + Footer (법적 정보 포함) */}
      <LandingFooter />
    </div>
  );
}
