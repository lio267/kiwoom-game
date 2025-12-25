import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import ReactQueryProvider from "@/lib/provider/react-query-provider";
import TokenProvider from "@/lib/provider/token-provider";
import { AuthSessionProvider } from "@/lib/provider/session-provider";
import { ThemeProvider } from "@/lib/provider/theme-provider";
import { Toaster } from "sonner";
import { SiteHeader } from "@/components/layout/SiteHeader";

const GA_TRACKING_ID = "G-G173MDSHBR";

const geistSans = Geist({
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
});

export const metadata = {
  title: {
    default: "LIV (LioView) - AI 주식 인사이트 & 종목 비교 플랫폼",
    template: "%s | LIV (LioView)",
  },
  description:
    "LIV (LioView)는 AI 기반 주식 인사이트와 종목 비교 기능을 제공하는 무료 플랫폼입니다. 회원가입 없이 실시간 시세, 수급 흐름, PER·PBR 비교까지 한눈에 확인하세요.",
  keywords: [
    "LIV",
    "LioView",
    "리브",
    "리오뷰",
    "주식",
    "코스피",
    "코스닥",
    "키움증권",
    "실시간 시세",
    "AI 주식",
    "종목 비교",
    "주식 인사이트",
  ],
  authors: [{ name: "LIV (LioView)" }],
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "LIV (LioView) - AI 주식 인사이트 & 종목 비교",
    description: "복잡한 숫자 대신 이해되는 문장으로. 회원가입 없이 무료로 시작하세요.",
    url: "https://lioview.co.kr",
    siteName: "LIV (LioView)",
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LIV (LioView) - AI 주식 인사이트 & 종목 비교",
    description: "복잡한 숫자 대신 이해되는 문장으로. 회원가입 없이 무료로 시작하세요.",
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    naver: "7987d58fa5a67156484d54f752a10de84d116a57",
  },
  alternates: {
    canonical: "https://lioview.co.kr",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_TRACKING_ID}');
          `}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "LIV (LioView)",
              alternateName: ["LIV", "LioView", "리브", "리오뷰"],
              url: "https://lioview.co.kr",
              description: "AI 기반 주식 인사이트 & 종목 비교 플랫폼",
            }),
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-background text-foreground antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider>
          <ReactQueryProvider>
            <AuthSessionProvider>
              <TokenProvider>
                <div className="flex min-h-screen flex-col">
                  <SiteHeader />
                  <main className="flex-1">{children}</main>
                </div>
                <Toaster richColors position="top-center" />
              </TokenProvider>
            </AuthSessionProvider>
          </ReactQueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
