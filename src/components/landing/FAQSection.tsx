"use client";

import { useState } from "react";

/**
 * FAQ 섹션
 * - 아코디언 스타일
 * - 짧고 안심시키는 답변
 */

const faqs = [
  {
    question: "LIV는 투자 추천 서비스인가요?",
    answer:
      "아니요. LIV는 투자를 권유하거나 종목을 추천하지 않아요. 데이터를 정리해서 보여드릴 뿐, 판단은 언제나 사용자 본인의 몫이에요.",
  },
  {
    question: "데이터는 어디서 가져오나요?",
    answer:
      "키움증권 공식 Open API에서 실시간으로 가져와요. 시장이 열린 동안 계속 업데이트되는 신뢰할 수 있는 데이터예요.",
  },
  {
    question: "초보자도 사용할 수 있나요?",
    answer:
      "물론이에요. 어려운 용어 옆에는 항상 쉬운 설명이 있고, 복잡한 숫자는 이해하기 쉬운 문장으로 바꿔드려요. 주식 처음 시작하시는 분들을 위해 만들었어요.",
  },
  {
    question: "회원가입이 필요한가요?",
    answer:
      "기본 기능은 가입 없이 바로 사용할 수 있어요. MY 종목 저장 같은 일부 기능만 로그인이 필요해요.",
  },
  {
    question: "AI 인사이트는 어떻게 만들어지나요?",
    answer:
      "시세, 수급, 거래량 등의 데이터를 분석해서 사람이 읽기 쉬운 문장으로 정리해요. '이것을 사세요'가 아니라 '지금 이런 흐름이에요'라고 알려드려요.",
  },
  {
    question: "해외주식도 지원하나요?",
    answer:
      "현재는 국내 주식(코스피, 코스닥)만 지원해요. 해외주식은 추후 업데이트 예정이에요.",
  },
  {
    question: "무료인가요?",
    answer:
      "네, 무료예요. 현재 Beta 기간 동안 모든 기능을 무료로 이용할 수 있어요.",
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="bg-white dark:bg-zinc-900">
      <div className="mx-auto max-w-3xl px-4 py-20 sm:py-24">
        {/* 섹션 헤더 */}
        <div className="mb-12 text-center">
          <span className="inline-flex items-center rounded-full bg-sky-100 px-3 py-1 text-xs font-medium text-sky-700 dark:bg-sky-900/50 dark:text-sky-300">
            자주 묻는 질문
          </span>
          <h2 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-white sm:text-3xl">
            궁금한 점이 있으신가요?
          </h2>
        </div>

        {/* FAQ 리스트 */}
        <div className="space-y-2 sm:space-y-3">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-xl border border-zinc-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900"
            >
              {/* 질문 */}
              <button
                onClick={() => toggleFAQ(index)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50 sm:px-6 sm:py-4"
              >
                <span className="min-w-0 text-sm font-medium text-zinc-900 dark:text-white sm:text-base">
                  {faq.question}
                </span>
                <svg
                  className={`h-5 w-5 shrink-0 text-zinc-500 transition-transform ${
                    openIndex === index ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {/* 답변 */}
              <div
                className={`overflow-hidden transition-all duration-300 ${
                  openIndex === index ? "max-h-96" : "max-h-0"
                }`}
              >
                <div className="border-t border-zinc-100 bg-zinc-50/50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-800/30 sm:px-6 sm:py-4">
                  <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-sm">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 추가 문의 */}
        <div className="mt-10 text-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            더 궁금한 점이 있으신가요?{" "}
            <span className="font-medium text-zinc-600 dark:text-zinc-400">
              contact@liv.ai
            </span>
            로 문의해주세요 <span className="text-zinc-400 dark:text-zinc-500">(준비 중)</span>
          </p>
        </div>
      </div>
    </section>
  );
}
