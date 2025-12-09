import type {
  Industry,
  KiwoomIndustryListItemDTO,
  KiwoomIndustryStockItemDTO,
  KiwoomSnapshotDTO,
  KiwoomStockInfoListRowDTO,
  KiwoomStockListEntryDTO,
  StockInfoItem,
  StockItem,
  StockSnapshot,
} from "@/types";

const toNumber = (value?: string | number): number => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }
  if (!value) {
    return 0;
  }
  const sanitized = value.replace(/[^\d.-]/g, "");
  const parsed = Number(sanitized);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const toPositive = (value?: string | number): number => Math.abs(toNumber(value));

export const mapStockListEntry = (entry: KiwoomStockListEntryDTO): StockItem => ({
  code: entry.stk_cd,
  name: entry.stk_nm,
  market: entry.mrkt_tp_cd,
});

export const mapSnapshot = (dto: KiwoomSnapshotDTO): StockSnapshot => {
  const currentPrice = toPositive(dto.cur_prc);
  const previousClose = toPositive(dto.base_pric);
  const change = toNumber(dto.pred_pre);
  const changeRate = Number(dto.flu_rt ?? 0);
  const volume = toPositive(dto.trde_qty);

  return {
    code: dto.stk_cd,
    name: dto.stk_nm,
    currentPrice,
    previousClose,
    change,
    changeRate,
    volume,
  };
};

export const mapStockInfoRows = (
  rows?: KiwoomStockInfoListRowDTO[]
): StockInfoItem[] =>
  (rows ?? []).map((row) => ({
    code: row.code ?? "",
    name: row.name ?? "",
    marketName: row.marketName ?? "",
    marketCode: row.marketCode ?? "",
    lastPrice: row.lastPrice ?? "",
    regDay: row.regDay ?? "",
    listCount: row.listCount ?? "",
    auditInfo: row.auditInfo ?? "",
    state: row.state ?? "",
    nxtEnable: row.nxtEnable ?? "",
    orderWarning: row.orderWarning ?? "",
  }));

export const mapIndustryList = (
  rows?: KiwoomIndustryListItemDTO[]
): Industry[] =>
  (rows ?? []).map((row) => ({
    id: row.upj_cd,
    name: row.upj_nm,
  }));

export const mapIndustryStocks = (
  rows?: KiwoomIndustryStockItemDTO[]
): string[] => (rows ?? []).map((row) => row.stk_cd);
