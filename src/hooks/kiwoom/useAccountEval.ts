import { useQuery } from "@tanstack/react-query";
import { AccountEval } from "@/lib/type/account-eval";
import { kiwoomFetch } from "@/lib/kiwoom/fetch/kiwoom-fetch";
import { TR } from "@/lib/kiwoom/fetch/endpoint-map";

export const useAccountEvalQuery = () => {
  return useQuery({
    queryKey: ["useAccountEvalQuery"],
    queryFn: async () => {
      return kiwoomFetch<AccountEval>(TR.ACCOUNT_EVAL, {
        qry_tp: "1", // 합산
        dmst_stex_tp: "KRX", // 한국거래소
      });
    },
  });
};

export const useGetAccountEvalQuery = useAccountEvalQuery;
