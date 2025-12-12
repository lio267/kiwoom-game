export interface KiwoomDailyCandleDTO {
  cur_prc?: string;
  open_pric?: string;
  high_pric?: string;
  low_pric?: string;
  acc_trde_qty?: string;
  trde_qty?: string;
  dt?: string;
  cntr_tm?: string;
}

export type KiwoomMinuteCandleDTO = KiwoomDailyCandleDTO;

export type KiwoomChartRowDTO = KiwoomDailyCandleDTO & {
  trde_prica?: string;
  pred_pre?: string;
  pred_pre_sig?: string;
  trde_tern_rt?: string;
};

export interface KiwoomChartResponseDTO {
  return_code?: number | string;
  return_msg?: string;
  stk_min_pole_chart_qry?: KiwoomChartRowDTO[];
  stk_dt_pole_chart_qry?: KiwoomChartRowDTO[];
  stk_stk_pole_chart_qry?: KiwoomChartRowDTO[];
  stk_mth_pole_chart_qry?: KiwoomChartRowDTO[];
  stk_yr_pole_chart_qry?: KiwoomChartRowDTO[];
}

export interface KiwoomStockListEntryDTO {
  stk_cd: string;
  stk_nm: string;
  mrkt_tp_cd: string;
}

export interface KiwoomStockListResponseDTO {
  return_code: number | string;
  return_msg: string;
  output?: KiwoomStockListEntryDTO[];
}

export interface KiwoomSnapshotDTO {
  stk_cd: string;
  stk_nm: string;
  cur_prc: string;
  base_pric: string;
  pred_pre: string;
  flu_rt: string;
  trde_qty: string;
  // ka10001 추가 필드: 주식기본정보요청
  per?: string;     // PER (주가수익비율)
  eps?: string;     // EPS (주당순이익)
  pbr?: string;     // PBR (주가순자산비율)
  roe?: string;     // ROE (자기자본이익률)
  bps?: string;     // BPS (주당순자산)
  siga_totl?: string; // 시가총액
}

export interface KiwoomIndustryListItemDTO {
  upj_cd: string;
  upj_nm: string;
}

export interface KiwoomIndustryListResponseDTO {
  return_code?: number | string;
  return_msg?: string;
  output?: KiwoomIndustryListItemDTO[];
}

export interface KiwoomIndustryStockItemDTO {
  stk_cd: string;
}

export interface KiwoomIndustryStocksResponseDTO {
  return_code?: number | string;
  return_msg?: string;
  output?: KiwoomIndustryStockItemDTO[];
}
