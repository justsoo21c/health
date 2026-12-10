const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** 분 단위 시각을 `8:30`으로 */
export function formatMinutes(minutes: number): string {
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

export function formatTime(date: Date): string {
  return formatMinutes(date.getHours() * 60 + date.getMinutes());
}

/** `12월 11일 (금) 8:30` */
export function formatDateTime(date: Date): string {
  return `${date.getMonth() + 1}월 ${date.getDate()}일 (${WEEKDAYS[date.getDay()]}) ${formatTime(date)}`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** 분 간격을 `30분`, `1시간`, `1시간 30분`으로 */
export function formatInterval(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}분`;
  return m === 0 ? `${h}시간` : `${h}시간 ${m}분`;
}
