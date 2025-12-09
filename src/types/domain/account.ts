export interface AccountHolding {
  code: string;
  name: string;
  evaluationProfit: number;
  profitRate: number;
  purchasePrice: number;
  previousClose: number;
  quantity: number;
  tradableQuantity: number;
  currentPrice: number;
  purchaseAmount: number;
  evaluationAmount: number;
  positionWeight: number;
}

export interface AccountEval {
  totalPurchase: number;
  totalValuation: number;
  pnl: number;
  pnlRate: number;
  estimatedCash: number;
  loanAmount: number;
  creditLoanAmount: number;
  creditLoanLossAmount: number;
  holdings: AccountHolding[];
}
