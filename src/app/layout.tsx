import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import ReactQueryProvider from "@/lib/provider/react-query-provider";
import TokenProvider from "@/lib/provider/token-provider";
import { AuthSessionProvider } from "@/lib/provider/session-provider";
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
    default: "LIV - 나만의 시각으로 시장을 보다",
    template: "%s | LIV",
  },
  description:
    "키움증권 API 기반 실시간 주식 정보, AI 차트 분석, 종목 비교 서비스. 코스피/코스닥 전 종목의 실시간 시세와 차트를 확인하세요.",
  keywords: [
    "주식",
    "코스피",
    "코스닥",
    "키움증권",
    "실시간 시세",
    "차트 분석",
    "AI 투자",
    "종목 비교",
  ],
  authors: [{ name: "LIV" }],
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: "/favicon.svg",
  },
  openGraph: {
    title: "LIV - 나만의 시각으로 시장을 보다",
    description: "키움증권 API 기반 실시간 주식 정보, AI 차트 분석 서비스",
    url: "https://lioview.co.kr",
    siteName: "LIV",
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LIV - 나만의 시각으로 시장을 보다",
    description: "키움증권 API 기반 실시간 주식 정보, AI 차트 분석 서비스",
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    naver: "7987d58fa5a67156484d54f752a10de84d116a57",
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
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-slate-50 text-slate-900 antialiased dark:bg-zinc-950 dark:text-zinc-50`}
        suppressHydrationWarning
      >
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
      </body>
    </html>
  );
}
