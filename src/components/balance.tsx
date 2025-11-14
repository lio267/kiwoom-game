"use client";

import { useGetAccountEvalQuery } from "@/hooks/kiwoom/useAccountEval";
import { addComma } from "@/lib/util/add-comma";

const formatAmount = (value?: string) => {
  const amount = Number(value ?? 0);
  return addComma(Number.isNaN(amount) ? 0 : amount);
};

export default function Balance() {
  const { data: evaluationBalence } = useGetAccountEvalQuery();
  const profit = Number(evaluationBalence?.tot_evlt_pl ?? 0);

  return (
    <div>
      <table>
        <tbody>
          <tr>
            <td>총 매입금액</td>
            <td>{`${formatAmount(evaluationBalence?.tot_pur_amt)}원`}</td>
          </tr>
          <tr>
            <td>총 평가금액</td>
            <td>{`${formatAmount(evaluationBalence?.tot_evlt_amt)}원`}</td>
          </tr>
          <tr>
            <td>손익</td>
            <td
              style={{
                color: profit > 0 ? "red" : "blue",
              }}
            >
              {`${formatAmount(evaluationBalence?.tot_evlt_pl)}원`}
            </td>
          </tr>
          <tr>
            <td>추정예수금</td>
            <td>{`${formatAmount(
              evaluationBalence?.prsm_dpst_aset_amt
            )}원`}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
