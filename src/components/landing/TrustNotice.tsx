/**
 * 신뢰/안내 섹션
 * - 테스트 단계 안내
 * - 데이터 성격 안내
 * - 면책 조항
 */

const notices = [
  {
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 15.3m14.8 0l.9.225a4.5 4.5 0 01.9.45m-15.6 0l-.9.225a4.5 4.5 0 00-.9.45m17.4 0a48.574 48.574 0 00-9.9-.075m-9.9.075A48.573 48.573 0 0112 16.5a48.573 48.573 0 019.9-.075m-9.9 0v-5.723" />
      </svg>
    ),
    title: "테스트 버전",
    description: "현재 소수 사용자 대상 테스트 단계로 운영 중입니다. 일부 기능이 변경될 수 있습니다.",
  },
  {
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
      </svg>
    ),
    title: "데이터 안내",
    description: "실시간 시세는 약간의 지연이 있을 수 있으며, 일부 데모/모의 데이터가 포함될 수 있습니다.",
  },
  {
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
      </svg>
    ),
    title: "투자 책임",
    description: "본 서비스는 정보 제공 목적이며, 투자 판단과 그에 따른 책임은 사용자에게 있습니다.",
  },
];

export function TrustNotice() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
      <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-6 dark:border-amber-900/50 dark:from-amber-900/20 dark:to-orange-900/20 sm:p-8">
        {/* 헤더 */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
            이용 안내
          </h2>
        </div>

        {/* 안내 항목 */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {notices.map((notice) => (
            <div
              key={notice.title}
              className="flex gap-3 rounded-xl bg-white/60 p-4 dark:bg-zinc-800/40"
            >
              <div className="shrink-0 text-amber-600 dark:text-amber-400">
                {notice.icon}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                  {notice.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {notice.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
