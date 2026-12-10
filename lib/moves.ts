export type Move = { id: string; name: string; text: string };

/** PRODUCT.md가 정한 동작 10개. 설명은 한 줄, 유지 시간은 따로 붙인다. */
export const MOVES: Move[] = [
  { id: "neck-tilt", name: "목 옆으로 기울이기", text: "한 손으로 머리를 감싸 반대쪽으로 천천히 당겨요." },
  { id: "cross-arm", name: "한 팔 가슴 앞으로 당기기", text: "한 팔을 가슴 앞으로 뻗고 반대 팔로 감싸 몸쪽으로 당겨요." },
  { id: "shoulder-roll", name: "어깨 뒤로 돌리기", text: "어깨를 위로 올렸다가 뒤로 크게 돌려 내려요." },
  { id: "arm-reach", name: "깍지 끼고 팔 위로 뻗기", text: "깍지를 끼고 손바닥이 천장을 향하게 쭉 밀어 올려요." },
  { id: "chest-open", name: "등 뒤로 깍지 끼고 가슴 펴기", text: "등 뒤에서 깍지를 끼고 팔을 뒤로 당기며 가슴을 열어요." },
  { id: "back-round", name: "깍지 끼고 팔 앞으로 밀어 등 늘이기", text: "깍지를 끼고 팔을 앞으로 쭉 밀며 등을 둥글게 말아요." },
  { id: "side-bend", name: "한 팔 위로 올려 옆구리 늘이기", text: "한 팔을 머리 위로 올려 반대쪽으로 천천히 기울여요." },
  { id: "toe-pull", name: "다리 펴고 발끝 당기기", text: "한쪽 다리를 앞으로 펴고 발끝을 몸쪽으로 당겨요." },
  { id: "hip-stretch", name: "다리 꼬아 엉덩이 늘이기", text: "한쪽 발목을 반대쪽 무릎에 올리고 상체를 천천히 숙여요." },
  { id: "elbow-pull", name: "한 팔꿈치 머리 뒤로 당기기", text: "한 팔꿈치를 머리 뒤로 접고 반대 손으로 팔꿈치를 살며시 당겨요." },
];

export function moveDescription(move: Move, durationSec: number): string {
  return `${move.text} ${durationSec}초 유지`;
}

/** 무작위로 하나를 고르되, 직전에 보여 준 동작은 제외한다. */
export function pickMove(previousId: string | null, random: () => number = Math.random): Move {
  const pool = MOVES.filter((m) => m.id !== previousId);
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
}
