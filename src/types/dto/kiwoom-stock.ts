export type KiwoomStockInfoListRowDTO = {
  code?: string;
  name?: string;
  marketName?: string;
  marketCode?: string;
  lastPrice?: string;
  regDay?: string;
  listCount?: string;
  auditInfo?: string;
  state?: string;
  orderWarning?: string;
  nxtEnable?: string;
};

export interface KiwoomStockInfoResponseDTO {
  return_msg: string;
  return_code: number | string;
  list?: KiwoomStockInfoListRowDTO[];
}
