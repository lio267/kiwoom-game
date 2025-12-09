import type { Metadata } from "next";
import { StockGuidePage } from "@/components/guide";

export const metadata: Metadata = {
  title: "주식 가이드 | Next Info",
  description:
    "초보 투자자를 위한 주식 용어, 밸류에이션 지표, 기술적 분석, ETF 기초를 한눈에 정리한 학습 가이드입니다.",
  openGraph: {
    title: "주식 가이드 | Next Info",
    description: "초보 투자자를 위한 핵심 주식 용어와 개념 정리",
  },
};

export default function StockGuideRoute() {
  return <StockGuidePage />;
}
