export interface KiwoomDailyCandleRaw {
  cur_prc?: string;
  open_pric?: string;
  high_pric?: string;
  low_pric?: string;
  acc_trde_qty?: string;
  trde_qty?: string;
  dt?: string;
  cntr_tm?: string;
}

export interface Candle {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

const parseNumber = (value?: string) => {
  if (!value) {
    return 0;
  }
  const sanitized = value.replace(/[+,]/g, "");
  const parsed = Number(sanitized);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const parsePositiveNumber = (value?: string) => Math.abs(parseNumber(value));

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

export const mapCandle = (raw: KiwoomDailyCandleRaw): Candle => {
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
