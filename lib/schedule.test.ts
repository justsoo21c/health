import { describe, expect, test } from "vitest";

import {
  SKIP_MINUTES,
  dueSlot,
  planFor,
  skipAfterClick,
  slotMinutes,
  type HolidayLookup,
} from "@/lib/schedule";

const hours = { start: 8 * 60 + 30, end: 17 * 60 + 30 };
const noHolidays: HolidayLookup = () => null;
const holidays: HolidayLookup = (key) =>
  ({ "2026-12-25": "기독탄신일", "2026-06-03": "전국동시지방선거" })[key] ?? null;
// 2026-12-10은 목요일
const at = (h: number, m = 0, day = 10, month = 12) =>
  new Date(2026, month - 1, day, h, m);
const hm = (d: Date) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;

describe("알림 시각", () => {
  test("기본 업무 시간 8:30–17:30은 끝 시각을 포함해 하루 19번이다", () => {
    const slots = slotMinutes(hours);
    expect(slots).toHaveLength(19);
    expect(slots[0]).toBe(8 * 60 + 30);
    expect(slots[1]).toBe(9 * 60);
    expect(slots[18]).toBe(17 * 60 + 30);
    expect(slots).toContain(12 * 60 + 30); // 점심시간도 포함
  });

  test("업무 시간을 바꾸면 알림 시각도 바뀐다", () => {
    expect(slotMinutes({ start: 9 * 60, end: 10 * 60 })).toEqual([540, 570, 600]);
  });
});

describe("홈 화면 상태 계산", () => {
  test("평일 업무 시간 중에는 다음 시각과 남은 알림 수, 목록을 준다", () => {
    const plan = planFor(at(10, 12), hours, noHolidays, null);
    expect(plan.kind).toBe("running");
    expect(hm(plan.next)).toBe("10:30");
    expect(plan.remaining).toBe(15);
    expect(plan.slots).toHaveLength(19);
    expect(plan.slots.filter((s) => s.state === "past")).toHaveLength(4);
    expect(plan.slots.filter((s) => s.state === "next")).toHaveLength(1);
  });

  test("업무 시작 전 평일에는 첫 시각이 다음 시각이다", () => {
    const plan = planFor(at(7, 0), hours, noHolidays, null);
    expect(plan.kind).toBe("running");
    expect(hm(plan.next)).toBe("8:30");
    expect(plan.remaining).toBe(19);
  });

  test("정각에 알림 시각과 같은 시점이면 그 시각은 지난 것으로 본다", () => {
    const plan = planFor(at(10, 30), hours, noHolidays, null);
    expect(hm(plan.next)).toBe("11:00");
  });

  test("목요일 저녁에는 업무 시간 끝 상태이고 다음 날 8:30을 보여 준다", () => {
    const plan = planFor(at(18, 0), hours, noHolidays, null);
    expect(plan.kind).toBe("ended");
    expect(plan.next).toEqual(at(8, 30, 11));
    expect(plan.remaining).toBe(0);
  });

  test("금요일 저녁이면 다음 근무일은 월요일이다", () => {
    const plan = planFor(at(18, 0, 11), hours, noHolidays, null);
    expect(plan.next).toEqual(at(8, 30, 14));
  });

  test("토요일은 쉬는 날이고 월요일 8:30을 보여 준다", () => {
    const plan = planFor(at(10, 0, 12), hours, noHolidays, null);
    expect(plan.kind).toBe("off");
    expect(plan.holidayName).toBeUndefined();
    expect(plan.next).toEqual(at(8, 30, 14));
  });

  test("2026-12-25 기독탄신일은 이름과 함께 12월 28일(월) 8:30을 보여 준다", () => {
    const plan = planFor(at(9, 0, 25), hours, holidays, null);
    expect(plan.kind).toBe("off");
    expect(plan.holidayName).toBe("기독탄신일");
    expect(plan.next).toEqual(at(8, 30, 28));
  });

  test("2026-06-03 선거일에는 알림이 없다", () => {
    const plan = planFor(at(9, 0, 3, 6), hours, holidays, null);
    expect(plan.kind).toBe("off");
    expect(plan.holidayName).toBe("전국동시지방선거");
  });

  test("연휴가 이어지면 그 뒤 첫 근무일을 찾는다", () => {
    const longBreak: HolidayLookup = (k) =>
      ["2026-12-25", "2026-12-28", "2026-12-29"].includes(k) ? "휴일" : null;
    const plan = planFor(at(9, 0, 25), hours, longBreak, null);
    expect(plan.next).toEqual(at(8, 30, 30));
  });
});

describe("알림을 눌러 닫은 뒤 1시간 쉬기", () => {
  test("10:30 알림을 누르면 11:00은 건너뛰고 11:30에 다시 알린다", () => {
    const skip = skipAfterClick(at(10, 30));
    expect(skip.until).toBe(at(10, 30).getTime() + SKIP_MINUTES * 60_000);

    const plan = planFor(at(10, 41), hours, noHolidays, skip);
    expect(plan.kind).toBe("resting");
    expect(hm(plan.next)).toBe("11:30");
    expect(plan.skipFrom).toEqual(at(10, 30));
    expect(plan.skipped.map(hm)).toEqual(["11:00"]);
    expect(plan.slots.filter((s) => s.state === "skip").map((s) => hm(s.time))).toEqual(["11:00"]);
    expect(plan.remaining).toBe(plan.slots.filter((s) => s.time > at(10, 41) && s.state !== "skip").length);
  });

  test("쉬는 시간이 끝나면 다시 평소 상태가 된다", () => {
    const skip = skipAfterClick(at(10, 30));
    const plan = planFor(at(11, 31), hours, noHolidays, skip);
    expect(plan.kind).toBe("running");
  });

  test("쉬는 중이어도 오늘 남은 알림이 없으면 다음 근무일을 보여 준다", () => {
    const skip = skipAfterClick(at(17, 30));
    const plan = planFor(at(17, 45), hours, noHolidays, skip);
    expect(plan.next).toEqual(at(8, 30, 11));
  });
});

describe("알림을 띄울 시점 판단", () => {
  const grace = 90_000;

  test("알림 시각이 되면 그 시각을 알려 준다", () => {
    const due = dueSlot(at(10, 30), hours, noHolidays, null, 0, grace);
    expect(due).toEqual(at(10, 30));
  });

  test("알림 시각 직후 1분 안에는 알려 준다", () => {
    const now = new Date(at(10, 30).getTime() + 59_000);
    expect(dueSlot(now, hours, noHolidays, null, 0, grace)).toEqual(at(10, 30));
  });

  test("이미 지나간 시각은 나중에 몰아서 띄우지 않는다", () => {
    const now = new Date(at(10, 30).getTime() + 5 * 60_000);
    expect(dueSlot(now, hours, noHolidays, null, 0, grace)).toBeNull();
    // 잠자기에서 한참 뒤에 깨어난 경우
    expect(dueSlot(at(15, 12), hours, noHolidays, null, 0, grace)).toBeNull();
  });

  test("같은 시각에는 한 번만 알려 준다", () => {
    const fired = at(10, 30).getTime();
    expect(dueSlot(new Date(fired + 2000), hours, noHolidays, null, fired, grace)).toBeNull();
  });

  test("알림 시각이 아닌 때와 업무 시간 밖에는 알리지 않는다", () => {
    expect(dueSlot(at(10, 15), hours, noHolidays, null, 0, grace)).toBeNull();
    expect(dueSlot(at(18, 0), hours, noHolidays, null, 0, grace)).toBeNull();
    expect(dueSlot(at(8, 0), hours, noHolidays, null, 0, grace)).toBeNull();
  });

  test("주말과 공휴일에는 알리지 않는다", () => {
    expect(dueSlot(at(10, 30, 12), hours, noHolidays, null, 0, grace)).toBeNull();
    expect(dueSlot(at(10, 30, 25), hours, holidays, null, 0, grace)).toBeNull();
  });

  test("쉬는 중에 건너뛰는 시각에는 알리지 않고 쉬는 시간이 끝난 시각에는 알린다", () => {
    const skip = skipAfterClick(at(10, 30));
    expect(dueSlot(at(11, 0), hours, noHolidays, skip, at(10, 30).getTime(), grace)).toBeNull();
    expect(dueSlot(at(11, 30), hours, noHolidays, skip, at(10, 30).getTime(), grace)).toEqual(at(11, 30));
  });
});

describe("알림 간격", () => {
  test("간격을 1분으로 줄이면 알림 시각이 1분마다 생긴다", () => {
    expect(slotMinutes({ start: 540, end: 545, interval: 1 })).toEqual([540, 541, 542, 543, 544, 545]);
  });

  test("간격을 정하지 않으면 30분이다", () => {
    expect(slotMinutes({ start: 540, end: 600 })).toEqual([540, 570, 600]);
    expect(slotMinutes({ start: 540, end: 660, interval: 45 })).toEqual([540, 585, 630]);
    expect(slotMinutes({ start: 510, end: 1050, interval: 60 })).toHaveLength(10);
  });

  test("1분 간격이면 매 분마다 알림 시각이 되고, 직전 분은 지난 시각이다", () => {
    const h = { start: 540, end: 700, interval: 1 };
    expect(dueSlot(at(10, 0), h, noHolidays, null, 0, 90_000)).toEqual(at(10, 0));
    expect(dueSlot(at(10, 1), h, noHolidays, null, at(10, 0).getTime(), 90_000)).toEqual(at(10, 1));
    const plan = planFor(new Date(2026, 11, 10, 10, 0, 30), h, noHolidays, null);
    expect(hm(plan.next)).toBe("10:01");
  });

  test("쉬는 날 무시를 켜면 주말과 공휴일에도 알린다", () => {
    const h = { start: 540, end: 700, interval: 1, ignoreDays: true };
    expect(dueSlot(at(10, 0, 12), h, noHolidays, null, 0, 90_000)).toEqual(at(10, 0, 12));
    expect(dueSlot(at(10, 0, 25), h, holidays, null, 0, 90_000)).toEqual(at(10, 0, 25));
    expect(planFor(at(9, 30, 12), h, noHolidays, null).kind).toBe("running");
  });

  test("쉬는 날 무시를 켜지 않으면 주말에는 알리지 않는다", () => {
    const h = { start: 540, end: 700, interval: 1 };
    expect(dueSlot(at(10, 0, 12), h, noHolidays, null, 0, 90_000)).toBeNull();
  });
});
