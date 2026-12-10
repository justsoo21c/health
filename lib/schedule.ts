/** 알림 시각 계산. 모든 시각은 PC의 시계와 시간대(로컬)를 따른다. */

export const SKIP_MINUTES = 60;
const DAY_SEARCH_LIMIT = 400;

/** 하루 안의 분 단위 시각. 8:30 = 510 */
export type Hours = {
  start: number;
  end: number;
  /** 알림 간격(분). 정하지 않으면 30분. 개발 확인용. */
  step?: number;
  /** true면 주말과 공휴일에도 알린다. 개발 확인용. */
  ignoreDays?: boolean;
};
/** `YYYY-MM-DD`로 공휴일 이름을 찾는다. 공휴일이 아니면 null. */
export type HolidayLookup = (dateKey: string) => string | null;
/** 알림을 눌러 닫은 시각(from)부터 until까지 쉰다. 둘 다 epoch ms. */
export type Skip = { from: number; until: number };
export type SlotState = "past" | "next" | "upcoming" | "skip";
export type Plan = {
  kind: "running" | "resting" | "ended" | "off";
  /** 다음 알림 시각. 오늘 남은 알림이 없으면 다음 근무일의 첫 시각. */
  next: Date;
  /** 오늘 남은 알림 수(건너뛰는 시각 제외) */
  remaining: number;
  slots: { time: Date; state: SlotState }[];
  holidayName?: string;
  skipFrom?: Date;
  skipped: Date[];
};

export function dateKey(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function slotMinutes(hours: Hours): number[] {
  const out: number[] = [];
  for (let t = hours.start; t <= hours.end; t += hours.step ?? 30) out.push(t);
  return out;
}

function atMinutes(day: Date, minutes: number): Date {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes);
}

function slotsOn(day: Date, hours: Hours): Date[] {
  return slotMinutes(hours).map((m) => atMinutes(day, m));
}

/** 쉬는 날이면 이유를, 근무일이면 null을 준다. */
function dayOff(day: Date, holidays: HolidayLookup): { name?: string } | null {
  const holiday = holidays(dateKey(day));
  if (holiday) return { name: holiday };
  const weekday = day.getDay();
  return weekday === 0 || weekday === 6 ? {} : null;
}

function nextWorkdayFirstSlot(from: Date, hours: Hours, holidays: HolidayLookup): Date {
  const day = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (let i = 0; i < DAY_SEARCH_LIMIT; i++) {
    day.setDate(day.getDate() + 1);
    if (!dayOff(day, holidays)) return atMinutes(day, hours.start);
  }
  return atMinutes(day, hours.start);
}

export function skipAfterClick(slot: Date): Skip {
  return { from: slot.getTime(), until: slot.getTime() + SKIP_MINUTES * 60_000 };
}

function isSkipped(slot: Date, skip: Skip | null): boolean {
  return skip != null && slot.getTime() > skip.from && slot.getTime() < skip.until;
}

export function planFor(
  now: Date,
  hours: Hours,
  holidays: HolidayLookup,
  skip: Skip | null,
): Plan {
  const off = hours.ignoreDays ? null : dayOff(now, holidays);
  if (off) {
    return {
      kind: "off",
      next: nextWorkdayFirstSlot(now, hours, holidays),
      remaining: 0,
      slots: [],
      holidayName: off.name,
      skipped: [],
    };
  }

  const resting = skip != null && now.getTime() < skip.until;
  const today = slotsOn(now, hours);
  const upcoming = today.filter((t) => t.getTime() > now.getTime() && !isSkipped(t, skip));
  const next = upcoming[0];

  const slots = today.map((time) => {
    let state: SlotState = "upcoming";
    if (time.getTime() <= now.getTime()) state = "past";
    else if (isSkipped(time, skip)) state = "skip";
    else if (next && time.getTime() === next.getTime()) state = "next";
    return { time, state };
  });
  const skipped = resting
    ? slots.filter((s) => s.state === "skip").map((s) => s.time)
    : [];

  const base = {
    next: next ?? nextWorkdayFirstSlot(now, hours, holidays),
    remaining: upcoming.length,
    slots,
    skipped,
  };
  if (resting) return { ...base, kind: "resting", skipFrom: new Date(skip.from) };
  return { ...base, kind: next ? "running" : "ended" };
}

/**
 * 지금 알려야 할 알림 시각을 준다. 없으면 null.
 * 예정 시각 직후 graceMs 안에서만 알리므로, 지나간 시각을 나중에 몰아서 띄우지 않는다.
 */
export function dueSlot(
  now: Date,
  hours: Hours,
  holidays: HolidayLookup,
  skip: Skip | null,
  lastFired: number,
  graceMs: number,
): Date | null {
  if (!hours.ignoreDays && dayOff(now, holidays)) return null;
  const t = now.getTime();
  return (
    slotsOn(now, hours).findLast(
      (slot) =>
        slot.getTime() <= t &&
        t - slot.getTime() < graceMs &&
        slot.getTime() > lastFired &&
        !isSkipped(slot, skip),
    ) ?? null
  );
}
