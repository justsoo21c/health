import { beforeEach, describe, expect, test } from "vitest";

import {
  DEFAULT_SETTINGS,
  DURATION_OPTIONS,
  HOUR_OPTIONS,
  INTERVAL_OPTIONS,
  loadSettings,
  loadSkip,
  saveSettings,
  saveSkip,
  validateHours,
} from "@/lib/settings";

beforeEach(() => localStorage.clear());

describe("설정", () => {
  test("처음 쓰는 사용자는 8:30–17:30, 30분 간격, 표시 시간 10초다", () => {
    expect(loadSettings(localStorage)).toEqual({ start: 510, end: 1050, duration: 10, interval: 30 });
    expect(DEFAULT_SETTINGS.duration).toBe(10);
  });

  test("표시 시간 선택지는 5, 10, 15, 20, 30, 60초다", () => {
    expect([...DURATION_OPTIONS]).toEqual([5, 10, 15, 20, 30, 60]);
  });

  test("알림 간격 선택지는 10, 15, 20, 30, 45, 60, 90, 120분이다", () => {
    expect([...INTERVAL_OPTIONS]).toEqual([10, 15, 20, 30, 45, 60, 90, 120]);
  });

  test("간격을 저장하기 전에 쓰던 설정은 간격 30분으로 읽는다", () => {
    localStorage.setItem("stretch-reminder:settings", JSON.stringify({ start: 540, end: 1080, duration: 15 }));
    expect(loadSettings(localStorage)).toEqual({ start: 540, end: 1080, duration: 15, interval: 30 });
  });

  test("업무 시간 선택 범위는 6:00–22:00의 30분 단위다", () => {
    expect(HOUR_OPTIONS[0]).toBe(360);
    expect(HOUR_OPTIONS.at(-1)).toBe(1320);
    expect(HOUR_OPTIONS).toHaveLength(33);
  });

  test("저장한 설정은 다시 읽어도 그대로다", () => {
    saveSettings(localStorage, { start: 540, end: 1080, duration: 30, interval: 45 });
    expect(loadSettings(localStorage)).toEqual({ start: 540, end: 1080, duration: 30, interval: 45 });
  });

  test("망가졌거나 범위 밖인 값은 기본값으로 되돌린다", () => {
    localStorage.setItem("stretch-reminder:settings", "{oops");
    expect(loadSettings(localStorage)).toEqual(DEFAULT_SETTINGS);
    localStorage.setItem(
      "stretch-reminder:settings",
      JSON.stringify({ start: 600, end: 500, duration: 7 }),
    );
    expect(loadSettings(localStorage)).toEqual(DEFAULT_SETTINGS);
    localStorage.setItem(
      "stretch-reminder:settings",
      JSON.stringify({ start: 540, end: 1080, duration: 10, interval: 7 }),
    );
    expect(loadSettings(localStorage)).toEqual(DEFAULT_SETTINGS);
  });

  test("끝 시각이 시작 시각과 같거나 이르면 오류 문구를 준다", () => {
    expect(validateHours(540, 540)).toBe("끝 시각은 시작 시각보다 늦어야 해요.");
    expect(validateHours(600, 540)).toBe("끝 시각은 시작 시각보다 늦어야 해요.");
    expect(validateHours(540, 570)).toBeNull();
  });
});

describe("1시간 쉬기 저장", () => {
  test("저장한 쉬기 정보를 다시 읽는다", () => {
    expect(loadSkip(localStorage)).toBeNull();
    saveSkip(localStorage, { from: 1000, until: 2000 });
    expect(loadSkip(localStorage)).toEqual({ from: 1000, until: 2000 });
  });
});
