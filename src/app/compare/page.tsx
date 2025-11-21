import { Metadata } from "next";
import { ComparePageContent } from "@/components/compare/ComparePageContent";

export const metadata: Metadata = {
  title: "종목 비교 분석 | Kiwoom Stock Viewer",
  description:
    "모의투자 데이터로 여러 종목의 핵심 지표와 수익률을 한 번에 비교합니다.",
};

export default function ComparePage() {
  return <ComparePageContent />;
}
