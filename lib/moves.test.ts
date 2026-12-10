import { describe, expect, test } from "vitest";

import { MOVES, moveDescription, pickMove } from "@/lib/moves";

describe("스트레칭 동작", () => {
  test("PRODUCT.md가 정한 동작 10개를 순서대로 담는다", () => {
    expect(MOVES.map((m) => m.name)).toEqual([
      "목 옆으로 기울이기",
      "한 팔 가슴 앞으로 당기기",
      "어깨 뒤로 돌리기",
      "깍지 끼고 팔 위로 뻗기",
      "등 뒤로 깍지 끼고 가슴 펴기",
      "깍지 끼고 팔 앞으로 밀어 등 늘이기",
      "한 팔 위로 올려 옆구리 늘이기",
      "다리 펴고 발끝 당기기",
      "다리 꼬아 엉덩이 늘이기",
      "한 팔꿈치 머리 뒤로 당기기",
    ]);
    expect(new Set(MOVES.map((m) => m.id)).size).toBe(10);
  });

  test("설명 끝의 유지 시간은 현재 표시 시간과 같다", () => {
    const move = MOVES[0];
    expect(moveDescription(move, 10)).toBe(`${move.text} 10초 유지`);
    expect(moveDescription(move, 15)).toBe(`${move.text} 15초 유지`);
  });

  test("무작위로 고르되 직전과 같은 동작은 고르지 않는다", () => {
    for (let i = 0; i < MOVES.length; i++) {
      const prev = MOVES[i].id;
      for (const r of [0, 0.3, 0.5, 0.99]) {
        expect(pickMove(prev, () => r).id).not.toBe(prev);
      }
    }
  });

  test("난수에 따라 모든 동작이 나올 수 있다", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 100; i++) seen.add(pickMove(null, () => i / 100).id);
    expect(seen.size).toBe(10);
  });
});
