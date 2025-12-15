import { Metadata } from "next";

type Props = {
  params: Promise<{ code: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;

  return {
    title: `${code} 주가·분석`,
    description: `LIV (LioView)에서 ${code} 종목의 실시간 시세, 차트, AI 인사이트를 확인하세요. 회원가입 없이 무료로 이용 가능합니다.`,
    openGraph: {
      title: `${code} 주가·분석 | LIV (LioView)`,
      description: `LIV (LioView) - ${code} 종목의 실시간 시세와 AI 분석을 확인하세요.`,
    },
  };
}

export default function StockDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
