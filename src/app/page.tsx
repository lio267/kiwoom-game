import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NaverLoginButton } from "@/components/auth/NaverLoginButton";

const featureCards = [
  {
    title: "종목 검색·차트",
    description:
      "코스피/코스닥 전체 종목을 빠르게 찾고, 상세 정보와 다중 차트를 한 화면에서 확인하세요.",
    href: "/stocks",
  },
  {
    title: "종목 비교 분석",
    description:
      "선택한 여러 종목의 수익률과 재무 지표를 정규화된 차트 및 표로 한눈에 비교하세요.",
    href: "/compare",
  },
  {
    title: "실시간 시세 스트리밍",
    description:
      "웹소켓 기반 실시간 체결/호가 스트림을 위한 구조를 확보하고, 고빈도 데이터에 대비하세요.",
    href: "/realtime",
  },
  {
    title: "환경 설정",
    description:
      "차트 타입, 데이터 보존 기간, 실시간 스트림 정책 등을 한 곳에서 제어할 수 있도록 준비되어 있습니다.",
    href: "/settings",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-12">
      <section className="rounded-3xl border bg-white p-10 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm uppercase tracking-wide text-zinc-500">
          Kiwoom Trading Workspace
        </p>
        <h1 className="mt-4 text-4xl font-bold leading-tight text-zinc-950 dark:text-zinc-50">
          종목 분석부터 실시간 체결까지,
          <br />
          하나의 확장형 플랫폼으로.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-zinc-600 dark:text-zinc-300">
          REST + WebSocket 아키텍처를 모두 고려한 Next.js 기반 템플릿입니다. 기존에
          만들어둔 종목 조회 화면은 `/stocks` 페이지에 정착시키고, 실시간 기능은
          `/realtime`에서 바로 확장할 수 있습니다.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Button asChild size="lg">
            <Link href="/stocks">종목 조회 바로가기</Link>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <Link href="/compare">종목 비교 분석</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/realtime">실시간 시세 보기</Link>
          </Button>
        </div>
        <div className="mt-6 max-w-sm">
          <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
            Next Info 접속을 위해 로그인하세요
          </p>
          <NaverLoginButton className="mt-2" />
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {featureCards.map((feature) => (
          <article
            key={feature.title}
            className="rounded-2xl border border-dashed border-zinc-200 bg-white/60 p-6 dark:border-zinc-800 dark:bg-zinc-900/60"
          >
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              {feature.title}
            </h2>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300">
              {feature.description}
            </p>
            <Button asChild className="mt-6 w-full justify-center">
              <Link href={feature.href}>살펴보기</Link>
            </Button>
          </article>
        ))}
      </section>
    </div>
  );
}
