/**
 * 스트레칭 동작 그림. 책상에 앉은 같은 캐릭터가 동작을 하고, 움직이는 방향은 오렌지 화살표로 보인다.
 * 스타일은 docs/specs/stretch-reminder/prototype.html의 "알림 그림"과 style-reference.png를 따른다.
 * 알림 이미지는 2:1(364×180)이다.
 */

export const ART_WIDTH = 364;
export const ART_HEIGHT = 180;

const INK = "#3a3a3a";
const SKIN = "#f1f0ec";
const ORANGE = "#e2673f";

const STYLE = `
  .o{fill:none;stroke:${INK};stroke-width:15;stroke-linecap:round;stroke-linejoin:round}
  .i{fill:none;stroke:${SKIN};stroke-width:10;stroke-linecap:round;stroke-linejoin:round}
  .l{stroke:${INK};stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round}
  .a{fill:none;stroke:${ORANGE};stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
  .bo{fill:none;stroke:${INK};stroke-width:34;stroke-linecap:round;stroke-linejoin:round}
  .bi{fill:none;stroke:${SKIN};stroke-width:29;stroke-linecap:round;stroke-linejoin:round}
  .g{fill:none;stroke:#b9b8b2;stroke-width:2.5;stroke-dasharray:5 5;stroke-linecap:round}
`;

/** 두꺼운 선으로 그린 팔다리 */
const limb = (d: string) => `<path class="o" d="${d}"/><path class="i" d="${d}"/>`;
const arrow = (d: string) => `<path class="a" marker-end="url(#ah)" d="${d}"/>`;
const body = (d: string) => `<path class="bo" d="${d}"/><path class="bi" d="${d}"/>`;
const hand = (x: number, y: number, r = 6.5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${SKIN}" class="l"/>`;

const CHAIR = `<rect x="134" y="80" width="96" height="66" rx="16" fill="#c9c8c3" class="l"/>`;
const DESK = `
  <rect x="22" y="140" width="320" height="13" rx="3" fill="${ORANGE}" class="l"/>
  <rect x="26" y="153" width="312" height="7" fill="#e7e6e1" class="l"/>
  <rect x="40" y="160" width="9" height="22" fill="#d2d1cc" class="l"/>
  <rect x="315" y="160" width="9" height="22" fill="#d2d1cc" class="l"/>
  <path d="M52,140 L60,118 L112,118 L104,140 Z" fill="#e7e6e1" class="l"/>
  <path d="M40,140 L118,140" class="l" fill="none"/>
  <rect x="282" y="120" width="20" height="20" rx="3" fill="${SKIN}" class="l"/>
  <path d="M302,125 q8,0 8,7 q0,6 -8,6" fill="none" class="l"/>`;
const TORSO = `
  <path d="M146,100 C160,90 204,90 218,100 L226,141 L138,141 Z" fill="${SKIN}" class="l"/>
  <path d="M174,92 L182,104 L190,92" fill="none" class="l"/>`;
const HEAD = `
  <rect x="175" y="76" width="14" height="14" fill="${SKIN}" class="l"/>
  <ellipse cx="182" cy="60" rx="19" ry="21" fill="${SKIN}" class="l"/>
  <path d="M162,58 C158,36 176,30 186,34 C196,28 210,40 202,56 C198,46 190,44 182,46 C174,44 166,48 162,58 Z" fill="#5a5a5a" class="l"/>
  <circle cx="175" cy="62" r="1.8" fill="${INK}"/><circle cx="189" cy="62" r="1.8" fill="${INK}"/>
  <path d="M177,70 q5,4 10,0" fill="none" class="l"/>`;
/** 옆모습 머리. dir=1이면 오른쪽, -1이면 왼쪽을 본다. (cx, cy)는 머리 중심. */
const headSide = (cx: number, cy: number, dir: 1 | -1) => `
  <g transform="translate(${cx} ${cy}) scale(${dir} 1)">
    <ellipse cx="0" cy="0" rx="19" ry="21" fill="${SKIN}" class="l"/>
    <path d="M18,2 L25,9 L17,10" fill="${SKIN}" class="l"/>
    <path d="M-19,2 C-24,-20 -4,-27 8,-20 C16,-14 17,-8 15,-4 C8,-12 -4,-12 -9,-6 C-12,-2 -14,4 -19,2 Z" fill="#5a5a5a" class="l"/>
    <circle cx="9" cy="-1" r="1.8" fill="${INK}"/>
    <path d="M7,10 q5,2 9,0" fill="none" class="l"/>
  </g>`;

const wrap = (body: string, label: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ART_WIDTH} ${ART_HEIGHT}" width="${ART_WIDTH}" height="${ART_HEIGHT}" role="img" aria-label="${label}">
<style>${STYLE}</style>
<defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M1,1 L9,5 L1,9" fill="none" stroke="${ORANGE}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>
<rect width="${ART_WIDTH}" height="${ART_HEIGHT}" fill="#f4f3ef"/>
${body}
</svg>`;

/** 옆모습 장면: 의자(등받이·좌석·다리)와 바닥. 사람의 엉덩이는 (176,118)이다. */
const SIDE_CHAIR = `
  <rect x="0" y="168" width="364" height="12" fill="#e7e6e1"/>
  <path d="M0,168 L364,168" class="l" fill="none"/>
  <rect x="138" y="62" width="12" height="68" rx="5" fill="#c9c8c3" class="l"/>
  <rect x="138" y="124" width="84" height="10" rx="4" fill="#c9c8c3" class="l"/>
  <rect x="176" y="134" width="8" height="32" fill="#d2d1cc" class="l"/>
  <rect x="158" y="164" width="44" height="5" rx="2" fill="#d2d1cc" class="l"/>`;
/** 의자 앞의 책상과 노트북 (옆모습) */
const SIDE_DESK = `
  <rect x="268" y="102" width="92" height="10" rx="3" fill="${ORANGE}" class="l"/>
  <rect x="346" y="112" width="8" height="56" fill="#d2d1cc" class="l"/>
  <path d="M296,102 L330,102 L322,78 L300,78 Z" fill="#e7e6e1" class="l"/>`;
/** 앉은 다리: 허벅지는 앞으로, 정강이는 아래로, 발은 앞으로 */
const SIDE_LEGS = `${limb("M176,120 L240,120 L240,162")}${limb("M240,163 L262,164")}`;
/** 곧게 앉은 몸통 (엉덩이 → 어깨) */
const SIDE_TORSO = body("M177,114 L180,74");

type Art = { label: string; body: string };

const ARTS: Record<string, Art> = {
  "neck-tilt": {
    label: "목 옆으로 기울이기",
    body: `${CHAIR}${TORSO}
      ${limb("M150,104 C140,118 140,132 160,138")}
      <g transform="rotate(24 182 88)">${HEAD}</g>
      ${limb("M214,104 C236,86 236,58 222,40 C214,32 200,34 194,40")}
      ${hand(192, 42, 7)}
      ${DESK}
      ${arrow("M246,38 C262,52 264,72 254,88")}`,
  },

  "chin-tuck": {
    label: "턱 당기기",
    body: `${SIDE_CHAIR}${SIDE_DESK}${SIDE_LEGS}${SIDE_TORSO}
      <ellipse cx="204" cy="46" rx="19" ry="21" fill="none" class="g"/>
      <path d="M222,48 L229,55 L221,56" fill="none" class="g"/>
      ${headSide(184, 46, 1)}
      ${limb("M182,80 C204,92 224,86 222,64")}
      ${hand(222, 62, 6)}
      ${arrow("M246,46 L226,46")}`,
  },

  "shoulder-roll": {
    label: "어깨 뒤로 돌리기",
    body: `${SIDE_CHAIR}${SIDE_DESK}${SIDE_LEGS}${SIDE_TORSO}
      ${limb("M180,82 C192,100 196,112 214,120")}
      <circle cx="180" cy="78" r="9" fill="${SKIN}" class="l"/>
      ${headSide(184, 46, 1)}
      <path class="a" marker-end="url(#ah)" d="M204,58 C176,34 128,52 130,84 C132,108 154,114 168,104"/>`,
  },

  "arm-reach": {
    label: "깍지 끼고 팔 위로 뻗기",
    body: `${CHAIR}${TORSO}${HEAD}
      ${limb("M150,102 C146,74 156,40 176,14")}
      ${limb("M214,102 C218,74 208,40 188,14")}
      <ellipse cx="182" cy="12" rx="11" ry="8" fill="${SKIN}" class="l"/>
      <path d="M176,8 L176,16 M182,6 L182,17 M188,8 L188,16" class="l" fill="none"/>
      ${DESK}
      ${arrow("M124,96 L124,40")}
      ${arrow("M240,96 L240,40")}`,
  },

  "chest-open": {
    label: "등 뒤로 깍지 끼고 가슴 펴기",
    body: `${SIDE_CHAIR}${SIDE_DESK}${SIDE_LEGS}
      ${body("M177,114 C178,100 184,86 187,72")}
      ${headSide(192, 44, 1)}
      ${limb("M182,82 C170,96 158,110 150,122")}
      ${hand(148, 124, 7)}
      ${arrow("M136,116 L112,128")}
      ${arrow("M214,96 L238,90")}`,
  },

  "seated-twist": {
    label: "앉아서 상체 비틀기",
    body: `${CHAIR}
      <path d="M154,100 C166,90 206,92 216,102 L222,141 L144,141 Z" fill="${SKIN}" class="l"/>
      <path d="M180,93 L188,105 L194,94" fill="none" class="l"/>
      ${limb("M156,104 C140,108 128,100 136,86")}
      ${hand(137, 85)}
      <g transform="translate(-8 0) rotate(-6 182 88)">${HEAD}</g>
      ${limb("M212,106 C204,124 182,130 156,128")}
      ${hand(154, 128)}
      ${DESK}
      ${arrow("M246,104 C238,124 210,132 182,132")}`,
  },

  "wrist-pull": {
    label: "팔 앞으로 뻗어 손목 당기기",
    body: `${SIDE_CHAIR}${SIDE_DESK}${SIDE_LEGS}${SIDE_TORSO}
      ${headSide(184, 46, 1)}
      ${limb("M182,80 C206,84 232,82 252,80")}
      <rect x="248" y="52" width="14" height="32" rx="6" fill="${SKIN}" class="l"/>
      ${limb("M184,86 C200,110 232,104 258,64")}
      ${hand(262, 56, 6)}
      ${arrow("M290,56 L268,56")}`,
  },

  "toe-pull": {
    label: "다리 펴고 발끝 당기기",
    body: `${SIDE_CHAIR}
      ${limb("M176,120 L226,120 L226,162")}${limb("M226,163 L246,164")}
      ${limb("M176,120 L296,126")}
      <rect x="292" y="96" width="14" height="40" rx="6" fill="${SKIN}" class="l"/>
      ${body("M178,114 C186,100 194,88 202,76")}
      ${headSide(212, 50, 1)}
      ${limb("M204,82 C236,86 270,92 296,98")}
      ${hand(298, 96, 6)}
      ${arrow("M334,104 L312,104")}`,
  },

  "hip-stretch": {
    label: "다리 꼬아 엉덩이 늘이기",
    body: `<rect x="0" y="168" width="364" height="12" fill="#e7e6e1"/>
      <path d="M0,168 L364,168" class="l" fill="none"/>
      <rect x="134" y="52" width="96" height="76" rx="16" fill="#c9c8c3" class="l"/>
      <rect x="124" y="130" width="116" height="10" rx="4" fill="#c9c8c3" class="l"/>
      <rect x="178" y="140" width="8" height="26" fill="#d2d1cc" class="l"/>
      <rect x="160" y="164" width="44" height="5" rx="2" fill="#d2d1cc" class="l"/>
      <path d="M146,100 C160,90 204,90 218,100 L224,134 L140,134 Z" fill="${SKIN}" class="l"/>
      <path d="M174,92 L182,104 L190,92" fill="none" class="l"/>
      <g transform="translate(0 4) rotate(-5 182 88)">${HEAD}</g>
      ${limb("M204,130 L238,134 L240,162")}${limb("M240,163 L262,165")}
      ${limb("M166,128 L104,104")}
      ${limb("M104,104 L226,122")}
      <path d="M226,112 L250,114 L250,130 L226,128 Z" fill="${SKIN}" class="l"/>
      ${limb("M150,104 C130,100 112,96 106,100")}
      ${hand(106, 98, 6.5)}
      ${arrow("M86,70 L90,92")}`,
  },

  "forward-bend": {
    label: "앉아서 상체 앞으로 숙이기",
    body: `${SIDE_CHAIR}${SIDE_LEGS}
      ${body("M176,112 C196,96 216,100 232,116")}
      ${limb("M214,106 C234,124 246,146 250,164")}
      ${headSide(248, 130, 1)}
      ${arrow("M190,64 C220,52 258,66 272,104")}`,
  },
};

export function stretchArtSvg(moveId: string): string {
  const art = ARTS[moveId];
  if (!art) throw new Error(`알 수 없는 동작 그림: ${moveId}`);
  return wrap(art.body, art.label);
}

export const ART_IDS = Object.keys(ARTS);
