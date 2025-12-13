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

/**
 * ka10059 종목별투자자기관별요청 응답 항목 DTO
 * 실제 키움 API 응답 필드명 기준
 */
export interface KiwoomInvestorByStockItemDTO {
  dt?: string;              // 일자 (YYYYMMDD)
  cur_prc?: string;         // 현재가
  pre_sig?: string;         // 대비기호
  pred_pre?: string;        // 전일대비
  flu_rt?: string;          // 등락율
  acc_trde_qty?: string;    // 누적거래량
  acc_trde_prica?: string;  // 누적거래대금
  // 투자자별
  ind_invsr?: string;       // 개인투자자
  frgnr_invsr?: string;     // 외국인투자자
  orgn?: string;            // 기관계
  // 기관 세부
  fnnc_invt?: string;       // 금융투자
  insrnc?: string;          // 보험
  invtrt?: string;          // 투신
  etc_fnnc?: string;        // 기타금융
  bank?: string;            // 은행
  penfnd_etc?: string;      // 연기금등
  samo_fund?: string;       // 사모펀드
  natn?: string;            // 국가
  etc_corp?: string;        // 기타법인
  natfor?: string;          // 내외국인
}

/**
 * ka10059 종목별투자자기관별요청 응답 DTO
 */
export interface KiwoomInvestorByStockResponseDTO {
  return_code?: number | string;
  return_msg?: string;
  stk_invsr_orgn?: KiwoomInvestorByStockItemDTO[];
}
