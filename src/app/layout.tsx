import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ReactQueryProvider from "@/lib/provider/react-query-provider";
import TokenProvider from "@/lib/provider/token-provider";
import { AuthSessionProvider } from "@/lib/provider/session-provider";
import { Toaster } from "sonner";
import { SiteHeader } from "@/components/layout/SiteHeader";

const geistSans = Geist({
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
});

export const metadata = {
  title: "Kiwoom Stock Viewer",
  description: "Kiwoom REST + WebSocket stock viewer",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-zinc-50 text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-50`}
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
