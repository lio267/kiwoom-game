import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ReactQueryProvider from "@/lib/provider/react-query-provider";
import TokenProvider from "@/lib/provider/token-provider";
import { Toaster } from "sonner";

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
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50`}
      >
        <ReactQueryProvider>
          <TokenProvider>
            {children}
            <Toaster richColors position="top-center" />
          </TokenProvider>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
