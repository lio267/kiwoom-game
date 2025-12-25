"use client";

import { useEffect, useCallback } from "react";
import { createPortal } from "react-dom";

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "terms" | "privacy";
}

export function LegalModal({ isOpen, onClose, type }: LegalModalProps) {
  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, handleEscape]);

  if (!isOpen) return null;

  const content = type === "terms" ? <TermsContent /> : <PrivacyContent />;
  const title = type === "terms" ? "이용약관" : "개인정보처리방침";

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-zinc-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
            aria-label="닫기"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <p className="mb-4 text-xs text-zinc-500 dark:text-zinc-400">
            시행일: 2025년 12월 16일
          </p>
          {content}
        </div>

        {/* Footer */}
        <div className="border-t border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <button
            onClick={onClose}
            className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            확인
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

function TermsContent() {
  return (
    <div className="prose prose-sm prose-zinc max-w-none dark:prose-invert prose-headings:font-semibold prose-h2:text-base prose-h2:mt-6 prose-h2:mb-3 prose-p:text-zinc-600 dark:prose-p:text-zinc-400 prose-li:text-zinc-600 dark:prose-li:text-zinc-400">
      <p>
        본 약관은 LIV (LioView)(이하 &quot;서비스&quot;)가 제공하는 주식 정보
        서비스의 이용 조건 및 절차, 기타 필요한 사항을 규정함을 목적으로 합니다.
      </p>

      <h2>제1조 (서비스의 정의 및 성격)</h2>
      <ol className="list-decimal pl-4">
        <li>
          서비스는 국내 주식(코스피, 코스닥) 시장의 정보를 제공하는 웹 기반
          서비스입니다.
        </li>
        <li>
          서비스는 <strong>정보 제공 목적</strong>으로만 운영되며, 어떠한
          경우에도 투자 권유, 투자 추천, 투자 자문에 해당하지 않습니다.
        </li>
        <li>
          서비스에서 제공하는 모든 정보, 데이터, 분석 내용은 참고 자료일 뿐이며,
          특정 종목의 매수·매도를 권유하거나 추천하는 것이 아닙니다.
        </li>
        <li>현재 서비스는 베타(Beta) 버전으로 운영됩니다.</li>
      </ol>

      <h2>제2조 (이용 자격)</h2>
      <ol className="list-decimal pl-4">
        <li>서비스는 별도의 회원가입 없이 누구나 이용할 수 있습니다.</li>
        <li>
          일부 기능은 향후 로그인이 필요할 수 있으며, 이 경우 사전에 공지합니다.
        </li>
        <li>
          이용자는 본 약관에 동의한 것으로 간주되며, 동의하지 않는 경우 서비스
          이용을 중단해야 합니다.
        </li>
      </ol>

      <h2>제3조 (서비스의 제공 및 변경)</h2>
      <ol className="list-decimal pl-4">
        <li>
          서비스는 연중무휴 24시간 제공함을 원칙으로 하나, 시스템 점검 등의
          사유로 일시 중단될 수 있습니다.
        </li>
        <li>
          서비스는 운영상 필요한 경우 서비스의 전부 또는 일부를 변경하거나 중단할
          수 있습니다.
        </li>
        <li>서비스 내용의 변경 또는 중단 시 웹사이트를 통해 공지합니다.</li>
        <li>
          베타 서비스 특성상 기능의 추가, 수정, 삭제가 수시로 이루어질 수
          있습니다.
        </li>
      </ol>

      <h2>제4조 (데이터 및 정보의 정확성)</h2>
      <ol className="list-decimal pl-4">
        <li>
          서비스는 키움증권 Open API를 통해 실시간 또는 준실시간 데이터를
          제공합니다.
        </li>
        <li>
          데이터의 지연, 오류, 누락이 발생할 수 있으며, 서비스는 데이터의 정확성,
          완전성, 적시성을 보장하지 않습니다.
        </li>
        <li>
          이용자는 투자 결정 시 반드시 공인된 출처의 정보를 추가로 확인해야
          합니다.
        </li>
      </ol>

      <h2>제5조 (금지 행위)</h2>
      <p>이용자는 다음 행위를 하여서는 안 됩니다.</p>
      <ol className="list-decimal pl-4">
        <li>서비스를 이용하여 법령 또는 공서양속에 반하는 행위</li>
        <li>서비스의 정상적인 운영을 방해하는 행위</li>
        <li>
          자동화된 수단(봇, 크롤러 등)을 이용하여 과도한 트래픽을 발생시키는 행위
        </li>
        <li>
          서비스에서 제공하는 정보를 무단으로 복제, 배포, 상업적으로 이용하는
          행위
        </li>
        <li>타인의 권리를 침해하거나 명예를 훼손하는 행위</li>
      </ol>

      <h2>제6조 (책임의 제한)</h2>
      <ol className="list-decimal pl-4">
        <li>
          <strong>
            서비스에서 제공하는 정보를 기반으로 한 투자 판단 및 그에 따른 손익은
            전적으로 이용자 본인의 책임입니다.
          </strong>
        </li>
        <li>서비스는 이용자의 투자 결과에 대해 어떠한 법적 책임도 지지 않습니다.</li>
        <li>
          서비스는 천재지변, 시스템 장애, 데이터 제공업체의 문제 등 불가항력적
          사유로 인한 서비스 중단에 대해 책임을 지지 않습니다.
        </li>
        <li>
          무료로 제공되는 서비스의 이용과 관련하여 관련 법령에 명시되지 않은
          사항에 대해서는 책임을 지지 않습니다.
        </li>
      </ol>

      <h2>제7조 (지식재산권)</h2>
      <ol className="list-decimal pl-4">
        <li>
          서비스에 포함된 콘텐츠, 디자인, 로고, 소프트웨어 등에 대한 지식재산권은
          서비스 운영자에게 귀속됩니다.
        </li>
        <li>
          이용자는 서비스 운영자의 사전 동의 없이 이를 복제, 전송, 배포, 방송
          기타 방법으로 이용하거나 제3자에게 이용하게 할 수 없습니다.
        </li>
      </ol>

      <h2>제8조 (약관의 변경)</h2>
      <ol className="list-decimal pl-4">
        <li>
          서비스는 필요한 경우 관련 법령에 위배되지 않는 범위 내에서 본 약관을
          변경할 수 있습니다.
        </li>
        <li>
          약관이 변경되는 경우 시행일 7일 전에 웹사이트를 통해 공지합니다.
        </li>
        <li>
          변경된 약관의 시행일 이후에도 서비스를 계속 이용하는 경우 변경된 약관에
          동의한 것으로 간주합니다.
        </li>
      </ol>

      <h2>제9조 (준거법 및 관할)</h2>
      <ol className="list-decimal pl-4">
        <li>
          본 약관의 해석 및 서비스 이용에 관한 분쟁은 대한민국 법률을 따릅니다.
        </li>
        <li>
          서비스 이용과 관련하여 발생한 분쟁은 서울중앙지방법원을 제1심 관할
          법원으로 합니다.
        </li>
      </ol>

      <h2>제10조 (문의)</h2>
      <p>서비스 이용에 관한 문의는 아래로 연락해 주시기 바랍니다.</p>
      <ul className="list-disc pl-4">
        <li>이메일: gor9090@naver.com</li>
        <li>웹사이트: https://lioview.co.kr</li>
      </ul>
    </div>
  );
}

function PrivacyContent() {
  return (
    <div className="prose prose-sm prose-zinc max-w-none dark:prose-invert prose-headings:font-semibold prose-h2:text-base prose-h2:mt-6 prose-h2:mb-3 prose-h3:text-sm prose-h3:mt-4 prose-h3:mb-2 prose-p:text-zinc-600 dark:prose-p:text-zinc-400 prose-li:text-zinc-600 dark:prose-li:text-zinc-400">
      <p>
        LIV (LioView)(이하 &quot;서비스&quot;)는 개인정보보호법 등 관련 법령에
        따라 이용자의 개인정보를 보호하고, 이와 관련한 고충을 신속하게 처리하기
        위하여 다음과 같이 개인정보처리방침을 수립·공개합니다.
      </p>

      <h2>제1조 (개인정보의 처리 목적)</h2>
      <p>서비스는 다음의 목적을 위하여 개인정보를 처리합니다.</p>
      <ol className="list-decimal pl-4">
        <li>
          <strong>서비스 제공 및 운영</strong>: 웹사이트 접속 및 서비스 이용 환경
          제공
        </li>
        <li>
          <strong>서비스 개선</strong>: 이용 통계 분석, 서비스 품질 향상
        </li>
        <li>
          <strong>문의 응대</strong>: 이용자 문의에 대한 답변 및 처리
        </li>
      </ol>

      <h2>제2조 (수집하는 개인정보 항목)</h2>
      <h3>자동 수집 정보</h3>
      <p>서비스 이용 과정에서 다음 정보가 자동으로 생성·수집됩니다.</p>
      <ul className="list-disc pl-4">
        <li>접속 IP 주소 (보유: 3개월)</li>
        <li>쿠키(Cookie) (보유: 브라우저 설정에 따름)</li>
        <li>브라우저 정보 (보유: 3개월)</li>
        <li>이용 로그 (보유: 1년)</li>
      </ul>

      <h3>선택 수집 정보</h3>
      <ul className="list-disc pl-4">
        <li>이메일 주소 - 문의 접수 및 답변 (보유: 문의 처리 완료 후 1년)</li>
      </ul>
      <p className="text-xs text-zinc-500">
        ※ 서비스는 현재 회원가입 기능을 제공하지 않으며, 최소한의 정보만
        수집합니다.
      </p>

      <h2>제3조 (쿠키의 사용)</h2>
      <p>
        쿠키는 웹사이트가 이용자의 브라우저에 저장하는 작은 텍스트 파일로, 이용자의
        설정을 기억하고 서비스를 개선하는 데 사용됩니다.
      </p>
      <p>
        <strong>쿠키 거부 방법:</strong> 브라우저 설정에서 쿠키 저장을 거부할 수
        있습니다. 단, 쿠키를 거부하면 일부 서비스 이용에 제한이 있을 수 있습니다.
      </p>

      <h2>제4조 (Google Analytics 사용)</h2>
      <p>서비스는 이용 통계 분석을 위해 Google Analytics(GA4)를 사용합니다.</p>
      <ul className="list-disc pl-4">
        <li>수집 정보: 페이지 조회, 이용 시간, 접속 경로, 기기 정보 등</li>
        <li>수집 주체: Google LLC</li>
        <li>데이터 처리 위치: 미국</li>
      </ul>
      <p className="text-xs">
        Google Analytics 수집 거부:{" "}
        <a
          href="https://tools.google.com/dlpage/gaoptout"
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-600 hover:underline dark:text-indigo-400"
        >
          Opt-out Add-on 설치
        </a>
      </p>

      <h2>제5조 (개인정보의 제3자 제공)</h2>
      <p>
        서비스는 원칙적으로 이용자의 개인정보를 제3자에게 제공하지 않습니다. 다만,
        다음의 경우에는 예외로 합니다.
      </p>
      <ol className="list-decimal pl-4">
        <li>이용자가 사전에 동의한 경우</li>
        <li>법령에 의해 제공이 요구되는 경우</li>
        <li>서비스 제공을 위해 필요한 경우 (Google Analytics)</li>
      </ol>

      <h2>제6조 (개인정보의 보유 및 파기)</h2>
      <p>
        수집된 개인정보는 명시된 보유 기간 동안 보유하며, 기간 경과 후 지체 없이
        파기합니다. 전자적 파일은 복구 및 재생이 불가능한 기술적 방법으로
        삭제합니다.
      </p>

      <h2>제7조 (이용자의 권리)</h2>
      <p>이용자는 다음의 권리를 행사할 수 있습니다.</p>
      <ol className="list-decimal pl-4">
        <li>개인정보 열람 요청</li>
        <li>개인정보 삭제 요청</li>
        <li>처리 정지 요청</li>
      </ol>
      <p className="text-xs">
        권리 행사: gor9090@naver.com으로 문의 (요청일로부터 10일 이내 처리)
      </p>

      <h2>제8조 (개인정보 보호책임자)</h2>
      <p>개인정보 처리에 관한 문의: gor9090@naver.com</p>
      <p className="text-xs mt-2">
        개인정보 침해 신고: 개인정보침해신고센터 (privacy.kisa.or.kr / 118)
      </p>

      <h2>제9조 (방침의 변경)</h2>
      <p>
        본 개인정보처리방침은 관련 법령 및 서비스 정책의 변경에 따라 수정될 수
        있습니다. 변경 시 웹사이트를 통해 공지하며, 변경된 방침은 공지한 날로부터
        7일 후 시행됩니다.
      </p>
    </div>
  );
}
