export type AccountEval = {
  tot_pur_amt: string; // 총매입금액
  tot_evlt_amt: string; // 총평가금액
  tot_evlt_pl: string; // 총평가손익
  tot_prft_rt: string; // 총수익률(%)
  prsm_dpst_aset_amt: string; // 추정예수금
  tot_loan_amt: string;
  tot_crd_loan_amt: string;
  tot_crd_ls_amt: string;
  acnt_evlt_remn_indv_tot: AccountEvalItem[];
  return_code: number;
  return_msg: string;
};

export type AccountEvalItem = {
  stk_cd: string;
  stk_nm: string;
  evlt_prft: string; // 평가손익
  prft_rt: string; // 수익률(%)
  pur_pric: string; // 매입단가
  pred_close_pric: string; // 전일종가
  rmnd_qty: string; // 잔고수량
  trde_able_qty: string; // 매도가능수량
  cur_prc: string; // 현재가
  pred_buyq: string;
  pred_sellq: string;
  tdy_buyq: string;
  tdy_sellq: string;
  pur_amt: string; // 매입금액
  pur_cmsn: string; // 매입수수료
  evlt_amt: string; // 평가금액
  sell_cmsn: string; // 매도수수료
  tax: string; // 세금
  sum_cmsn: string; // 수수료합계
  poss_rt: string; // 보유비중(%)
  crd_tp: string;
  crd_tp_nm: string;
  crd_loan_dt: string;
};
