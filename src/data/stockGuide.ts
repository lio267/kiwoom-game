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
  | "주문/거래"
  | "ETF"
  | "세금/수수료";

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
];

// 전체 아이템 flat 배열 (검색용)
export const allGuideItems: GuideItem[] = guideSections.flatMap((s) => s.items);

// 카테고리별 아이콘 매핑 (컴포넌트에서 활용)
export const categoryIcons: Record<GuideCategory, string> = {
  "기초 용어": "📚",
  "밸류에이션": "📊",
  "기술적 지표": "📈",
  "주문/거래": "🔄",
  "ETF": "📦",
  "세금/수수료": "💰",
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
};
