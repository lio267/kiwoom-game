export type ClassValue = string | number | null | undefined | false;

export function cn(...classes: ClassValue[]) {
  return classes.filter(Boolean).join(" ");
}

export const formatNumber = (value?: string | number | null, fallback = "-") => {
  if (value === null || value === undefined) {
    return fallback;
  }
  const numeric = typeof value === "string" ? Number(value) : value;
  if (Number.isNaN(numeric)) {
    return fallback;
  }
  return new Intl.NumberFormat("ko-KR").format(numeric);
};

export const formatCompactNumber = (
  value?: number | null,
  digits = 1,
  fallback = "-"
) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return fallback;
  }
  return new Intl.NumberFormat("ko-KR", {
    notation: "compact",
    maximumFractionDigits: digits,
  }).format(value);
};

export const formatPercent = (
  value?: number | null,
  digits = 2,
  fallback = "-",
  withSign = true
) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return fallback;
  }
  const absValue = Math.abs(value).toFixed(digits);
  if (!withSign) {
    return `${Number(value).toFixed(digits)}%`;
  }
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${absValue}%`;
};

export const formatSignedNumber = (
  value?: number | null,
  digits = 0,
  fallback = "-"
) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return fallback;
  }
  const factor = 10 ** digits;
  const rounded = Math.round(value * factor) / factor;
  const formatted = new Intl.NumberFormat("ko-KR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Math.abs(rounded));
  const sign = rounded > 0 ? "+" : rounded < 0 ? "-" : "";
  return `${sign}${formatted}`;
};

export const formatDateLabel = (yyyymmdd?: string | null) => {
  if (!yyyymmdd) {
    return "-";
  }
  if (yyyymmdd.includes("-")) {
    return yyyymmdd;
  }
  if (yyyymmdd.length === 8) {
    return `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`;
  }
  return yyyymmdd;
};

export const stripHtmlTags = (value: string) => {
  if (!value) {
    return "";
  }
  return value.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
};

export const decodeHtmlEntities = (str?: string | null) => {
  if (!str) {
    return "";
  }
  return str
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#([0-9]{1,3});/gi, (_, num) =>
      String.fromCharCode(Number(num))
    );
};

export const cleanNewsText = (text?: string | null) => {
  if (!text) {
    return "";
  }

  let cleaned = decodeHtmlEntities(text);
  cleaned = cleaned.replace(/\[\d{4,6}\]/g, "");
  cleaned = cleaned.replace(/\(([A-Za-z0-9\.,%\s:'"-]+)\)/g, "");
  cleaned = cleaned.replace(/\b[A-Za-z][A-Za-z0-9]{5,}\b/g, "");
  cleaned = cleaned.replace(/<\/?[^>]+(>|$)/g, "");
  cleaned = cleaned.replace(/\s\s+/g, " ").trim();
  return cleaned;
};

/**
 * AI 인사이트 페이지 URL 생성
 * @param code - 종목 코드 (6자리)
 * @param name - 종목명
 * @param market - 시장명 (거래소, 코스닥 등, 기본값: 거래소)
 */
export const buildAiInsightsUrl = ({
  code,
  name,
  market = "거래소",
}: {
  code: string;
  name: string;
  market?: string;
}): string => {
  const params = new URLSearchParams();
  params.set("code", code);
  params.set("name", name);
  if (market) {
    params.set("market", market);
  }
  return `/ai-insights?${params.toString()}`;
};
