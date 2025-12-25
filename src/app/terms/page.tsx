import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "이용약관",
  description: "LIV (LioView) 서비스 이용약관 - AI 기반 주식 인사이트 & 종목 비교 플랫폼",
};

export default function TermsPage() {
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
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">이용약관</h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">시행일: 2025년 12월 16일</p>

        <div className="prose prose-zinc mt-8 max-w-none dark:prose-invert prose-headings:font-semibold prose-h2:text-xl prose-h2:mt-8 prose-h2:mb-4 prose-p:text-zinc-600 dark:prose-p:text-zinc-400 prose-li:text-zinc-600 dark:prose-li:text-zinc-400">

          <h2>제1조 (목적)</h2>
          <p>본 약관은 LIV(이하 &quot;서비스&quot;)가 제공하는 주식 정보 서비스의 이용 조건 및 절차, 기타 필요한 사항을 규정함을 목적으로 합니다.</p>

          <h2>제2조 (서비스의 정의 및 성격)</h2>
          <ol>
            <li>서비스는 국내 주식(코스피, 코스닥) 시장의 정보를 제공하는 웹 기반 서비스입니다.</li>
            <li>서비스는 <strong>정보 제공 목적</strong>으로만 운영되며, 어떠한 경우에도 투자 권유, 투자 추천, 투자 자문에 해당하지 않습니다.</li>
            <li>서비스에서 제공하는 모든 정보, 데이터, 분석 내용은 참고 자료일 뿐이며, 특정 종목의 매수·매도를 권유하거나 추천하는 것이 아닙니다.</li>
            <li>현재 서비스는 베타(Beta) 버전으로 운영됩니다.</li>
          </ol>

          <h2>제3조 (이용 자격)</h2>
          <ol>
            <li>서비스는 별도의 회원가입 없이 누구나 이용할 수 있습니다.</li>
            <li>일부 기능은 향후 로그인이 필요할 수 있으며, 이 경우 사전에 공지합니다.</li>
            <li>이용자는 본 약관에 동의한 것으로 간주되며, 동의하지 않는 경우 서비스 이용을 중단해야 합니다.</li>
          </ol>

          <h2>제4조 (서비스의 제공 및 변경)</h2>
          <ol>
            <li>서비스는 연중무휴 24시간 제공함을 원칙으로 하나, 시스템 점검 등의 사유로 일시 중단될 수 있습니다.</li>
            <li>서비스는 운영상 필요한 경우 서비스의 전부 또는 일부를 변경하거나 중단할 수 있습니다.</li>
            <li>서비스 내용의 변경 또는 중단 시 웹사이트를 통해 공지합니다.</li>
            <li>베타 서비스 특성상 기능의 추가, 수정, 삭제가 수시로 이루어질 수 있습니다.</li>
          </ol>

          <h2>제5조 (데이터 및 정보의 정확성)</h2>
          <ol>
            <li>서비스는 키움증권 Open API를 통해 실시간 또는 준실시간 데이터를 제공합니다.</li>
            <li>데이터의 지연, 오류, 누락이 발생할 수 있으며, 서비스는 데이터의 정확성, 완전성, 적시성을 보장하지 않습니다.</li>
            <li>이용자는 투자 결정 시 반드시 공인된 출처의 정보를 추가로 확인해야 합니다.</li>
          </ol>

          <h2>제6조 (금지 행위)</h2>
          <p>이용자는 다음 행위를 하여서는 안 됩니다.</p>
          <ol>
            <li>서비스를 이용하여 법령 또는 공서양속에 반하는 행위</li>
            <li>서비스의 정상적인 운영을 방해하는 행위</li>
            <li>자동화된 수단(봇, 크롤러 등)을 이용하여 과도한 트래픽을 발생시키는 행위</li>
            <li>서비스에서 제공하는 정보를 무단으로 복제, 배포, 상업적으로 이용하는 행위</li>
            <li>타인의 권리를 침해하거나 명예를 훼손하는 행위</li>
            <li>기타 불법적이거나 부당한 행위</li>
          </ol>

          <h2>제7조 (책임의 제한)</h2>
          <ol>
            <li><strong>서비스에서 제공하는 정보를 기반으로 한 투자 판단 및 그에 따른 손익은 전적으로 이용자 본인의 책임입니다.</strong></li>
            <li>서비스는 이용자의 투자 결과에 대해 어떠한 법적 책임도 지지 않습니다.</li>
            <li>서비스는 천재지변, 시스템 장애, 데이터 제공업체의 문제 등 불가항력적 사유로 인한 서비스 중단에 대해 책임을 지지 않습니다.</li>
            <li>서비스는 이용자가 서비스 이용 과정에서 얻은 정보로 인해 발생한 손해에 대해 책임을 지지 않습니다.</li>
            <li>무료로 제공되는 서비스의 이용과 관련하여 개인정보보호법 등 관련 법령에 명시되지 않은 사항에 대해서는 책임을 지지 않습니다.</li>
          </ol>

          <h2>제8조 (지식재산권)</h2>
          <ol>
            <li>서비스에 포함된 콘텐츠, 디자인, 로고, 소프트웨어 등에 대한 지식재산권은 서비스 운영자에게 귀속됩니다.</li>
            <li>이용자는 서비스 운영자의 사전 동의 없이 이를 복제, 전송, 배포, 방송 기타 방법으로 이용하거나 제3자에게 이용하게 할 수 없습니다.</li>
          </ol>

          <h2>제9조 (약관의 변경)</h2>
          <ol>
            <li>서비스는 필요한 경우 관련 법령에 위배되지 않는 범위 내에서 본 약관을 변경할 수 있습니다.</li>
            <li>약관이 변경되는 경우 시행일 7일 전에 웹사이트를 통해 공지합니다.</li>
            <li>변경된 약관의 시행일 이후에도 서비스를 계속 이용하는 경우 변경된 약관에 동의한 것으로 간주합니다.</li>
          </ol>

          <h2>제10조 (준거법 및 관할)</h2>
          <ol>
            <li>본 약관의 해석 및 서비스 이용에 관한 분쟁은 대한민국 법률을 따릅니다.</li>
            <li>서비스 이용과 관련하여 발생한 분쟁은 서울중앙지방법원을 제1심 관할 법원으로 합니다.</li>
          </ol>

          <h2>제11조 (문의)</h2>
          <p>서비스 이용에 관한 문의는 아래로 연락해 주시기 바랍니다.</p>
          <ul>
            <li>이메일: gor9090@naver.com</li>
            <li>웹사이트: https://lioview.co.kr</li>
          </ul>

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
