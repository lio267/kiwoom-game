export class KiwoomApiError extends Error {
  code?: number | string;

  constructor(message: string, code?: number | string) {
    super(message);
    this.name = "KiwoomApiError";
    this.code = code;
  }
}

export const isKiwoomSuccessCode = (code?: number | string) =>
  code === undefined || Number(code ?? 1) === 0;
