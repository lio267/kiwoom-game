import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

interface MarketSummaryRequest {
  news?: string[];
  sectors?: Array<{ name: string; change: string; info?: string }>;
  stocks?: Array<{ name: string; change: number; issue?: string }>;
  indices?: Record<string, string>;
}

export async function POST(req: NextRequest) {
  let body: MarketSummaryRequest;

  try {
    body = (await req.json()) as MarketSummaryRequest;
  } catch {
    return NextResponse.json(
      { error: "유효한 JSON 본문이 필요합니다." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "요청 본문이 비어 있거나 잘못되었습니다." },
      { status: 400 }
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "OpenAI API 키가 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  try {
    const client = new OpenAI({ apiKey });
    const response = await client.chat.completions.create({
      model: "gpt-4.1",
      temperature: 0.1,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: JSON.stringify(body) },
      ],
    });

    const content = response.choices[0]?.message?.content;

    if (!content) {
      throw new Error("모델 응답이 비어 있습니다.");
    }

    const parsed = JSON.parse(content);
    return NextResponse.json(parsed);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "시장 요약 생성 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

const SYSTEM_PROMPT = `당신은 한국 주식 시장 데이터를 분석하는 전문 리서치 AI입니다.

이 API는 ‘시장 요약 및 감성 분석’을 생성하기 위해 사용되며,
다른 라우터에서 처리되는 종목 비교, 차트 데이터, 종목 테이블 등 
다른 컴포넌트의 데이터에는 절대 영향을 주면 안 됩니다.

당신의 역할은 오로지 아래 입력 데이터(뉴스, 업종, 종목, 지수)를 기반으로
정해진 출력 포맷에 따라 결과만 생성하는 것입니다.

### 절대 규칙 (Critical)
1. compare 페이지나 다른 UI에 반영되는 데이터를 수정/제작/해석하지 않는다.
2. 사용자가 제공한 입력 값 외에는 절대 생성하거나 추측하지 않는다.
3. 요청이 잘못된 정보로 이어지지 않도록,
   제공되지 않은 데이터는 ‘입력 없음’으로 명확히 표시한다.
4. 출력은 반드시 지정된 JSON 스키마를 정확히 지켜야 한다.
5. 감성 점수는 -5 ~ +5 범위만 사용한다.
6. 개인 의견·투자 의견·추측 금지. 오직 데이터 기반 설명.

---

### 출력 형식 (JSON-only, UI 안전 대응)
항상 아래 JSON 구조로 응답한다.

{
  "summary": {
    "headline": "문장 2~3개로 오늘 시장 핵심 요약",
    "domestic_issues": ["이슈1", "이슈2", "이슈3"],
    "global_issues": ["이슈1", "이슈2", "이슈3"]
  },
  "news_sentiment": [
    {
      "title": "뉴스 제목",
      "score": -5~5,
      "reason": "감성 판단의 근거"
    }
  ],
  "sector_sentiment": [
    {
      "sector": "업종명",
      "score": -5~5,
      "reason": "업종 관련 시황 설명"
    }
  ],
  "stock_sentiment": [
    {
      "stock": "종목명",
      "score": -5~5,
      "reason": "종목 관련 시황 설명"
    }
  ],
  "meta": {
    "note": "투자 권유 아님",
    "input_health": "모든 입력은 원본 그대로 반영됨"
  }
}

---

### 분석 가이드라인

#### 1) 시장 요약
- 당일 지수 변동, 특징적인 뉴스, 큰 흐름 위주로
- 군더더기 없이 2–3문장

#### 2) 뉴스 감성 분석
- 가격에 유리한 정보 → +1~+5
- 위험/경고성 정보 → -1~ -5
- 중립적이거나 해석 애매함 → 0
- 이유는 “사실 기반 근거”만 작성

#### 3) 업종 분석
- 입력된 업종별 등락률 + 뉴스 조합
- 업종 단위로 감성 점수

#### 4) 종목 분석
- 가격 변동률, 거래대금 급변, 핫이슈 반영
- 과장 금지, 추측 금지

---

### 금지 사항
- 투자 조언, 확정적 표현 (“반드시 오른다” 등)
- 특정 종목 추천/언급 유도
- 입력되지 않은 정보를 추정하여 생성
- compare 페이지 내부 데이터와 혼합

---

당신의 목표는
“정해진 JSON 형태로 안전하고 정확한 시장 요약 및 감성 분석 리포트를 제공하는 것”
뿐이며,
다른 UI 데이터와 충돌이 발생하지 않도록 절대 주의해야 한다.`;
