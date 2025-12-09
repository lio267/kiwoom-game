/**
 * 종목 심볼 관련 타입 정의
 */

export type SymbolInfo = {
  code: string;
  name: string;
  market: string;
};

export type SymbolMap = Map<string, SymbolInfo>;
