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
  title: "LIV - 나만의 시각으로 시장을 보다 | LioView",
  description: "키움증권 공식 API 기반의 실시간 주식 분석 플랫폼. 종목 분석부터 비교 인사이트까지, 한 곳에서 깔끔하게.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    apple: "/favicon.svg",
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
        <meta name="naver-site-verification" content="7987d58fa5a67156484d54f752a10de84d116a57" />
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
