import { readTokenSnapshot } from "./token-storage";

export const getStoredKiwoomToken = (): string | null => {
  const { token } = readTokenSnapshot();
  return token;
};
