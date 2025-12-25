import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: "LIV (LioView) 개인정보처리방침 - AI 기반 주식 인사이트 & 종목 비교 플랫폼",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-700">
              <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <span className="font-bold text-zinc-900 dark:text-white">LIV</span>
          </Link>
          <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
            홈으로
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">개인정보처리방침</h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">시행일: 2025년 12월 16일</p>

        <div className="prose prose-zinc mt-8 max-w-none dark:prose-invert prose-headings:font-semibold prose-h2:text-xl prose-h2:mt-8 prose-h2:mb-4 prose-p:text-zinc-600 dark:prose-p:text-zinc-400 prose-li:text-zinc-600 dark:prose-li:text-zinc-400">

          <p>LIV(이하 &quot;서비스&quot;)는 개인정보보호법 등 관련 법령에 따라 이용자의 개인정보를 보호하고, 이와 관련한 고충을 신속하게 처리하기 위하여 다음과 같이 개인정보처리방침을 수립·공개합니다.</p>

          <h2>제1조 (개인정보의 처리 목적)</h2>
          <p>서비스는 다음의 목적을 위하여 개인정보를 처리합니다.</p>
          <ol>
            <li><strong>서비스 제공 및 운영</strong>: 웹사이트 접속 및 서비스 이용 환경 제공</li>
            <li><strong>서비스 개선</strong>: 이용 통계 분석, 서비스 품질 향상</li>
            <li><strong>문의 응대</strong>: 이용자 문의에 대한 답변 및 처리</li>
          </ol>

          <h2>제2조 (수집하는 개인정보 항목 및 수집 방법)</h2>
          <h3>자동 수집 정보</h3>
          <p>서비스 이용 과정에서 다음 정보가 자동으로 생성·수집됩니다.</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2 text-left">수집 항목</th>
                <th className="py-2 text-left">수집 목적</th>
                <th className="py-2 text-left">보유 기간</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-2">접속 IP 주소</td>
                <td className="py-2">부정 이용 방지, 서비스 안정성 확보</td>
                <td className="py-2">3개월</td>
              </tr>
              <tr className="border-b">
                <td className="py-2">쿠키(Cookie)</td>
                <td className="py-2">이용자 설정 저장, 서비스 최적화</td>
                <td className="py-2">브라우저 설정에 따름</td>
              </tr>
              <tr className="border-b">
                <td className="py-2">브라우저 정보</td>
                <td className="py-2">서비스 호환성 개선</td>
                <td className="py-2">3개월</td>
              </tr>
              <tr className="border-b">
                <td className="py-2">이용 로그</td>
                <td className="py-2">서비스 이용 통계 분석</td>
                <td className="py-2">1년</td>
              </tr>
            </tbody>
          </table>

          <h3>선택 수집 정보</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2 text-left">수집 항목</th>
                <th className="py-2 text-left">수집 목적</th>
                <th className="py-2 text-left">보유 기간</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-2">이메일 주소</td>
                <td className="py-2">문의 접수 및 답변</td>
                <td className="py-2">문의 처리 완료 후 1년</td>
              </tr>
            </tbody>
          </table>
          <p className="text-sm text-zinc-500">※ 서비스는 현재 회원가입 기능을 제공하지 않으며, 최소한의 정보만 수집합니다.</p>

          <h2>제3조 (쿠키의 사용)</h2>
          <h3>쿠키란?</h3>
          <p>쿠키는 웹사이트가 이용자의 브라우저에 저장하는 작은 텍스트 파일로, 이용자의 설정을 기억하고 서비스를 개선하는 데 사용됩니다.</p>

          <h3>쿠키 사용 목적</h3>
          <ol>
            <li>이용자의 서비스 이용 환경 설정 저장</li>
            <li>서비스 이용 통계 수집 및 분석</li>
          </ol>

          <h3>쿠키 거부 방법</h3>
          <p>이용자는 브라우저 설정을 통해 쿠키 저장을 거부할 수 있습니다.</p>
          <ul>
            <li>Chrome: 설정 &gt; 개인정보 및 보안 &gt; 쿠키 및 기타 사이트 데이터</li>
            <li>Safari: 환경설정 &gt; 개인정보 보호</li>
            <li>Firefox: 설정 &gt; 개인정보 및 보안</li>
          </ul>
          <p className="text-sm text-zinc-500">※ 쿠키를 거부하면 일부 서비스 이용에 제한이 있을 수 있습니다.</p>

          <h2>제4조 (Google Analytics 사용)</h2>
          <p>서비스는 이용 통계 분석을 위해 Google Analytics(GA4)를 사용합니다.</p>
          <ol>
            <li><strong>수집 정보</strong>: 페이지 조회, 이용 시간, 접속 경로, 기기 정보 등</li>
            <li><strong>수집 주체</strong>: Google LLC</li>
            <li><strong>데이터 처리 위치</strong>: 미국</li>
            <li><strong>목적</strong>: 서비스 이용 현황 파악 및 개선</li>
          </ol>
          <p>Google Analytics는 쿠키를 사용하여 익명화된 형태로 데이터를 수집합니다. Google의 개인정보처리방침은 <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">https://policies.google.com/privacy</a>에서 확인할 수 있습니다.</p>
          <p><strong>Google Analytics 수집 거부 방법</strong>: Google Analytics Opt-out Browser Add-on 설치 (<a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">https://tools.google.com/dlpage/gaoptout</a>)</p>

          <h2>제5조 (개인정보의 제3자 제공)</h2>
          <p>서비스는 원칙적으로 이용자의 개인정보를 제3자에게 제공하지 않습니다. 다만, 다음의 경우에는 예외로 합니다.</p>
          <ol>
            <li>이용자가 사전에 동의한 경우</li>
            <li>법령에 의해 제공이 요구되는 경우</li>
            <li>서비스 제공을 위해 필요한 경우로서 제4조의 Google Analytics 이용</li>
          </ol>

          <h2>제6조 (개인정보의 보유 및 파기)</h2>
          <h3>보유 기간</h3>
          <p>수집된 개인정보는 제2조에 명시된 보유 기간 동안 보유하며, 기간 경과 후 지체 없이 파기합니다.</p>

          <h3>파기 방법</h3>
          <ol>
            <li>전자적 파일: 복구 및 재생이 불가능한 기술적 방법으로 삭제</li>
            <li>종이 문서: 분쇄 또는 소각</li>
          </ol>

          <h2>제7조 (이용자의 권리 및 행사 방법)</h2>
          <p>이용자는 다음의 권리를 행사할 수 있습니다.</p>
          <ol>
            <li><strong>개인정보 열람 요청</strong>: 서비스가 보유한 본인의 개인정보 열람</li>
            <li><strong>개인정보 삭제 요청</strong>: 수집된 개인정보의 삭제</li>
            <li><strong>처리 정지 요청</strong>: 개인정보 처리의 정지</li>
          </ol>

          <h3>권리 행사 방법</h3>
          <ul>
            <li>이메일: gor9090@naver.com</li>
            <li>요청 시 본인 확인 절차를 거친 후 처리합니다.</li>
            <li>요청일로부터 10일 이내에 조치하고 결과를 통지합니다.</li>
          </ul>

          <h2>제8조 (개인정보의 안전성 확보 조치)</h2>
          <p>서비스는 개인정보의 안전성 확보를 위해 다음의 조치를 취하고 있습니다.</p>
          <ol>
            <li>개인정보에 대한 접근 제한</li>
            <li>개인정보의 암호화</li>
            <li>보안 프로그램의 설치 및 갱신</li>
            <li>접속 기록의 보관 및 위·변조 방지</li>
          </ol>

          <h2>제9조 (개인정보 보호책임자)</h2>
          <p>서비스의 개인정보 처리에 관한 업무를 총괄하는 개인정보 보호책임자는 다음과 같습니다.</p>
          <ul>
            <li>이메일: gor9090@naver.com</li>
          </ul>
          <p>개인정보 침해에 대한 피해 구제, 상담 등이 필요한 경우 다음 기관에 문의할 수 있습니다.</p>
          <ul>
            <li>개인정보침해신고센터 (privacy.kisa.or.kr / 118)</li>
            <li>개인정보분쟁조정위원회 (kopico.go.kr / 1833-6972)</li>
            <li>대검찰청 사이버수사과 (spo.go.kr / 1301)</li>
            <li>경찰청 사이버수사국 (ecrm.police.go.kr / 182)</li>
          </ul>

          <h2>제10조 (개인정보처리방침의 변경)</h2>
          <p>본 개인정보처리방침은 관련 법령 및 서비스 정책의 변경에 따라 수정될 수 있습니다. 변경 시 웹사이트를 통해 공지하며, 변경된 방침은 공지한 날로부터 7일 후 시행됩니다.</p>

          <h2>제11조 (부칙)</h2>
          <p>본 개인정보처리방침은 2025년 12월 16일부터 시행됩니다.</p>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto max-w-4xl px-4 py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
          © 2025 LIV. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
