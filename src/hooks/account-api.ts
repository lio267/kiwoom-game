import { useQuery } from "@tanstack/react-query";
import { AccountEval } from "@/lib/type/account-eval";
import { requestKiwoom } from "@/lib/util/kiwoom-fetcher";

// 계좌 평가잔고 내역요청 (kt00018)
export const useGetAccountEvalQuery = () => {
  return useQuery({
    queryKey: ["useGetAccountEvalQuery"],
    queryFn: async () => {
      return requestKiwoom<AccountEval>(
        "kt00018",
        "/api/dostk/acnt",
        {
          qry_tp: "1", // 합산
          dmst_stex_tp: "KRX", // 한국거래소
        }
      );
    },
  });
};
