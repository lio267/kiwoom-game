import { useQuery } from "@tanstack/react-query";
import { fetchAccountEval } from "@/lib/api/account";
import type { AccountEval } from "@/types";

export const useAccountEvalQuery = () => {
  return useQuery<AccountEval>({
    queryKey: ["useAccountEvalQuery"],
    queryFn: fetchAccountEval,
  });
};

export const useGetAccountEvalQuery = useAccountEvalQuery;
