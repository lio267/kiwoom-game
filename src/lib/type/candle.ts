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

export const mapCandle = (raw: KiwoomDailyCandleRaw): Candle => {
  const dateValue = raw.dt || raw.cntr_tm || "";
  const formattedDate =
    dateValue && dateValue.length === 8
      ? `${dateValue.slice(0, 4)}-${dateValue.slice(4, 6)}-${dateValue.slice(6, 8)}`
      : raw.dt;

  return {
    date: formattedDate ?? dateValue,
    open: parseNumber(raw.open_pric),
    high: parseNumber(raw.high_pric),
    low: parseNumber(raw.low_pric),
    close: parseNumber(raw.cur_prc),
    volume: parseNumber(raw.acc_trde_qty ?? raw.trde_qty),
  };
};
