import { Metadata } from "next";
import { ComparePageContent } from "@/components/compare/ComparePageContent";

export const metadata: Metadata = {
  title: "종목 비교",
  description:
    "LIV (LioView)에서 관심 종목의 PER, PBR, ROE를 나란히 비교해보세요. 같은 기준으로 보면 차이가 보입니다. 회원가입 없이 무료로 이용 가능합니다.",
  openGraph: {
    title: "종목 비교 | LIV (LioView)",
    description: "LIV (LioView)에서 관심 종목의 PER, PBR, ROE를 나란히 비교해보세요.",
  },
};

export default function ComparePage() {
  return <ComparePageContent />;
}
