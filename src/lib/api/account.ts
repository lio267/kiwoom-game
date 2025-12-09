import type { AccountEval, KiwoomAccountEvalDTO } from "@/types";
import { kiwoomFetch } from "@/lib/kiwoom/fetch/kiwoom-fetch";
import { TR } from "@/lib/kiwoom/fetch/endpoint-map";
import { mapAccountEval } from "@/lib/mapper/account.mapper";

export async function fetchAccountEval(): Promise<AccountEval> {
  const dto = await kiwoomFetch<KiwoomAccountEvalDTO>(TR.ACCOUNT_EVAL, {
    qry_tp: "1",
    dmst_stex_tp: "KRX",
  });
  return mapAccountEval(dto);
}
