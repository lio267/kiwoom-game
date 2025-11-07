export const KIWOOM_ACCESS_TOKEN_KEY = "KIWOOM_ACCESS_TOKEN";

const isBrowser = () => typeof window !== "undefined";

export const getAccessToken = (): string | null => {
  if (!isBrowser()) {
    return null;
  }
  return (
    window.localStorage.getItem(KIWOOM_ACCESS_TOKEN_KEY) ||
    window.sessionStorage.getItem("kwAccessToken")
  );
};

export const setAccessToken = (token: string) => {
  if (!isBrowser()) {
    return;
  }
  window.localStorage.setItem(KIWOOM_ACCESS_TOKEN_KEY, token);
};

export const clearAccessToken = () => {
  if (!isBrowser()) {
    return;
  }
  window.localStorage.removeItem(KIWOOM_ACCESS_TOKEN_KEY);
  window.sessionStorage.removeItem("kwAccessToken");
};
