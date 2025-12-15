/**
 * 고객 후기 섹션
 * - 실제 사용자 톤으로 작성
 * - 4~6개 후기
 */

const testimonials = [
  {
    quote: "차트를 봐도 뭘 봐야 할지 몰랐는데, LIV는 지금 볼 것만 보여줘서 덜 불안해요.",
    author: "주식 6개월 차",
    role: "직장인",
    avatar: "K",
    color: "bg-indigo-500",
  },
  {
    quote: "매수·매도 안 정해줘서 오히려 믿음이 갔어요. 결정은 제가 하고 싶었거든요.",
    author: "투자 초보",
    role: "대학생",
    avatar: "S",
    color: "bg-emerald-500",
  },
  {
    quote: "PER, PBR 뭔지 몰라도 그냥 쓸 수 있어요. 옆에 설명이 다 있어서요.",
    author: "주식 입문 3개월",
    role: "프리랜서",
    avatar: "H",
    color: "bg-amber-500",
  },
  {
    quote: "종목 비교 기능이 진짜 좋아요. 같은 업종끼리 나란히 보니까 감이 와요.",
    author: "주식 1년 차",
    role: "자영업",
    avatar: "L",
    color: "bg-rose-500",
  },
  {
    quote: "외국인이 사는지 파는지 한눈에 보여서, 뉴스 찾아볼 필요가 줄었어요.",
    author: "투자 경험 2년",
    role: "회사원",
    avatar: "J",
    color: "bg-sky-500",
  },
  {
    quote: "가입 없이 바로 써볼 수 있어서 일단 써봤는데, 그냥 계속 쓰게 됐어요.",
    author: "주식 초보",
    role: "취준생",
    avatar: "M",
    color: "bg-violet-500",
  },
];

export function Testimonials() {
  return (
    <section className="bg-zinc-50/50 dark:bg-zinc-950/50">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:py-24">
        {/* 섹션 헤더 */}
        <div className="mb-16 text-center">
          <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
            사용자 후기
          </span>
          <h2 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-white sm:text-3xl">
            실제 사용자들의 이야기
          </h2>
          <p className="mt-3 text-zinc-600 dark:text-zinc-400">
            LIV를 먼저 경험한 분들의 솔직한 후기예요
          </p>
        </div>

        {/* 후기 그리드 */}
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 sm:p-6"
            >
              {/* 별점 */}
              <div className="mb-3 flex gap-1 sm:mb-4">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    className="h-3.5 w-3.5 text-amber-400 sm:h-4 sm:w-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>

              {/* 후기 내용 */}
              <p className="mb-5 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 sm:mb-6 sm:text-base">
                &ldquo;{testimonial.quote}&rdquo;
              </p>

              {/* 작성자 */}
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white sm:h-10 sm:w-10 sm:text-sm ${testimonial.color}`}
                >
                  {testimonial.avatar}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-900 dark:text-white">
                    {testimonial.author}
                  </p>
                  <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                    {testimonial.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
