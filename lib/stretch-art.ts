/**
 * 스트레칭 동작 그림. 책상에 앉은 같은 캐릭터가 동작을 하고, 움직이는 방향은 오렌지 화살표로 보인다.
 * 스타일은 docs/specs/stretch-reminder/prototype.html의 "알림 그림"과 style-reference.png를 따른다.
 * 알림 이미지는 2:1(364×180)이다.
 */

export const ART_WIDTH = 364;
export const ART_HEIGHT = 180;

const INK = "#4a433e";
const SKIN = "#f8dcc8";
const SHIRT = "#ece7de";
const PANTS = "#96918a";
const SHOE = "#fbf9f4";
const HAIR = "#6a4e3c";
const ORANGE = "#e2673f";
const WALL = "#f7f5f0";

const STYLE = `
  .o{fill:none;stroke:${INK};stroke-width:14;stroke-linecap:round;stroke-linejoin:round}
  .i{fill:none;stroke:${SHIRT};stroke-width:10.4;stroke-linecap:round;stroke-linejoin:round}
  .po{fill:none;stroke:${INK};stroke-width:16;stroke-linecap:round;stroke-linejoin:round}
  .pi{fill:none;stroke:${PANTS};stroke-width:12.4;stroke-linecap:round;stroke-linejoin:round}
  .so{fill:none;stroke:${INK};stroke-width:13;stroke-linecap:round;stroke-linejoin:round}
  .si{fill:none;stroke:${SHOE};stroke-width:9.4;stroke-linecap:round;stroke-linejoin:round}
  .l{stroke:${INK};stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
  .a{fill:none;stroke:${ORANGE};stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
  .bo{fill:none;stroke:${INK};stroke-width:33;stroke-linecap:round;stroke-linejoin:round}
  .bi{fill:none;stroke:${SHIRT};stroke-width:29.2;stroke-linecap:round;stroke-linejoin:round}
  .g{fill:none;stroke:#b9b8b2;stroke-width:2.5;stroke-dasharray:5 5;stroke-linecap:round}
`;

/** 두꺼운 선으로 그린 팔다리 */
const limb = (d: string) => `<path class="o" d="${d}"/><path class="i" d="${d}"/>`;
const leg = (d: string) => `<path class="po" d="${d}"/><path class="pi" d="${d}"/>`;
const shoe = (d: string) => `<path class="so" d="${d}"/><path class="si" d="${d}"/>`;
const arrow = (d: string) => `<path class="a" marker-end="url(#ah)" d="${d}"/>`;
const body = (d: string) => `<path class="bo" d="${d}"/><path class="bi" d="${d}"/>`;
const hand = (x: number, y: number, r = 6.5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${SKIN}" class="l"/>`;

const CHAIR = `<rect x="134" y="80" width="96" height="66" rx="16" fill="#c3ccd3" class="l"/>`;
const DESK = `
  <rect x="22" y="140" width="320" height="13" rx="4" fill="#e6caa5" class="l"/>
  <rect x="26" y="153" width="312" height="7" fill="#ece8e0" class="l"/>
  <rect x="40" y="160" width="9" height="22" fill="#d3dade" class="l"/>
  <rect x="315" y="160" width="9" height="22" fill="#d3dade" class="l"/>
  <path d="M52,140 L60,118 L112,118 L104,140 Z" fill="#ece8e0" class="l"/>
  <path d="M40,140 L118,140" class="l" fill="none"/>
  <rect x="318" y="124" width="16" height="16" rx="3" fill="#d6dfd0" class="l"/>
  <path d="M326,124 C319,112 324,104 327,100 C330,106 334,114 326,124 Z M326,124 C333,116 341,114 344,110 C343,120 337,124 326,124 Z" fill="#9fc08f" class="l"/>
  <rect x="282" y="122" width="18" height="18" rx="4" fill="#fbf9f4" class="l"/>
  <path d="M300,127 q7,0 7,6 q0,5 -7,5" fill="none" class="l"/>`;
const TORSO = `
  <path d="M146,100 C160,90 204,90 218,100 L226,141 L138,141 Z" fill="${SHIRT}" class="l"/>
  <path d="M174,92 L182,104 L190,92" fill="none" class="l"/>`;
const HEAD = `
  <rect x="175" y="76" width="14" height="14" fill="${SKIN}" class="l"/>
  <ellipse cx="182" cy="60" rx="19" ry="21" fill="${SKIN}" class="l"/>
  <path d="M162,58 C158,36 176,30 186,34 C196,28 210,40 202,56 C198,46 190,44 182,46 C174,44 166,48 162,58 Z" fill="${HAIR}" class="l"/>
  <ellipse cx="170" cy="67" rx="4" ry="2.6" fill="#f2a79a" opacity=".55"/><ellipse cx="194" cy="67" rx="4" ry="2.6" fill="#f2a79a" opacity=".55"/>
  <circle cx="175" cy="62" r="1.8" fill="${INK}"/><circle cx="189" cy="62" r="1.8" fill="${INK}"/>
  <path d="M171,57 q4,-3 7,-1 M186,56 q4,-2 7,1" fill="none" class="l"/>
  <path d="M177,70 q5,4 10,0" fill="none" class="l"/>`;
/** 옆모습 머리. dir=1이면 오른쪽, -1이면 왼쪽을 본다. (cx, cy)는 머리 중심. */
const headSide = (cx: number, cy: number, dir: 1 | -1) => `
  <g transform="translate(${cx} ${cy}) scale(${dir} 1)">
    <ellipse cx="0" cy="0" rx="19" ry="21" fill="${SKIN}" class="l"/>
    <path d="M18,2 L25,9 L17,10" fill="${SKIN}" class="l"/>
    <path d="M-19,2 C-24,-20 -4,-27 8,-20 C16,-14 17,-8 15,-4 C8,-12 -4,-12 -9,-6 C-12,-2 -14,4 -19,2 Z" fill="${HAIR}" class="l"/>
    <ellipse cx="6" cy="7" rx="4" ry="2.6" fill="#f2a79a" opacity=".55"/>
    <circle cx="9" cy="-1" r="1.8" fill="${INK}"/>
    <path d="M7,10 q5,2 9,0" fill="none" class="l"/>
  </g>`;

const wrap = (body: string, label: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ART_WIDTH} ${ART_HEIGHT}" width="${ART_WIDTH}" height="${ART_HEIGHT}" role="img" aria-label="${label}">
<style>${STYLE}</style>
<defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M1,1 L9,5 L1,9" fill="none" stroke="${ORANGE}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>
<rect width="${ART_WIDTH}" height="${ART_HEIGHT}" fill="${WALL}"/>
${body}
</svg>`;

/** 옆모습 장면: 의자(등받이·좌석·다리)와 바닥. 사람의 엉덩이는 (176,118)이다. */
const SIDE_CHAIR = `
  <rect x="0" y="168" width="364" height="12" fill="#ece8e0"/>
  <path d="M0,168 L364,168" class="l" fill="none"/>
  <rect x="138" y="62" width="12" height="68" rx="5" fill="#c3ccd3" class="l"/>
  <rect x="138" y="124" width="84" height="10" rx="4" fill="#c3ccd3" class="l"/>
  <rect x="176" y="134" width="8" height="32" fill="#d3dade" class="l"/>
  <rect x="158" y="164" width="44" height="5" rx="2" fill="#d3dade" class="l"/>`;
/** 의자 앞의 책상과 노트북 (옆모습) */
const SIDE_DESK = `
  <rect x="268" y="102" width="92" height="10" rx="4" fill="#e6caa5" class="l"/>
  <rect x="330" y="86" width="14" height="16" rx="3" fill="#d6dfd0" class="l"/>
  <path d="M337,86 C330,74 336,66 339,62 C342,68 346,76 337,86 Z M337,86 C344,78 352,76 355,72 C354,82 348,86 337,86 Z" fill="#9fc08f" class="l"/>
  <rect x="346" y="112" width="8" height="56" fill="#d3dade" class="l"/>
  <path d="M296,102 L330,102 L322,78 L300,78 Z" fill="#ece8e0" class="l"/>`;
/** 앉은 다리: 허벅지는 앞으로, 정강이는 아래로, 발은 앞으로 */
const SIDE_LEGS = `${leg("M176,120 L240,120 L240,160")}${shoe("M241,163 L262,164")}`;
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

  "cross-arm": {
    label: "한 팔 가슴 앞으로 당기기",
    body: `${CHAIR}${TORSO}${HEAD}
      ${limb("M214,100 L116,90")}
      ${hand(110, 89, 7)}
      ${limb("M152,106 L160,130 L192,98")}
      ${hand(194, 96, 6.5)}
      ${DESK}
      ${arrow("M92,70 C106,58 130,56 152,66")}`,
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

  "back-round": {
    label: "깍지 끼고 팔 앞으로 밀어 등 늘이기",
    body: `${SIDE_CHAIR}${SIDE_DESK}${SIDE_LEGS}
      ${body("M177,114 C164,100 164,84 176,74")}
      ${headSide(198, 58, 1)}
      ${limb("M184,82 L256,84")}
      <ellipse cx="264" cy="85" rx="10" ry="8" fill="${SKIN}" class="l"/>
      <path d="M258,81 L258,89 M264,79 L264,91 M270,81 L270,89" class="l" fill="none"/>
      ${arrow("M284,62 L306,62")}
      ${arrow("M146,92 L126,92")}`,
  },

  "side-bend": {
    label: "한 팔 위로 올려 옆구리 늘이기",
    body: `${CHAIR}
      <g transform="rotate(-12 182 140)">
        ${limb("M150,104 C140,118 140,132 160,138")}
        ${TORSO}${HEAD}
        ${limb("M214,104 C228,70 204,20 160,26")}
        ${hand(158, 27, 7)}
      </g>
      ${DESK}
      ${arrow("M118,44 C94,60 90,88 100,110")}`,
  },

  "toe-pull": {
    label: "다리 펴고 발끝 당기기",
    body: `${SIDE_CHAIR}
      ${leg("M176,120 L226,120 L226,160")}${shoe("M227,163 L246,164")}
      ${leg("M176,120 L292,126")}
      <rect x="292" y="98" width="15" height="38" rx="7" fill="${SHOE}" class="l"/>
      ${body("M178,114 C186,100 194,88 202,76")}
      ${headSide(212, 50, 1)}
      ${limb("M204,82 C236,86 270,92 296,98")}
      ${hand(298, 96, 6)}
      ${arrow("M334,104 L312,104")}`,
  },

  "hip-stretch": {
    label: "다리 꼬아 엉덩이 늘이기",
    body: `<rect x="0" y="168" width="364" height="12" fill="#ece8e0"/>
      <path d="M0,168 L364,168" class="l" fill="none"/>
      <rect x="134" y="52" width="96" height="76" rx="16" fill="#c3ccd3" class="l"/>
      <rect x="124" y="130" width="116" height="10" rx="4" fill="#c3ccd3" class="l"/>
      <rect x="178" y="140" width="8" height="26" fill="#d3dade" class="l"/>
      <rect x="160" y="164" width="44" height="5" rx="2" fill="#d3dade" class="l"/>
      <path d="M146,100 C160,90 204,90 218,100 L224,134 L140,134 Z" fill="${SHIRT}" class="l"/>
      <path d="M174,92 L182,104 L190,92" fill="none" class="l"/>
      <g transform="translate(0 4) rotate(-5 182 88)">${HEAD}</g>
      ${leg("M204,130 L238,134 L240,160")}${shoe("M241,163 L262,165")}
      ${leg("M166,128 L104,104")}
      ${leg("M104,104 L226,122")}
      <rect x="226" y="112" width="26" height="17" rx="7" fill="${SHOE}" class="l"/>
      ${limb("M150,104 C130,100 112,96 106,100")}
      ${hand(106, 98, 6.5)}
      ${arrow("M86,70 L90,92")}`,
  },

  "elbow-pull": {
    label: "한 팔꿈치 머리 뒤로 당기기",
    body: `${CHAIR}${TORSO}${HEAD}
      ${limb("M214,104 C238,88 240,56 226,40 C218,30 202,34 196,44")}
      ${limb("M150,102 C142,70 160,26 214,28")}
      ${hand(222, 30, 6.5)}
      ${DESK}
      ${arrow("M262,34 L242,34")}`,
  },
};

export function stretchArtSvg(moveId: string): string {
  const art = ARTS[moveId];
  if (!art) throw new Error(`알 수 없는 동작 그림: ${moveId}`);
  return wrap(art.body, art.label);
}

export const ART_IDS = Object.keys(ARTS);
