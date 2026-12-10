import { describe, expect, test } from "vitest";

import { MOVES } from "@/lib/moves";
import { ART_HEIGHT, ART_IDS, ART_WIDTH, stretchArtSvg } from "@/lib/stretch-art";

describe("동작 그림", () => {
  test("동작 10개마다 그림이 하나씩 있다", () => {
    expect([...ART_IDS].sort()).toEqual(MOVES.map((m) => m.id).sort());
    for (const move of MOVES) {
      const svg = stretchArtSvg(move.id);
      expect(svg).toContain("<svg");
      expect(svg).toContain(`aria-label="${move.name}"`);
    }
  });

  test("그림 비율은 2:1이고 알림 폭 364px에 맞춘다", () => {
    expect(ART_WIDTH).toBe(364);
    expect(ART_WIDTH / ART_HEIGHT).toBeCloseTo(2, 1);
    for (const move of MOVES) {
      expect(stretchArtSvg(move.id)).toContain(`viewBox="0 0 ${ART_WIDTH} ${ART_HEIGHT}"`);
    }
  });

  test("움직이는 방향을 오렌지 화살표로 표시한다", () => {
    for (const move of MOVES) {
      expect(stretchArtSvg(move.id)).toContain('marker-end="url(#ah)"');
    }
  });

  test("모르는 동작 번호는 오류를 낸다", () => {
    expect(() => stretchArtSvg("nope")).toThrow();
  });
});
