import { describe, expect, test } from "vitest";

import { formatInterval } from "@/lib/format";

describe("알림 간격 표기", () => {
  test("한 시간 미만은 분, 정시는 시간, 나머지는 시간과 분으로 쓴다", () => {
    expect(formatInterval(30)).toBe("30분");
    expect(formatInterval(60)).toBe("1시간");
    expect(formatInterval(90)).toBe("1시간 30분");
    expect(formatInterval(120)).toBe("2시간");
  });
});
