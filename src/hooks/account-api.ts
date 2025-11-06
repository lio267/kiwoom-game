import { useQuery } from "@tanstack/react-query";
import { kiwoomFetcher } from "@/lib/util/kiwoom-fetcher";
import { AccountEval } from "@/lib/type/account-eval";

// 계좌 평가잔고 내역요청 (kt00018)
export const useGetAccountEvalQuery = () => {
  return useQuery({
    queryKey: ["useGetAccountEvalQuery"],
    queryFn: async () => {
      const { data } = await kiwoomFetcher.post<AccountEval>(
        `/api/dostk/acnt`,
        {
          qry_tp: "1", // 합산
          dmst_stex_tp: "KRX", // 한국거래소
        },
        {
          headers: {
            "api-id": "kt00018",
          },
        }
      );

      if (data.return_code !== 0) {
        throw new Error(data.return_msg);
      }

      // console.log(data);
      return data;
    },
  });
};
