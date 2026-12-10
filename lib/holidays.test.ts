import { expect, test } from "vitest";

import { loadHolidayLookup } from "@/lib/holidays";

test("2026년 공휴일 이름을 찾는다: 기독탄신일과 지방선거일", async () => {
  const lookup = await loadHolidayLookup([2026]);
  expect(lookup("2026-12-25")).toBe("기독탄신일");
  expect(lookup("2026-06-03")).toBeTruthy();
  expect(lookup("2026-12-24")).toBeNull();
});

test("대체공휴일도 공휴일로 본다", async () => {
  const lookup = await loadHolidayLookup([2026]);
  // 2026-03-02는 삼일절(일요일)의 대체공휴일이다
  expect(lookup("2026-03-02")).toBeTruthy();
});

test("데이터가 없는 해는 공휴일이 없는 것으로 보고 오류 없이 넘어간다", async () => {
  const lookup = await loadHolidayLookup([2026, 2099]);
  expect(lookup("2099-01-01")).toBeNull();
  expect(lookup("2026-12-25")).toBe("기독탄신일");
});
