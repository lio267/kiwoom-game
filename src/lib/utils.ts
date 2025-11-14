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
