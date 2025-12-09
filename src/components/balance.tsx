"use client";

import { useGetAccountEvalQuery } from "@/hooks/kiwoom/useAccountEval";
import { addComma } from "@/lib/util/add-comma";

const formatAmount = (value?: number) => {
  const amount = Number(value ?? 0);
  return addComma(Number.isFinite(amount) ? amount : 0);
};

export default function Balance() {
  const { data: evaluationBalence } = useGetAccountEvalQuery();
  const profit = evaluationBalence?.pnl ?? 0;

  return (
    <div>
      <table>
        <tbody>
          <tr>
            <td>총 매입금액</td>
            <td>{`${formatAmount(evaluationBalence?.totalPurchase)}원`}</td>
          </tr>
          <tr>
            <td>총 평가금액</td>
            <td>{`${formatAmount(evaluationBalence?.totalValuation)}원`}</td>
          </tr>
          <tr>
            <td>손익</td>
            <td
              style={{
                color: profit > 0 ? "red" : "blue",
              }}
            >
              {`${formatAmount(evaluationBalence?.pnl)}원`}
            </td>
          </tr>
          <tr>
            <td>추정예수금</td>
            <td>{`${formatAmount(evaluationBalence?.estimatedCash)}원`}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
