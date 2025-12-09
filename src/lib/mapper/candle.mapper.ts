import type {
  Candle,
  KiwoomChartRowDTO,
  KiwoomDailyCandleDTO,
} from "@/types";

const parseNumber = (value?: string): number => {
  if (!value) {
    return 0;
  }
  const sanitized = value.replace(/[^\d.-]/g, "");
  const parsed = Number(sanitized);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const parsePositiveNumber = (value?: string): number => Math.abs(parseNumber(value));

const formatDateValue = (value?: string): string => {
  if (!value) {
    return "";
  }

  if (/^\d{14}$/.test(value)) {
    const year = value.slice(0, 4);
    const month = value.slice(4, 6);
    const day = value.slice(6, 8);
    const hour = value.slice(8, 10);
    const minute = value.slice(10, 12);
    return `${year}-${month}-${day} ${hour}:${minute}`;
  }

  if (/^\d{8}$/.test(value)) {
    const year = value.slice(0, 4);
    const month = value.slice(4, 6);
    const day = value.slice(6, 8);
    return `${year}-${month}-${day}`;
  }

  if (/^\d{10}$/.test(value)) {
    const year = value.slice(0, 4);
    const month = value.slice(4, 6);
    const day = value.slice(6, 8);
    const hour = value.slice(8, 10);
    return `${year}-${month}-${day} ${hour}:00`;
  }

  return value;
};

export const normalizeCandleRows = (
  rows: KiwoomChartRowDTO[]
): KiwoomDailyCandleDTO[] =>
  rows.map((row) => ({
    cur_prc: row.cur_prc,
    open_pric: row.open_pric,
    high_pric: row.high_pric,
    low_pric: row.low_pric,
    acc_trde_qty: row.acc_trde_qty ?? row.trde_qty,
    dt: row.dt ?? row.cntr_tm ?? "",
    cntr_tm: row.cntr_tm,
  }));

export const mapCandle = (raw: KiwoomDailyCandleDTO): Candle => {
  const dateValue = raw.dt || raw.cntr_tm || "";
  const formattedDate = formatDateValue(dateValue);

  return {
    date: formattedDate || dateValue,
    open: parsePositiveNumber(raw.open_pric),
    high: parsePositiveNumber(raw.high_pric),
    low: parsePositiveNumber(raw.low_pric),
    close: parsePositiveNumber(raw.cur_prc),
    volume: parsePositiveNumber(raw.acc_trde_qty ?? raw.trde_qty),
  };
};
