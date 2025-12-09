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

export type GuideItem = {
  id: string;
  category: GuideCategory;
  tag: string;
  title: string;
  oneLiner: string;
  bullets: [string, string, string];
  example?: string;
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
    example: "전일 종가보다 높게 시작하면 '갭 상승'이라고 불러요",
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
    example: "대부분의 기술적 지표는 종가를 기준으로 계산해요",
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
    example: "고가와 저가 차이가 크면 그날 변동이 컸다는 뜻이에요",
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
    example: "주가 상승 + 거래량 증가는 강한 상승 신호로 해석해요",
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
    example: "주가 5만원 × 1억 주 = 시가총액 5조원",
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
    example: "변동성이 큰 종목은 하루에 10% 이상 움직이기도 해요",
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
    example: "연간 배당금 2,000원 ÷ 주가 50,000원 = 배당수익률 4%",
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
    example: "성장주는 PER이 높게 나오는 경우가 흔해요",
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
    example: "PBR 0.8이면 자산의 80% 가격에 거래된다는 의미예요",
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
    example: "매출이 빠르게 성장하는 스타트업 평가에 많이 써요",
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
    example: "ROE 15%면 자기자본 100원당 15원을 번 거예요",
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
    example: "순이익 1000억 ÷ 1억 주 = EPS 1,000원",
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
    example: "20일선 위에서 주가가 움직이면 단기 상승 추세로 봐요",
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
    example: "5일선이 20일선을 상향 돌파하면 골든크로스예요",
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
    example: "RSI 80이면 단기 과열 신호로 조정이 올 수 있어요",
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
    example: "MACD 히스토그램이 커지면 추세 힘이 강해지는 거예요",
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
    example: "주가가 하단 밴드를 터치하면 반등을 기대하기도 해요",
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
    example: "급하게 매도해야 할 때 시장가로 주문하면 바로 팔려요",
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
    example: "10,000원에 사고 싶으면 10,000원 지정가 매수 주문",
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
    example: "장 마감 후에도 시간외 거래로 매매할 수 있어요",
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
    example: "매수 잔량이 매도 잔량보다 많으면 매수세가 강한 거예요",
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
    example: "10,000원에 빌려서 팔고 8,000원에 사서 갚으면 2,000원 수익",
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
    example: "KODEX 200 하나로 코스피200 종목 전체에 투자하는 셈이에요",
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
    example: "비싼 주식을 직접 못 사도 ETF로 간접 투자할 수 있어요",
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
    example: "미국 기술주에 투자하고 싶으면 QQQ(나스닥100) ETF를 고려해요",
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
    example: "레버리지 ETF는 단기 매매용으로 설계된 상품이에요",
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
    example: "증권사 앱 설치 → 본인 인증 → 계좌 개설 완료",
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
    example: "100만원 매매 시 수수료 0.015%면 150원 정도예요",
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
    example: "1,000만원 매도 시 약 23,000원의 거래세가 부과돼요",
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
    example: "배당금 10만원 받으면 15,400원 세금 제외 후 84,600원 입금",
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
    example: "국내 주식으로 1억 벌어도 일반 투자자는 양도세 0원",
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
    example: "ISA로 200만원 수익 시 비과세(일반형 기준)",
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
