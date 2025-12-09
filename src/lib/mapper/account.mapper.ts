import type {
  AccountEval,
  AccountHolding,
  KiwoomAccountEvalDTO,
  KiwoomAccountEvalItemDTO,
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

const mapHolding = (item: KiwoomAccountEvalItemDTO): AccountHolding => ({
  code: item.stk_cd,
  name: item.stk_nm,
  evaluationProfit: toNumber(item.evlt_prft),
  profitRate: toNumber(item.prft_rt),
  purchasePrice: toNumber(item.pur_pric),
  previousClose: toNumber(item.pred_close_pric),
  quantity: toNumber(item.rmnd_qty),
  tradableQuantity: toNumber(item.trde_able_qty),
  currentPrice: toNumber(item.cur_prc),
  purchaseAmount: toNumber(item.pur_amt),
  evaluationAmount: toNumber(item.evlt_amt),
  positionWeight: toNumber(item.poss_rt),
});

export function mapAccountEval(dto: KiwoomAccountEvalDTO): AccountEval {
  return {
    totalPurchase: toPositive(dto.tot_pur_amt),
    totalValuation: toPositive(dto.tot_evlt_amt),
    pnl: toNumber(dto.tot_evlt_pl),
    pnlRate: toNumber(dto.tot_prft_rt),
    estimatedCash: toPositive(dto.prsm_dpst_aset_amt),
    loanAmount: toPositive(dto.tot_loan_amt),
    creditLoanAmount: toPositive(dto.tot_crd_loan_amt),
    creditLoanLossAmount: toPositive(dto.tot_crd_ls_amt),
    holdings: (dto.acnt_evlt_remn_indv_tot ?? []).map(mapHolding),
  };
}
