import { getHolidayPreset } from "@hyunbinseo/holidays-kr";

import type { HolidayLookup } from "@/lib/schedule";

/**
 * 주어진 해들의 한국 공휴일을 불러와 날짜로 찾는 함수를 만든다.
 * 패키지에 데이터가 없는 해(RangeError)는 공휴일이 없는 것으로 본다.
 * 2028년 이후 데이터가 나오면 의존성을 갱신한다(스펙 Deferred points).
 */
export async function loadHolidayLookup(years: number[]): Promise<HolidayLookup> {
  const names = new Map<string, string>();
  await Promise.all(
    years.map(async (year) => {
      try {
        const preset = await getHolidayPreset(String(year) as never);
        for (const [key, list] of Object.entries(preset)) names.set(key, list.join(", "));
      } catch (e) {
        if (!(e instanceof RangeError)) throw e;
      }
    }),
  );
  return (key) => names.get(key) ?? null;
}
