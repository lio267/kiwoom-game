import { Metadata } from "next";

export const metadata: Metadata = {
  title: "MY 종목",
  description:
    "LIV (LioView)의 MY 종목 기능으로 관심 종목을 모아 흐름만 빠르게 파악하세요. 복잡한 숫자 대신 이해되는 문장으로 정리해드립니다.",
  openGraph: {
    title: "MY 종목 | LIV (LioView)",
    description: "LIV (LioView) - 관심 종목의 실시간 시세와 AI 인사이트를 한눈에 확인하세요.",
  },
};

export default function StocksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
