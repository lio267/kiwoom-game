"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { buildAiInsightsUrl } from "@/lib/utils";

type Theme = {
  id: string;
  name: string;
  stocks: string[];
};

type StockBasicInfo = {
  output: {
    stck_prpr: string; // 현재가
    prdy_vrss: string; // 전일대비
    prdy_ctrt: string; // 등락률
    acml_vol: string;  // 거래량
    stck_nm?: string;  // 종목명
  };
};

function StockRow({ code }: { code: string }) {
  const { data, isLoading, isError } = useQuery<StockBasicInfo>({
    queryKey: ["stock-basic", code],
    queryFn: async () => {
      const res = await fetch(`/api/stocks/${code}/basic`);
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    retry: false, // Don't retry failed requests
    staleTime: 1000 * 60, // Cache for 1 minute
  });

  if (isLoading) {
    return (
      <TableRow>
        <TableCell>{code}</TableCell>
        <TableCell>-</TableCell>
        <TableCell colSpan={4} className="text-center text-zinc-400">
          로딩 중...
        </TableCell>
      </TableRow>
    );
  }

  if (isError || !data?.output) {
    return (
      <TableRow className="opacity-50">
        <TableCell>{code}</TableCell>
        <TableCell className="text-zinc-400">-</TableCell>
        <TableCell colSpan={4} className="text-center text-zinc-400 text-xs">
          {isError ? "일시적 오류" : "데이터 없음"}
        </TableCell>
      </TableRow>
    );
  }

  const info = data.output;
  const price = Number(info.stck_prpr);
  const change = Number(info.prdy_vrss);
  const rate = Number(info.prdy_ctrt);
  const volume = Number(info.acml_vol);
  const name = info.stck_nm || code;
  const colorClass = change > 0 ? "text-red-500" : change < 0 ? "text-blue-500" : "";

  return (
    <TableRow className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
      <TableCell className="font-medium">
        <Link href={buildAiInsightsUrl({ code, name })} className="hover:underline">
          {code}
        </Link>
      </TableCell>
      <TableCell className="font-medium">{name}</TableCell>
      <TableCell className="text-right">{price.toLocaleString()}</TableCell>
      <TableCell className={`text-right ${colorClass}`}>
        {change > 0 ? "+" : ""}
        {change.toLocaleString()}
      </TableCell>
      <TableCell className={`text-right ${colorClass}`}>
        {change > 0 ? "+" : ""}
        {rate}%
      </TableCell>
      <TableCell className="text-right">{volume.toLocaleString()}</TableCell>
    </TableRow>
  );
}

export function ThemeStockTable({ themeId }: { themeId: string }) {
  const { data: theme, isLoading, error } = useQuery<Theme>({
    queryKey: ["theme", themeId],
    queryFn: async () => {
      const res = await fetch(`/api/themes/${themeId}`);
      if (!res.ok) throw new Error("Failed to fetch theme");
      return res.json();
    },
  });

  if (isLoading) return <div className="py-10 text-center">테마 정보를 불러오는 중...</div>;
  if (error || !theme) return <div className="py-10 text-center text-red-500">테마를 찾을 수 없습니다.</div>;

  return (
    <div className="w-full space-y-4">
      <h2 className="text-2xl font-bold">{theme.name} 종목 리스트</h2>
      <div className="w-full overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[120px]">종목코드</TableHead>
              <TableHead className="min-w-[150px]">종목명</TableHead>
              <TableHead className="text-right">현재가</TableHead>
              <TableHead className="text-right">전일대비</TableHead>
              <TableHead className="text-right">등락률</TableHead>
              <TableHead className="text-right">거래량</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {theme.stocks.map((code) => (
              <StockRow key={code} code={code} />
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
