export type Theme = {
  id: string;
  name: string;
  stocks: string[];
};

/** MY 테마 ID (특수 테마) */
export const MY_THEME_ID = "my";

export const THEMES: Theme[] = [
  {
    id: MY_THEME_ID,
    name: "MY",
    stocks: [], // MY 테마는 빈 상태로 시작
  },
  {
    id: "ai",
    name: "AI",
    stocks: ["035420", "035720", "005930", "000660", "373220", "041510"],
  },
  {
    id: "semiconductor",
    name: "반도체",
    stocks: ["005930", "000660", "042700", "058470", "000990"],
  },
  {
    id: "battery",
    name: "2차전지",
    stocks: ["051910", "003670", "247540", "066970", "086520"],
  },
  {
    id: "defense",
    name: "방산",
    stocks: ["012450", "079550", "065450", "010820", "272210"],
  },
  {
    id: "bio",
    name: "바이오",
    stocks: ["207940", "068270", "196170", "214450", "145020"],
  },
  {
    id: "entertainment",
    name: "엔터테인먼트",
    stocks: ["035900", "041510", "122870", "035760"],
  },
  {
    id: "ecommerce",
    name: "이커머스",
    stocks: ["035720", "035420", "376300", "282330"],
  },
  {
    id: "automotive",
    name: "자동차",
    stocks: ["005380", "000270", "012330", "161390"],
  },
  {
    id: "finance",
    name: "금융",
    stocks: ["055550", "086790", "105560", "024110"],
  },
  {
    id: "energy",
    name: "에너지",
    stocks: ["010950", "267250", "051600", "009540"],
  },
  {
    id: "shipbuilding",
    name: "조선",
    stocks: ["009540", "042660", "010140", "010620", "082740"],
  },
];
