/**
 * 주식 가이드 정적 데이터
 *
 * 초보 투자자를 위한 교육용 콘텐츠
 * 투자 조언이 아닌 교육 목적의 정보입니다.
 */

export type GuideCategory =
  | "기초 용어"
  | "밸류에이션"
  | "기술적 지표"
  | "거래량 분석"
  | "주문/거래"
  | "ETF"
  | "세금/수수료"
  | "투자 경고/리스크"
  | "주식 이벤트"
  | "투자 속어";

/**
 * 구조화된 예시 타입
 * 핵심 숫자/상황을 눈에 띄게 강조
 */
export type GuideExample = {
  /** 예시 레이블 (예: "예시", "숫자로 보기", "한 줄 예시") */
  label?: string;
  /** 가장 크게 보여줄 핵심 숫자/문장 */
  highlight: string;
  /** 1~3줄 설명 */
  description: string;
};

/**
 * 탭 상단 요약 예시 타입
 */
export type QuickExample = {
  id: string;
  /** 예: "국내 주식 매매" */
  title: string;
  /** 예: "100만원 매매 시" */
  subtitle: string;
  /** 예: "총 비용 약 ○○원" */
  highlight: string;
  /** 예: "수수료 + 거래세 기준 대략적인 예시예요." */
  footer?: string;
};

export type GuideItem = {
  id: string;
  category: GuideCategory;
  tag: string;
  title: string;
  oneLiner: string;
  bullets: [string, string, string];
  /** 구조화된 예시 (눈에 띄는 하이라이트 박스) */
  example?: GuideExample;
};

export type GuideSection = {
  id: string;
  category: GuideCategory;
  title: string;
  description: string;
  items: GuideItem[];
};

// 기초 용어 섹션
const basicTerms: GuideItem[] = [
  {
    id: "opening-price",
    category: "기초 용어",
    tag: "용어",
    title: "시가",
    oneLiner: "장이 열릴 때 형성되는 첫 거래 가격",
    bullets: [
      "주식시장 개장 시 최초로 체결된 가격이에요",
      "전일 종가, 해외 시장 동향 등이 반영돼요",
      "전일 종가와의 차이를 '갭(Gap)'이라고 해요",
    ],
    example: {
      label: "상황 예시",
      highlight: "어제 종가 50,000원 → 오늘 시가 52,000원",
      description: "전일보다 2,000원 높게 시작하면 '갭 상승'이라고 불러요. 호재 뉴스가 있을 때 자주 나타나요.",
    },
  },
  {
    id: "closing-price",
    category: "기초 용어",
    tag: "용어",
    title: "종가",
    oneLiner: "장이 마감될 때의 최종 거래 가격",
    bullets: [
      "그날 주가의 최종 평가라고 볼 수 있어요",
      "다음 날 시가의 기준이 되어 중요해요",
      "차트 분석 시 주로 종가를 기준으로 해요",
    ],
    example: {
      label: "핵심 포인트",
      highlight: "종가 = 그날의 최종 성적표",
      description: "대부분의 기술적 지표(이동평균선, RSI 등)는 종가를 기준으로 계산해요.",
    },
  },
  {
    id: "high-low-price",
    category: "기초 용어",
    tag: "용어",
    title: "고가 / 저가",
    oneLiner: "하루 중 가장 높았던 가격과 낮았던 가격",
    bullets: [
      "고가는 당일 거래 중 최고가를 의미해요",
      "저가는 당일 거래 중 최저가를 의미해요",
      "고가-저가 차이로 변동성을 가늠할 수 있어요",
    ],
    example: {
      label: "변동성 예시",
      highlight: "고가 55,000원 - 저가 50,000원 = 5,000원 변동",
      description: "하루 변동폭이 10%면 상당히 큰 움직임이에요. 변동성이 클수록 리스크도 커요.",
    },
  },
  {
    id: "volume",
    category: "기초 용어",
    tag: "용어",
    title: "거래량",
    oneLiner: "일정 기간 동안 거래된 주식의 총 수량",
    bullets: [
      "매수·매도가 얼마나 활발한지 보여줘요",
      "거래량이 늘면 관심이 높아졌다는 신호예요",
      "가격 변동과 함께 보면 추세 판단에 도움돼요",
    ],
    example: {
      label: "신호 해석",
      highlight: "주가 상승 + 거래량 2배 증가",
      description: "평소보다 거래량이 크게 늘면서 오르면 강한 상승 신호로 해석해요.",
    },
  },
  {
    id: "market-cap",
    category: "기초 용어",
    tag: "용어",
    title: "시가총액",
    oneLiner: "주가 × 발행 주식 수 = 기업의 시장 가치",
    bullets: [
      "기업의 '몸값'을 나타내는 대표 지표예요",
      "시가총액이 큰 기업일수록 지수 영향력이 커요",
      "같은 업종 내 기업 규모 비교에 활용해요",
    ],
    example: {
      label: "계산 예시",
      highlight: "주가 5만원 × 1억 주 = 시총 5조원",
      description: "삼성전자는 시총 약 400조원으로 국내 1위, 코스피 지수에 가장 큰 영향을 줘요.",
    },
  },
  {
    id: "volatility",
    category: "기초 용어",
    tag: "용어",
    title: "변동성",
    oneLiner: "주가가 얼마나 크게 오르내리는지의 정도",
    bullets: [
      "변동성이 크면 수익 기회도, 손실 위험도 커요",
      "안정적인 투자를 원하면 변동성 낮은 종목을 선호해요",
      "시장 불안 시 전반적인 변동성이 높아져요",
    ],
    example: {
      label: "비교 예시",
      highlight: "대형주 ±2~3% vs 테마주 ±10~20%",
      description: "삼성전자 같은 대형주는 하루 2~3% 움직이지만, 테마주는 10% 이상 출렁이기도 해요.",
    },
  },
  {
    id: "dividend",
    category: "기초 용어",
    tag: "용어",
    title: "배당금",
    oneLiner: "기업이 이익의 일부를 주주에게 나눠주는 돈",
    bullets: [
      "보통 1년에 1~4회 지급하는 기업이 많아요",
      "배당수익률 = 주당 배당금 ÷ 주가 × 100",
      "배당을 꾸준히 주는 기업을 '배당주'라고 해요",
    ],
    example: {
      label: "수익률 계산",
      highlight: "배당금 2,000원 ÷ 주가 50,000원 = 4%",
      description: "연 4% 배당수익률이면 은행 예금보다 높은 편이에요. 배당주 투자의 매력이죠.",
    },
  },
];

// 밸류에이션 지표 섹션
const valuationMetrics: GuideItem[] = [
  {
    id: "per",
    category: "밸류에이션",
    tag: "지표",
    title: "PER",
    oneLiner: "주가가 이익 대비 비싼지 보는 대표 지표",
    bullets: [
      "PER = 주가 ÷ 주당순이익(EPS)",
      "낮을수록 '상대적으로' 저평가 가능성이 있어요",
      "업종과 성장성에 따라 적정 기준이 달라요",
    ],
    example: {
      label: "숫자로 이해하기",
      highlight: "PER 10배 = 투자금 회수에 10년",
      description: "주가 10만원, EPS 1만원이면 PER 10배. 지금 이익 수준이 유지된다면 투자금 회수에 10년 걸린다는 의미예요.",
    },
  },
  {
    id: "pbr",
    category: "밸류에이션",
    tag: "지표",
    title: "PBR",
    oneLiner: "주가가 자산가치 대비 비싼지 보는 지표",
    bullets: [
      "PBR = 주가 ÷ 주당순자산(BPS)",
      "1 미만이면 자산가치보다 낮게 거래되는 셈이에요",
      "자산이 중요한 금융·제조업에서 자주 활용해요",
    ],
    example: {
      label: "숫자로 이해하기",
      highlight: "PBR 0.8 = 자산의 80% 가격에 거래",
      description: "회사 청산 시 받을 수 있는 자산 가치보다 20% 싸게 살 수 있다는 의미예요.",
    },
  },
  {
    id: "psr",
    category: "밸류에이션",
    tag: "지표",
    title: "PSR",
    oneLiner: "주가가 매출 대비 비싼지 보는 지표",
    bullets: [
      "PSR = 시가총액 ÷ 연간 매출액",
      "아직 이익이 없는 성장 기업 평가에 유용해요",
      "같은 업종 내 기업 비교 시 활용해요",
    ],
    example: {
      label: "적용 예시",
      highlight: "시총 1조 ÷ 매출 5천억 = PSR 2배",
      description: "매출이 빠르게 성장하는 스타트업 평가에 많이 써요. 적자여도 평가가 가능하거든요.",
    },
  },
  {
    id: "roe",
    category: "밸류에이션",
    tag: "지표",
    title: "ROE",
    oneLiner: "주주 돈으로 얼마나 효율적으로 벌었는지",
    bullets: [
      "ROE = 순이익 ÷ 자기자본 × 100",
      "높을수록 자본 활용 효율이 좋다는 뜻이에요",
      "업종 평균과 비교해서 판단하는 게 좋아요",
    ],
    example: {
      label: "효율성 비교",
      highlight: "ROE 15% = 100원으로 15원 수익",
      description: "ROE 15%면 주주가 맡긴 자본 100원당 15원을 벌어들인 거예요. 10% 이상이면 양호한 편이에요.",
    },
  },
  {
    id: "eps",
    category: "밸류에이션",
    tag: "지표",
    title: "EPS",
    oneLiner: "주식 한 주가 벌어들인 순이익",
    bullets: [
      "EPS = 순이익 ÷ 발행 주식 수",
      "EPS가 꾸준히 증가하면 성장하는 기업이에요",
      "PER 계산의 기본이 되는 중요한 지표예요",
    ],
    example: {
      label: "계산 예시",
      highlight: "순이익 1,000억 ÷ 1억 주 = EPS 1,000원",
      description: "주식 1주가 1년에 1,000원을 벌어들인 셈이에요. EPS가 매년 늘면 좋은 신호예요.",
    },
  },
];

// 기술적 지표 섹션
const technicalIndicators: GuideItem[] = [
  {
    id: "moving-average",
    category: "기술적 지표",
    tag: "차트",
    title: "이동평균선",
    oneLiner: "일정 기간 주가 평균을 선으로 이은 추세 지표",
    bullets: [
      "5/20/60/120일선이 자주 활용돼요",
      "단기선이 장기선을 넘으면 추세 전환 신호로 해석해요",
      "이동평균선이 지지선·저항선 역할을 하기도 해요",
    ],
    example: {
      label: "추세 해석",
      highlight: "20일선 위 = 단기 상승 추세",
      description: "주가가 20일 이동평균선 위에서 움직이면 단기 상승 추세로 봐요. 아래로 내려오면 조정 신호예요.",
    },
  },
  {
    id: "golden-dead-cross",
    category: "기술적 지표",
    tag: "차트",
    title: "골든크로스 / 데드크로스",
    oneLiner: "이동평균선 교차로 추세 전환을 판단하는 신호",
    bullets: [
      "골든크로스: 단기선이 장기선을 위로 돌파 (상승 신호)",
      "데드크로스: 단기선이 장기선을 아래로 돌파 (하락 신호)",
      "후행 지표라서 이미 추세가 시작된 후 나타나요",
    ],
    example: {
      label: "신호 예시",
      highlight: "5일선 ↗ 20일선 돌파 = 골든크로스",
      description: "단기 이동평균선이 장기선을 위로 뚫으면 상승 추세 전환 신호예요.",
    },
  },
  {
    id: "rsi",
    category: "기술적 지표",
    tag: "차트",
    title: "RSI",
    oneLiner: "과매수·과매도 상태를 0~100으로 보여주는 지표",
    bullets: [
      "70 이상이면 과매수(너무 올랐을 수 있음)",
      "30 이하이면 과매도(너무 떨어졌을 수 있음)",
      "추세와 함께 봐야 더 정확하게 해석할 수 있어요",
    ],
    example: {
      label: "상황 해석",
      highlight: "RSI 80 = 단기 과열, 조정 가능성",
      description: "RSI가 70을 넘으면 과매수 구간이에요. 곧 쉬어갈 수 있으니 추격 매수는 주의해요.",
    },
  },
  {
    id: "macd",
    category: "기술적 지표",
    tag: "차트",
    title: "MACD",
    oneLiner: "두 이동평균선 차이로 추세와 모멘텀을 파악",
    bullets: [
      "MACD선이 신호선을 상향 돌파하면 매수 신호",
      "MACD선이 신호선을 하향 돌파하면 매도 신호",
      "0선 위/아래로 상승·하락 국면을 판단해요",
    ],
    example: {
      label: "신호 해석",
      highlight: "MACD선 ↗ 신호선 = 상승 모멘텀",
      description: "MACD 히스토그램이 커지면 추세의 힘이 강해지는 거예요. 작아지면 힘이 빠지는 신호예요.",
    },
  },
  {
    id: "bollinger-bands",
    category: "기술적 지표",
    tag: "차트",
    title: "볼린저밴드",
    oneLiner: "주가의 변동 범위를 밴드로 표시한 지표",
    bullets: [
      "중심선(20일 평균)과 상·하단 밴드로 구성돼요",
      "밴드 상단 근처면 고점, 하단 근처면 저점 가능성",
      "밴드 폭이 좁아지면 큰 움직임 전조일 수 있어요",
    ],
    example: {
      label: "활용 예시",
      highlight: "하단 밴드 터치 = 반등 기대 구간",
      description: "주가가 하단 밴드에 닿으면 과매도 구간으로 반등을 기대하기도 해요.",
    },
  },
];

// 거래량 분석 섹션 - 거래량으로 매매 타이밍 잡는 법
const volumeAnalysis: GuideItem[] = [
  {
    id: "volume-basics",
    category: "거래량 분석",
    tag: "개념",
    title: "거래량이란?",
    oneLiner: "일정 기간 동안 거래된 주식의 총 수량으로, 시장 참여자들의 관심과 활동을 보여줘요",
    bullets: [
      "거래량 = 매수량 + 매도량 (쌍방 거래가 이뤄져야 카운트)",
      "거래량이 많으면 그 가격대에서 합의가 많이 이뤄졌다는 뜻이에요",
      "가격보다 거래량이 먼저 움직인다는 '거래량 선행 법칙'이 있어요",
    ],
    example: {
      label: "핵심 원리",
      highlight: "주가는 속일 수 있어도, 거래량은 속이기 어렵다",
      description: "작전 세력도 대량의 거래량을 만들려면 실제 자금이 필요해서 거래량 분석이 중요해요.",
    },
  },
  {
    id: "volume-price-relationship",
    category: "거래량 분석",
    tag: "신호",
    title: "가격과 거래량의 관계",
    oneLiner: "가격 상승 시 거래량이 함께 늘어야 '진짜 상승'이에요",
    bullets: [
      "상승 + 거래량 증가 = 강한 상승세 (매수세 유입)",
      "상승 + 거래량 감소 = 상승 피로, 조정 가능성",
      "하락 + 거래량 증가 = 패닉셀, 추가 하락 가능성",
    ],
    example: {
      label: "조합 해석",
      highlight: "주가 ↑ + 거래량 ↑ = 좋은 신호",
      description: "많은 사람이 더 높은 가격에도 기꺼이 사겠다는 의미예요. 반대로 거래량 없는 상승은 의심해야 해요.",
    },
  },
  {
    id: "volume-surge-signal",
    category: "거래량 분석",
    tag: "매매",
    title: "거래량 급증 시 매매 타이밍",
    oneLiner: "평소 거래량의 2~3배 이상 터지면 추세 전환 신호일 수 있어요",
    bullets: [
      "바닥권 거래량 급증 + 양봉 = 세력 매집 가능성, 관심 종목에 등록",
      "고점권 거래량 급증 + 음봉 = 물량 소화 중, 차익실현 고려",
      "횡보 후 거래량 급증 = 방향성 결정 임박, 추세 따라가기",
    ],
    example: {
      label: "매매 힌트",
      highlight: "20일 평균 거래량의 3배 이상 = 이상 신호",
      description: "갑자기 거래량이 폭발하면 '무슨 일이 생겼구나' 하고 원인을 찾아봐야 해요.",
    },
  },
  {
    id: "volume-divergence",
    category: "거래량 분석",
    tag: "고급",
    title: "거래량 다이버전스",
    oneLiner: "주가는 오르는데 거래량이 줄면 상승 동력이 약해지는 신호예요",
    bullets: [
      "주가 신고가 + 거래량 감소 = 고점 주의 (상승 다이버전스)",
      "주가 신저가 + 거래량 감소 = 바닥 근처 (하락 다이버전스)",
      "RSI나 MACD 다이버전스와 함께 보면 더 정확해요",
    ],
    example: {
      label: "위험 신호",
      highlight: "주가 ↑↑ but 거래량 ↓ = 연료 떨어지는 중",
      description: "마치 차가 오르막을 오르는데 연료가 줄어드는 것과 같아요. 언제 멈출지 주의하세요.",
    },
  },
  {
    id: "volume-illusion",
    category: "거래량 분석",
    tag: "함정",
    title: "거래량 착시 - 초보자 함정",
    oneLiner: "거래량이 많다고 무조건 좋은 건 아니에요. 맥락을 봐야 해요",
    bullets: [
      "고점에서 거래량 폭발 = 세력이 물량 넘기는 중 (개미 유입)",
      "뉴스 후 거래량 급증 = 이미 정보가 반영된 후, 추격매수 위험",
      "시간외 거래량 = 정규장보다 해석이 어려움, 과신 금지",
    ],
    example: {
      label: "초보 실수",
      highlight: "\"거래량 폭발! 지금 안 사면 손해!\" → 대부분 고점",
      description: "거래량이 터진 날 추격 매수하면 물리기 쉬워요. 조정 후 재상승 시 진입이 안전해요.",
    },
  },
  {
    id: "volume-moving-average",
    category: "거래량 분석",
    tag: "기법",
    title: "거래량 이동평균선 활용",
    oneLiner: "거래량에도 이동평균선을 그려서 평균 대비 수준을 판단해요",
    bullets: [
      "거래량 > 20일 평균 = 평소보다 관심 증가",
      "거래량 < 20일 평균 = 관망세, 방향성 탐색 중",
      "거래량 이평선 돌파 + 가격 상승 = 매수 신호로 해석",
    ],
    example: {
      label: "활용법",
      highlight: "오늘 거래량 50만주 vs 20일 평균 20만주 = 2.5배",
      description: "평균 대비 몇 배인지 보면 '얼마나 특별한 날인지' 객관적으로 알 수 있어요.",
    },
  },
  {
    id: "volume-obv",
    category: "거래량 분석",
    tag: "지표",
    title: "OBV (거래량 누적 지표)",
    oneLiner: "거래량의 방향성을 누적해서 자금 흐름을 파악하는 지표예요",
    bullets: [
      "주가 상승일: 해당 거래량을 더함 / 하락일: 해당 거래량을 뺌",
      "OBV 상승 + 주가 횡보 = 세력 매집 가능성",
      "OBV 하락 + 주가 횡보 = 세력 매도 가능성",
    ],
    example: {
      label: "세력 탐지",
      highlight: "주가는 조용한데 OBV가 꾸준히 상승 = 누군가 모으는 중",
      description: "눈에 띄지 않게 매집하는 세력을 OBV로 포착할 수 있어요.",
    },
  },
  {
    id: "ai-volume-analysis",
    category: "거래량 분석",
    tag: "AI",
    title: "AI가 거래량을 분석하는 방식",
    oneLiner: "AI는 거래량 패턴을 수백 개 데이터와 비교해 매수 신호를 판단해요",
    bullets: [
      "과거 유사 패턴 비교: 비슷한 거래량 패턴 후 주가가 어떻게 움직였는지 분석",
      "이상치 탐지: 평소와 다른 거래량 급변을 자동 감지",
      "복합 신호 통합: 거래량 + 가격 + 기술지표를 종합 판단",
    ],
    example: {
      label: "AI 활용",
      highlight: "AI: \"최근 5일 거래량 패턴이 상승 전조와 83% 유사\"",
      description: "사람이 놓치기 쉬운 미세한 패턴도 AI는 과거 데이터와 비교해 발견해요.",
    },
  },
];

// 주문/거래 방식 섹션
const tradingMethods: GuideItem[] = [
  {
    id: "market-order",
    category: "주문/거래",
    tag: "주문",
    title: "시장가 주문",
    oneLiner: "현재 가격으로 즉시 체결되는 주문 방식",
    bullets: [
      "빨리 사거나 팔고 싶을 때 사용해요",
      "원하는 가격보다 불리하게 체결될 수 있어요",
      "거래량이 적은 종목에서는 주의가 필요해요",
    ],
    example: {
      label: "주문 예시",
      highlight: "시장가 매수 10주 → 현재 호가에 즉시 체결",
      description: "가격보다 속도가 중요할 때 사용해요. 급등/급락 중엔 예상보다 불리한 가격에 체결될 수 있어요.",
    },
  },
  {
    id: "limit-order",
    category: "주문/거래",
    tag: "주문",
    title: "지정가 주문",
    oneLiner: "내가 정한 가격에만 거래되도록 하는 주문",
    bullets: [
      "원하는 가격에 거래할 수 있다는 장점이 있어요",
      "시장 가격이 안 오면 체결이 안 될 수 있어요",
      "매수는 현재가 이하, 매도는 현재가 이상으로 걸어요",
    ],
    example: {
      label: "주문 예시",
      highlight: "10,000원 지정가 매수 → 10,000원 이하에서만 체결",
      description: "현재가 10,500원인데 10,000원에 사고 싶으면 지정가 주문을 걸어두면 돼요.",
    },
  },
  {
    id: "trading-hours",
    category: "주문/거래",
    tag: "시간",
    title: "정규장 / 시간외 거래",
    oneLiner: "정규 거래 시간과 그 외 시간의 거래 방식",
    bullets: [
      "정규장: 평일 9:00~15:30 (대부분의 거래)",
      "장전/장후 시간외: 종가 기준으로 거래 가능",
      "시간외 단일가: 16:00~18:00 (±10% 범위)",
    ],
    example: {
      label: "시간 정리",
      highlight: "정규장 9:00~15:30 / 시간외 16:00~18:00",
      description: "장 마감 후에도 시간외 거래로 매매할 수 있어요. 단, 정규장보다 거래량이 적어요.",
    },
  },
  {
    id: "buy-sell-pressure",
    category: "주문/거래",
    tag: "수급",
    title: "매수세 / 매도세",
    oneLiner: "사려는 힘과 팔려는 힘의 균형 상태",
    bullets: [
      "매수세가 강하면 주가가 오르는 압력이 생겨요",
      "매도세가 강하면 주가가 내리는 압력이 생겨요",
      "호가창에서 매수·매도 물량으로 확인할 수 있어요",
    ],
    example: {
      label: "호가창 해석",
      highlight: "매수 잔량 50만주 vs 매도 잔량 10만주",
      description: "매수 잔량이 매도보다 훨씬 많으면 매수세가 강한 거예요. 주가 상승 압력이 있다는 신호예요.",
    },
  },
  {
    id: "short-selling",
    category: "주문/거래",
    tag: "거래",
    title: "공매도",
    oneLiner: "주식을 빌려서 먼저 팔고 나중에 사서 갚는 거래",
    bullets: [
      "주가 하락을 예상할 때 수익을 내는 전략이에요",
      "주가가 오르면 오히려 손실이 발생해요",
      "개인 투자자는 접근이 제한적이에요",
    ],
    example: {
      label: "수익 구조",
      highlight: "10,000원에 팔고 → 8,000원에 사서 갚으면 2,000원 수익",
      description: "빌려서 비쌀 때 팔고, 싸졌을 때 사서 갚는 거예요. 예상과 반대로 오르면 손실이에요.",
    },
  },
];

// ETF 섹션
const etfBasics: GuideItem[] = [
  {
    id: "etf-definition",
    category: "ETF",
    tag: "ETF",
    title: "ETF란?",
    oneLiner: "여러 종목을 한 바구니에 담아 주식처럼 거래하는 펀드",
    bullets: [
      "특정 지수(코스피200 등)를 따라가도록 설계돼요",
      "펀드의 분산투자 + 주식의 편리한 거래성을 결합했어요",
      "한 종목으로 여러 종목에 투자하는 효과가 있어요",
    ],
    example: {
      label: "분산 효과",
      highlight: "KODEX 200 1주 = 200개 종목에 분산 투자",
      description: "삼성전자, SK하이닉스 등 200개 대형주를 한 번에 담을 수 있어요.",
    },
  },
  {
    id: "etf-advantages",
    category: "ETF",
    tag: "ETF",
    title: "ETF의 장점",
    oneLiner: "낮은 비용으로 분산투자가 가능한 효율적 상품",
    bullets: [
      "일반 펀드보다 운용 보수가 저렴해요",
      "실시간으로 사고팔 수 있어 유동성이 좋아요",
      "소액으로도 다양한 종목에 분산투자할 수 있어요",
    ],
    example: {
      label: "비용 비교",
      highlight: "ETF 보수 0.1~0.5% vs 펀드 1~2%",
      description: "같은 지수를 추종해도 ETF가 펀드보다 연간 수수료가 훨씬 저렴해요.",
    },
  },
  {
    id: "etf-types",
    category: "ETF",
    tag: "ETF",
    title: "대표 ETF 종류",
    oneLiner: "지수, 섹터, 원자재 등 다양한 테마의 ETF가 있어요",
    bullets: [
      "지수 ETF: 코스피200, S&P500, 나스닥100 추종",
      "섹터 ETF: 반도체, 바이오, 2차전지 등 특정 산업",
      "원자재 ETF: 금, 은, 원유 등에 투자",
    ],
    example: {
      label: "대표 상품",
      highlight: "미국 기술주 → QQQ (나스닥100 ETF)",
      description: "애플, 마이크로소프트, 엔비디아 등 미국 빅테크에 한 번에 투자하는 효과예요.",
    },
  },
  {
    id: "etf-caution",
    category: "ETF",
    tag: "ETF",
    title: "ETF 투자 시 주의점",
    oneLiner: "레버리지·인버스 ETF는 장기 보유에 부적합해요",
    bullets: [
      "레버리지 ETF: 지수의 2~3배 수익/손실 (변동성 큼)",
      "인버스 ETF: 지수와 반대로 움직여요 (하락 시 수익)",
      "복리 효과로 장기 보유 시 예상과 다를 수 있어요",
    ],
    example: {
      label: "주의 사항",
      highlight: "레버리지 2배 ETF = 단기 매매용",
      description: "지수가 오르내리기를 반복하면 레버리지 ETF는 손실이 누적될 수 있어요. 장기 보유에 부적합해요.",
    },
  },
];

// 세금/수수료 섹션
const taxesAndFees: GuideItem[] = [
  {
    id: "brokerage-account",
    category: "세금/수수료",
    tag: "계좌",
    title: "증권 계좌 개설",
    oneLiner: "주식 투자를 시작하려면 증권사 계좌가 필요해요",
    bullets: [
      "스마트폰으로 비대면 개설 시 3~5분이면 완료돼요",
      "신분증 인증만으로 간편하게 개설할 수 있어요",
      "여러 증권사 계좌를 만들어 비교해도 좋아요",
    ],
    example: {
      label: "개설 절차",
      highlight: "앱 설치 → 본인 인증 → 3분 만에 완료",
      description: "키움, 삼성, 미래에셋 등 증권사 앱에서 비대면으로 간편하게 개설할 수 있어요.",
    },
  },
  {
    id: "trading-fees",
    category: "세금/수수료",
    tag: "수수료",
    title: "매매 수수료",
    oneLiner: "주식 거래 시 증권사에 내는 비용",
    bullets: [
      "온라인 매매 수수료는 0.01%~0.1% 미만으로 저렴해요",
      "신규 고객에게 수수료 무료 이벤트를 주는 곳도 많아요",
      "해외 주식은 국내보다 수수료가 다소 높아요",
    ],
    example: {
      label: "비용 계산",
      highlight: "100만원 매매 × 0.015% = 수수료 150원",
      description: "국내 주식 온라인 거래 수수료는 아주 저렴해요. 신규 가입 시 무료인 곳도 많아요.",
    },
  },
  {
    id: "securities-transaction-tax",
    category: "세금/수수료",
    tag: "세금",
    title: "증권거래세",
    oneLiner: "주식을 팔 때 매도 금액에 부과되는 세금",
    bullets: [
      "현재 약 0.23% 수준이며 단계적 인하 예정이에요",
      "이익 여부와 관계없이 매도 시 자동 징수돼요",
      "증권사에서 원천징수하므로 따로 신고 안 해도 돼요",
    ],
    example: {
      label: "세금 계산",
      highlight: "1,000만원 매도 → 거래세 약 23,000원",
      description: "매도할 때 자동으로 빠져요. 손해를 보더라도 매도 금액 기준으로 부과돼요.",
    },
  },
  {
    id: "dividend-tax",
    category: "세금/수수료",
    tag: "세금",
    title: "배당소득세",
    oneLiner: "배당금을 받을 때 내는 세금 (15.4%)",
    bullets: [
      "소득세 14% + 지방세 1.4% = 15.4% 원천징수",
      "연간 금융소득 2천만원 이하면 별도 신고 불필요해요",
      "배당금 지급 시 세금을 뗀 후 입금돼요",
    ],
    example: {
      label: "실수령 계산",
      highlight: "배당금 10만원 → 세금 15,400원 → 실수령 84,600원",
      description: "배당금에서 15.4%가 자동으로 빠지고 나머지가 계좌에 입금돼요.",
    },
  },
  {
    id: "capital-gains-tax",
    category: "세금/수수료",
    tag: "세금",
    title: "양도소득세 (국내 주식)",
    oneLiner: "일반 개인투자자의 국내 주식 매매차익은 비과세",
    bullets: [
      "현재 일반 개인투자자는 양도세 면제예요",
      "대주주(지분 1% 또는 10억 이상)는 과세 대상이에요",
      "해외 주식은 연 250만원 초과 수익에 22% 과세돼요",
    ],
    example: {
      label: "비과세 혜택",
      highlight: "국내 주식 1억 수익 → 양도세 0원",
      description: "일반 개인 투자자의 국내 주식 매매차익은 현재 비과세예요. 대주주만 과세 대상이에요.",
    },
  },
  {
    id: "isa-account",
    category: "세금/수수료",
    tag: "계좌",
    title: "ISA 계좌",
    oneLiner: "세제 혜택이 있는 개인종합자산관리계좌",
    bullets: [
      "일정 조건 하에 비과세 또는 분리과세 혜택이 있어요",
      "예금, 펀드, ETF 등을 한 계좌에서 관리할 수 있어요",
      "만기(3년) 유지 시 세제 혜택이 적용돼요",
    ],
    example: {
      label: "절세 효과",
      highlight: "ISA로 200만원 수익 → 비과세 (일반형)",
      description: "일반형 ISA는 200만원까지 비과세예요. 서민형은 400만원까지 비과세 혜택을 받을 수 있어요.",
    },
  },
];

// 투자 경고/리스크 용어 섹션
const riskTerms: GuideItem[] = [
  {
    id: "investment-warning",
    category: "투자 경고/리스크",
    tag: "경고",
    title: "투자 경고 종목",
    oneLiner: "금융당국이 투자 위험성을 경고하는 종목",
    bullets: [
      "관리종목 지정 전 단계로 주의가 필요한 종목이에요",
      "실적 악화, 감사의견 거절 등이 원인이 될 수 있어요",
      "투자 경고 지정 시 변동성이 커질 수 있어요",
    ],
    example: {
      label: "주의 사항",
      highlight: "투자 경고 → 관리종목 → 상장폐지",
      description: "투자 경고는 관리종목 전 단계 신호예요. 조기에 리스크를 파악하고 대응하세요.",
    },
  },
  {
    id: "management-stock",
    category: "투자 경고/리스크",
    tag: "경고",
    title: "관리종목",
    oneLiner: "상장폐지 우려가 있어 특별 관리되는 종목",
    bullets: [
      "2년 연속 영업손실, 자본잠식 등이 지정 사유예요",
      "매매 시 신용거래가 제한되고 담보 비율이 높아져요",
      "사유 해소 시 지정 해제, 미해소 시 상장폐지 심사로 넘어가요",
    ],
    example: {
      label: "거래 제한",
      highlight: "관리종목 = 신용/담보 거래 제한",
      description: "관리종목은 신용 매수가 불가하고, 담보비율도 높아져 레버리지 투자가 어려워요.",
    },
  },
  {
    id: "delisting",
    category: "투자 경고/리스크",
    tag: "경고",
    title: "상장폐지",
    oneLiner: "거래소에서 주식 거래가 중단되는 것",
    bullets: [
      "관리종목 사유 미해소, 회계부정, 파산 등이 원인이에요",
      "상장폐지 결정 시 정리매매 기간(약 7일)이 주어져요",
      "정리매매 후에는 장외시장에서만 거래 가능해요",
    ],
    example: {
      label: "최악의 시나리오",
      highlight: "상장폐지 = 투자금 대부분 손실 가능",
      description: "상장폐지되면 정리매매 기간에 급락하고, 이후 거래가 매우 어려워져요.",
    },
  },
  {
    id: "trading-halt",
    category: "투자 경고/리스크",
    tag: "거래",
    title: "거래정지",
    oneLiner: "일시적으로 주식 거래가 멈추는 상태",
    bullets: [
      "중요 공시 전후, 주가 급변 시 일시 정지돼요",
      "정보 비대칭을 방지하기 위한 보호 조치예요",
      "정지 해제 후 갭 상승/하락이 발생할 수 있어요",
    ],
    example: {
      label: "발생 상황",
      highlight: "M&A 공시 → 거래정지 → 다음 날 재개",
      description: "중요 뉴스가 나오면 투자자 보호를 위해 거래를 멈추고, 정보 전파 후 재개해요.",
    },
  },
  {
    id: "sidecar",
    category: "투자 경고/리스크",
    tag: "제도",
    title: "사이드카",
    oneLiner: "선물 시장 급변 시 프로그램 매매를 일시 중단",
    bullets: [
      "선물 가격이 5% 이상 급변하면 5분간 발동돼요",
      "주식시장 안정을 위한 긴급 브레이크 역할이에요",
      "하루 1회만 발동 가능해요",
    ],
    example: {
      label: "발동 조건",
      highlight: "선물 5% 이상 급변 → 프로그램 매매 5분 정지",
      description: "기관의 대규모 프로그램 매도로 인한 급락을 막기 위한 안전장치예요.",
    },
  },
  {
    id: "circuit-breaker",
    category: "투자 경고/리스크",
    tag: "제도",
    title: "서킷브레이커",
    oneLiner: "주가지수 급락 시 시장 전체 거래를 일시 중단",
    bullets: [
      "코스피/코스닥이 8%, 15%, 20% 하락 시 각각 발동돼요",
      "1단계(8%)는 20분, 2단계(15%)도 20분 정지돼요",
      "3단계(20%)는 당일 거래 종료돼요",
    ],
    example: {
      label: "단계별 발동",
      highlight: "코스피 -8% → 서킷브레이커 1단계 (20분 정지)",
      description: "코로나 폭락 때 서킷브레이커가 연속 발동되기도 했어요. 시장 공포의 신호예요.",
    },
  },
];

// 주식 이벤트 섹션
const stockEvents: GuideItem[] = [
  {
    id: "bonus-issue",
    category: "주식 이벤트",
    tag: "이벤트",
    title: "무상증자",
    oneLiner: "회사가 주주에게 무료로 새 주식을 나눠주는 것",
    bullets: [
      "이익잉여금을 자본금으로 전환하는 방식이에요",
      "보유 주식 수가 늘지만, 주가는 그만큼 떨어져요 (권리락)",
      "총 투자 가치는 변하지 않지만 호재로 인식되기도 해요",
    ],
    example: {
      label: "100% 무상증자",
      highlight: "1주 보유 → 2주로 (주가는 절반으로)",
      description: "100주를 가졌다면 200주가 돼요. 주가가 반으로 떨어져 총 가치는 동일해요.",
    },
  },
  {
    id: "rights-issue",
    category: "주식 이벤트",
    tag: "이벤트",
    title: "유상증자",
    oneLiner: "회사가 새 주식을 발행해 돈을 받고 파는 것",
    bullets: [
      "신규 자금 조달이 목적이에요 (사업 확장, 부채 상환 등)",
      "기존 주주에게 우선 청약권이 주어지는 경우가 많아요",
      "주식 수 증가로 주당 가치(EPS)가 희석될 수 있어요",
    ],
    example: {
      label: "희석 효과",
      highlight: "유상증자 발표 → 주가 하락 압력",
      description: "주식 수가 늘면 기존 주주 지분율이 떨어져요. 자금 용도가 중요한 판단 기준이에요.",
    },
  },
  {
    id: "stock-split",
    category: "주식 이벤트",
    tag: "이벤트",
    title: "액면분할",
    oneLiner: "1주를 여러 주로 쪼개 주가를 낮추는 것",
    bullets: [
      "주가가 너무 높아 거래가 불편할 때 실시해요",
      "예: 액면가 5,000원 → 500원으로 10:1 분할",
      "소액 투자자 접근성이 높아져 거래량이 늘기도 해요",
    ],
    example: {
      label: "10:1 액면분할",
      highlight: "1주 50만원 → 10주 × 5만원",
      description: "삼성전자가 2018년 50:1 액면분할로 260만원→5만원대가 됐어요.",
    },
  },
  {
    id: "capital-reduction",
    category: "주식 이벤트",
    tag: "이벤트",
    title: "감자 (병합)",
    oneLiner: "회사가 발행 주식 수를 줄이는 것 (토스에서는 '병합'으로 표시)",
    bullets: [
      "주식 병합: 여러 주를 1주로 합치는 것 (예: 5주 → 1주)",
      "유상감자: 주주에게 돈을 돌려주며 주식 수 감소 (주주 이익)",
      "무상감자: 결손 보전용으로 주식 수만 감소 (주주 손해)",
    ],
    example: {
      label: "5:1 병합 (무상감자)",
      highlight: "100주 보유 → 20주로 병합 (80% 손실)",
      description: "토스 등에서 '병합'으로 표시돼요. 무상감자는 사실상 강제 손실이에요.",
    },
  },
  {
    id: "ex-dividend",
    category: "주식 이벤트",
    tag: "이벤트",
    title: "배당락",
    oneLiner: "배당 받을 권리가 사라지는 날",
    bullets: [
      "배당 기준일 다음 날부터 매수하면 배당을 못 받아요",
      "배당락일에 주가가 배당금만큼 조정돼요",
      "연말 배당주는 보통 12월 말이 기준일이에요",
    ],
    example: {
      label: "배당락 효과",
      highlight: "배당금 2,000원 → 배당락일 주가 2,000원 하락",
      description: "배당 기준일 전에 사야 배당을 받아요. 배당락일에는 배당금만큼 주가가 빠져요.",
    },
  },
  {
    id: "rights-ex",
    category: "주식 이벤트",
    tag: "이벤트",
    title: "권리락",
    oneLiner: "증자 등 권리가 반영되어 주가가 조정되는 것",
    bullets: [
      "무상증자, 주식배당 등의 기준일 다음 날 발생해요",
      "권리락가 = (기존 주가) ÷ (1 + 증자 비율)",
      "기준일 전에 매수해야 해당 권리를 받을 수 있어요",
    ],
    example: {
      label: "100% 무상증자 권리락",
      highlight: "주가 10만원 → 권리락가 5만원",
      description: "권리락 후 주가가 반으로 떨어지지만 주식 수가 2배가 돼서 총 가치는 같아요.",
    },
  },
];

// 투자 속어/시장 용어 섹션
const investmentSlang: GuideItem[] = [
  {
    id: "tenbagger",
    category: "투자 속어",
    tag: "속어",
    title: "텐배거",
    oneLiner: "주가가 10배 오른 종목 (Ten-bagger)",
    bullets: [
      "야구에서 10루타(존재하지 않음)를 의미하는 은유예요",
      "피터 린치가 만든 용어로 대박 종목을 뜻해요",
      "멀티배거(multi-bagger)는 여러 배 오른 종목이에요",
    ],
    example: {
      label: "대박 수익",
      highlight: "100만원 투자 → 1,000만원 (10배)",
      description: "에코프로 같은 종목이 2023년 텐배거 이상을 달성했어요.",
    },
  },
  {
    id: "averaging-down",
    category: "투자 속어",
    tag: "속어",
    title: "물타기",
    oneLiner: "주가가 떨어질 때 추가 매수해 평균 단가를 낮추는 것",
    bullets: [
      "평균 매입가를 낮춰 손익분기점을 내리는 전략이에요",
      "반등 시 빠르게 수익 전환할 수 있어요",
      "계속 하락하면 손실이 더 커지는 위험이 있어요",
    ],
    example: {
      label: "물타기 예시",
      highlight: "10,000원 100주 + 8,000원 100주 = 평단 9,000원",
      description: "물타기 후 9,000원만 회복해도 본전이에요. 하지만 더 떨어지면 손실 확대!",
    },
  },
  {
    id: "overshooting",
    category: "투자 속어",
    tag: "속어",
    title: "오버슈팅",
    oneLiner: "주가가 적정 가치를 넘어 과도하게 오르는 현상",
    bullets: [
      "시장 과열, 투기 심리로 합리적 수준을 초과해요",
      "버블 구간에서 자주 발생하며 급락이 뒤따르기도 해요",
      "반대로 과매도 상태는 '언더슈팅'이라고 해요",
    ],
    example: {
      label: "과열 신호",
      highlight: "적정가 5만원인데 15만원까지 급등 → 오버슈팅",
      description: "테마주나 이슈 종목에서 자주 나타나요. 고점 추격 매수는 위험해요.",
    },
  },
  {
    id: "bag-holder",
    category: "투자 속어",
    tag: "속어",
    title: "존버 / 물리다",
    oneLiner: "손실 상태에서 팔지 못하고 보유하는 것",
    bullets: [
      "존버 = '존경스러운 버티기' 또는 'Just Hold'의 줄임말",
      "물리다 = 매수 후 주가가 떨어져 손실 상태가 되는 것",
      "손절 vs 존버는 투자자들의 영원한 고민이에요",
    ],
    example: {
      label: "물린 상황",
      highlight: "10만원에 매수 → 현재가 5만원 = 50% 물림",
      description: "존버 성공 사례도 있지만, 상장폐지로 전액 손실되는 경우도 있어요.",
    },
  },
  {
    id: "ants",
    category: "투자 속어",
    tag: "속어",
    title: "개미",
    oneLiner: "개인 투자자를 지칭하는 속어",
    bullets: [
      "기관, 외국인에 비해 자금력이 작아서 붙은 별명이에요",
      "동학개미운동(2020년)으로 개미의 힘이 주목받았어요",
      "서학개미 = 미국 주식 투자 개인투자자",
    ],
    example: {
      label: "투자 주체 비교",
      highlight: "개미 vs 기관 vs 외국인",
      description: "개미들이 순매수하면 '개미 물량', 매도하면 '개미 털기'라고 해요.",
    },
  },
  {
    id: "pump-and-dump",
    category: "투자 속어",
    tag: "속어",
    title: "작전주",
    oneLiner: "세력이 인위적으로 주가를 올린 뒤 팔아치우는 종목",
    bullets: [
      "소문, 리딩방 등으로 개인을 유인해 물량을 떠넘겨요",
      "급등 후 급락하며 뒤늦게 산 투자자가 손해를 봐요",
      "불법이지만 적발이 어려워 피해 사례가 많아요",
    ],
    example: {
      label: "전형적 패턴",
      highlight: "급등 (세력 매집) → 급락 (세력 매도, 개미 손실)",
      description: "근거 없이 급등하는 종목은 작전주를 의심해야 해요. 추격 매수 금지!",
    },
  },
  {
    id: "fomo",
    category: "투자 속어",
    tag: "속어",
    title: "FOMO",
    oneLiner: "상승장을 놓칠까 봐 불안해서 매수하는 심리",
    bullets: [
      "Fear Of Missing Out의 약자예요",
      "남들 다 벌 때 나만 못 번다는 조급함이 원인이에요",
      "고점 추격 매수로 이어져 손실을 보기 쉬워요",
    ],
    example: {
      label: "FOMO 매수",
      highlight: "\"다들 사는데 나만 안 사면 손해볼 것 같아...\"",
      description: "FOMO로 고점에 매수하면 물리기 쉬워요. 냉정하게 판단하세요.",
    },
  },
  {
    id: "dead-cat-bounce",
    category: "투자 속어",
    tag: "속어",
    title: "데드캣 바운스",
    oneLiner: "급락 후 일시적으로 반등하다 다시 하락하는 현상",
    bullets: [
      "죽은 고양이도 높은 데서 떨어지면 튕긴다는 의미예요",
      "하락 추세 중 잠깐의 반등을 진짜 반등으로 착각하면 위험해요",
      "기술적 반등과 추세 전환을 구분해야 해요",
    ],
    example: {
      label: "함정 반등",
      highlight: "-30% 급락 → +10% 반등 → 다시 -20% 추가 하락",
      description: "급락 후 반등에 물타기하면 더 큰 손실을 볼 수 있어요.",
    },
  },
];

// 전체 섹션 데이터
export const guideSections: GuideSection[] = [
  {
    id: "basic-terms",
    category: "기초 용어",
    title: "기초 용어",
    description: "주식 투자의 기본이 되는 필수 용어들을 알아봐요",
    items: basicTerms,
  },
  {
    id: "valuation",
    category: "밸류에이션",
    title: "밸류에이션 지표",
    description: "기업의 가치를 평가하는 대표적인 지표들이에요",
    items: valuationMetrics,
  },
  {
    id: "technical",
    category: "기술적 지표",
    title: "기술적 지표",
    description: "차트 분석에 활용하는 기본 지표들을 소개해요",
    items: technicalIndicators,
  },
  {
    id: "volume",
    category: "거래량 분석",
    title: "거래량으로 매매 타이밍 잡기",
    description: "거래량을 읽으면 시장의 힘을 볼 수 있어요. 초보자도 쉽게 따라할 수 있는 거래량 분석법을 알려드려요",
    items: volumeAnalysis,
  },
  {
    id: "trading",
    category: "주문/거래",
    title: "주문 / 거래 방식",
    description: "주식을 사고파는 다양한 방법을 알아봐요",
    items: tradingMethods,
  },
  {
    id: "etf",
    category: "ETF",
    title: "ETF 기초",
    description: "분산투자의 대표 상품, ETF의 기본을 배워요",
    items: etfBasics,
  },
  {
    id: "taxes",
    category: "세금/수수료",
    title: "세금 / 수수료 / 계좌",
    description: "투자 전 알아두면 좋은 비용과 세금 정보예요",
    items: taxesAndFees,
  },
  {
    id: "risk",
    category: "투자 경고/리스크",
    title: "투자 경고 / 리스크",
    description: "투자 전 반드시 알아야 할 경고 신호와 리스크 용어예요",
    items: riskTerms,
  },
  {
    id: "events",
    category: "주식 이벤트",
    title: "주식 이벤트",
    description: "증자, 감자, 액면분할 등 주요 기업 이벤트를 알아봐요",
    items: stockEvents,
  },
  {
    id: "slang",
    category: "투자 속어",
    title: "투자 속어 / 시장 용어",
    description: "투자자들 사이에서 자주 쓰이는 속어와 은어예요",
    items: investmentSlang,
  },
];

// 전체 아이템 flat 배열 (검색용)
export const allGuideItems: GuideItem[] = guideSections.flatMap((s) => s.items);

// 카테고리별 아이콘 매핑 (컴포넌트에서 활용)
export const categoryIcons: Record<GuideCategory, string> = {
  "기초 용어": "📚",
  "밸류에이션": "📊",
  "기술적 지표": "📈",
  "거래량 분석": "📉",
  "주문/거래": "🔄",
  "ETF": "📦",
  "세금/수수료": "💰",
  "투자 경고/리스크": "⚠️",
  "주식 이벤트": "📅",
  "투자 속어": "💬",
};

// 탭별 요약 예시 데이터
export const quickExamplesByCategory: Record<GuideCategory, QuickExample[]> = {
  "기초 용어": [
    {
      id: "basic-market-cap",
      title: "시가총액",
      subtitle: "기업의 몸값",
      highlight: "주가 5만원 × 1억주 = 5조원",
      footer: "주가와 주식 수를 곱하면 기업의 시장 가치를 알 수 있어요",
    },
    {
      id: "basic-volume",
      title: "거래량 신호",
      subtitle: "추세 판단",
      highlight: "상승 + 거래량↑ = 강한 신호",
      footer: "가격과 거래량을 함께 보면 추세의 힘을 알 수 있어요",
    },
    {
      id: "basic-dividend",
      title: "배당 수익률",
      subtitle: "연간 배당",
      highlight: "배당 2천원 ÷ 주가 5만원 = 4%",
      footer: "은행 예금보다 높은 배당을 주는 기업도 많아요",
    },
  ],
  "밸류에이션": [
    {
      id: "val-per",
      title: "PER 이해하기",
      subtitle: "이익 대비 주가",
      highlight: "PER 10배 = 투자금 회수 10년",
      footer: "현재 이익 수준이 유지된다면 10년 후 본전이라는 의미",
    },
    {
      id: "val-pbr",
      title: "PBR 이해하기",
      subtitle: "자산 대비 주가",
      highlight: "PBR 0.8 = 자산의 80% 가격",
      footer: "1 미만이면 장부 가치보다 싸게 거래되는 셈이에요",
    },
    {
      id: "val-roe",
      title: "ROE 이해하기",
      subtitle: "자본 효율성",
      highlight: "ROE 15% = 100원당 15원 수익",
      footer: "10% 이상이면 자본을 효율적으로 활용하는 편이에요",
    },
  ],
  "기술적 지표": [
    {
      id: "tech-ma",
      title: "이동평균선",
      subtitle: "추세 파악",
      highlight: "20일선 위 = 단기 상승 추세",
      footer: "주가가 이동평균선 위에 있으면 상승 흐름으로 봐요",
    },
    {
      id: "tech-rsi",
      title: "RSI 지표",
      subtitle: "과열/침체",
      highlight: "RSI 70↑ = 과매수 주의",
      footer: "70 이상이면 너무 올랐을 수 있어요. 조정 가능성",
    },
    {
      id: "tech-golden",
      title: "골든크로스",
      subtitle: "추세 전환",
      highlight: "5일선 ↗ 20일선 = 상승 신호",
      footer: "단기선이 장기선을 위로 뚫으면 상승 추세 전환 신호",
    },
  ],
  "거래량 분석": [
    {
      id: "vol-signal",
      title: "거래량 신호",
      subtitle: "가격과 함께",
      highlight: "주가 ↑ + 거래량 ↑ = 강한 상승",
      footer: "거래량이 함께 늘어야 진짜 상승이에요",
    },
    {
      id: "vol-surge",
      title: "거래량 급증",
      subtitle: "이상 신호",
      highlight: "평소의 3배 = 무슨 일이 생겼다",
      footer: "갑자기 터지면 원인을 찾아봐야 해요",
    },
    {
      id: "vol-trap",
      title: "초보 함정",
      subtitle: "추격매수 주의",
      highlight: "고점 거래량 폭발 = 세력 물량 넘기기",
      footer: "거래량 터진 날 추격 매수하면 물리기 쉬워요",
    },
  ],
  "주문/거래": [
    {
      id: "trade-market",
      title: "시장가 주문",
      subtitle: "즉시 체결",
      highlight: "시장가 10주 → 현재가로 바로 체결",
      footer: "속도가 중요할 때 사용. 급변 시 불리할 수 있어요",
    },
    {
      id: "trade-limit",
      title: "지정가 주문",
      subtitle: "원하는 가격",
      highlight: "10,000원 지정 → 그 가격 이하에서만 체결",
      footer: "가격이 중요할 때 사용. 안 올 수도 있어요",
    },
    {
      id: "trade-hours",
      title: "거래 시간",
      subtitle: "정규장",
      highlight: "평일 9:00~15:30 (6시간 30분)",
      footer: "시간외 거래는 16:00~18:00에 가능해요",
    },
  ],
  "ETF": [
    {
      id: "etf-benefit",
      title: "ETF 장점",
      subtitle: "분산 투자",
      highlight: "ETF 1주 = 수십~수백 종목 분산",
      footer: "개별 종목 리스크 없이 시장 전체에 투자하는 효과",
    },
    {
      id: "etf-cost",
      title: "ETF 비용",
      subtitle: "연간 보수",
      highlight: "ETF 0.1~0.5% vs 펀드 1~2%",
      footer: "같은 지수를 추종해도 ETF가 훨씬 저렴해요",
    },
    {
      id: "etf-warning",
      title: "레버리지 주의",
      subtitle: "단기용",
      highlight: "레버리지 2배 = 장기 보유 부적합",
      footer: "횡보장에서 손실이 누적될 수 있어요",
    },
  ],
  "세금/수수료": [
    {
      id: "tax-trading",
      title: "거래세",
      subtitle: "매도 시",
      highlight: "1,000만원 매도 → 세금 약 23,000원",
      footer: "0.23% 수준. 이익과 상관없이 매도 시 부과",
    },
    {
      id: "tax-dividend",
      title: "배당세",
      subtitle: "배당 수령 시",
      highlight: "배당 10만원 → 세금 15,400원",
      footer: "15.4% 원천징수 후 나머지 입금",
    },
    {
      id: "tax-domestic",
      title: "국내 주식",
      subtitle: "일반 투자자",
      highlight: "매매차익 1억 → 양도세 0원",
      footer: "일반 개인투자자의 국내 주식 차익은 비과세",
    },
  ],
  "투자 경고/리스크": [
    {
      id: "risk-warning",
      title: "경고 단계",
      subtitle: "위험 순서",
      highlight: "투자 경고 → 관리종목 → 상장폐지",
      footer: "단계별 리스크가 높아져요. 조기 대응이 중요해요",
    },
    {
      id: "risk-circuit",
      title: "서킷브레이커",
      subtitle: "시장 급락 시",
      highlight: "코스피 -8% → 거래 20분 정지",
      footer: "시장 전체가 급락할 때 발동되는 안전장치예요",
    },
    {
      id: "risk-halt",
      title: "거래정지",
      subtitle: "개별 종목",
      highlight: "중요 공시 → 거래 일시 중단",
      footer: "정보 비대칭을 방지하기 위한 보호 조치예요",
    },
  ],
  "주식 이벤트": [
    {
      id: "event-bonus",
      title: "무상증자",
      subtitle: "주식 증가",
      highlight: "100주 → 200주 (주가 절반)",
      footer: "주식 수가 늘지만 총 가치는 동일해요",
    },
    {
      id: "event-split",
      title: "액면분할",
      subtitle: "주가 낮추기",
      highlight: "50만원 1주 → 5만원 10주",
      footer: "소액 투자자 접근성을 높이는 이벤트예요",
    },
    {
      id: "event-reduction",
      title: "감자 (병합)",
      subtitle: "주의!",
      highlight: "100주 → 20주 (5:1 병합)",
      footer: "토스에서 '병합'으로 표시. 무상감자는 강제 손실이에요",
    },
  ],
  "투자 속어": [
    {
      id: "slang-tenbagger",
      title: "텐배거",
      subtitle: "대박 종목",
      highlight: "100만원 → 1,000만원 (10배)",
      footer: "피터 린치가 만든 용어. 대박 종목을 의미해요",
    },
    {
      id: "slang-averaging",
      title: "물타기",
      subtitle: "추가 매수",
      highlight: "평단 10,000원 → 9,000원으로",
      footer: "하락 시 추가 매수로 평균 단가를 낮추는 전략",
    },
    {
      id: "slang-fomo",
      title: "FOMO",
      subtitle: "조급 심리",
      highlight: "\"나만 못 사면 손해볼 것 같아\"",
      footer: "놓칠까 봐 고점 추격 매수하는 심리예요",
    },
  ],
};
