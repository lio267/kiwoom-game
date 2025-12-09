/**
 * 상대 시간 표시 유틸리티
 */

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;

/**
 * Date를 상대 시간 문자열로 변환
 * @example "방금 전", "3분 전", "2시간 전", "3일 전"
 */
export function formatRelativeTime(date: Date | string): string {
  const target = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - target.getTime();

  if (diff < 0) {
    return "방금 전";
  }

  if (diff < MINUTE) {
    return "방금 전";
  }

  if (diff < HOUR) {
    const minutes = Math.floor(diff / MINUTE);
    return `${minutes}분 전`;
  }

  if (diff < DAY) {
    const hours = Math.floor(diff / HOUR);
    return `${hours}시간 전`;
  }

  if (diff < WEEK) {
    const days = Math.floor(diff / DAY);
    return `${days}일 전`;
  }

  if (diff < MONTH) {
    const weeks = Math.floor(diff / WEEK);
    return `${weeks}주 전`;
  }

  // 30일 이상이면 날짜로 표시
  return target.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * 기간 필터에 해당하는 시작 시간 계산
 */
export function getPeriodStartDate(period: "24h" | "7d" | "30d" | "all"): Date | null {
  const now = new Date();

  switch (period) {
    case "24h":
      return new Date(now.getTime() - DAY);
    case "7d":
      return new Date(now.getTime() - WEEK);
    case "30d":
      return new Date(now.getTime() - MONTH);
    case "all":
      return null;
  }
}
