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
    body: `${CHAIR}${TORSO}
      ${limb("M150,104 C140,118 140,132 160,138")}
      ${limb("M214,104 C224,118 224,132 204,138")}
      <rect x="175" y="76" width="14" height="14" fill="${SKIN}" class="l"/>
      <g class="g-head" opacity="0.55"><ellipse cx="170" cy="60" rx="19" ry="21" fill="none" class="g"/></g>
      ${headSide(192, 58, -1)}
      ${DESK}
      ${arrow("M150,26 L186,26")}`,
  },

  "shoulder-roll": {
    label: "어깨 뒤로 돌리기",
    body: `${CHAIR}
      ${limb("M148,104 C134,118 138,132 160,138")}
      ${limb("M216,104 C230,118 226,132 204,138")}
      ${TORSO}${HEAD}
      <circle cx="146" cy="100" r="7" fill="${SKIN}" class="l"/><circle cx="218" cy="100" r="7" fill="${SKIN}" class="l"/>
      ${DESK}
      ${arrow("M126,112 C112,100 114,76 134,72")}
      ${arrow("M238,112 C252,100 250,76 230,72")}`,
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
    body: `${CHAIR}
      ${limb("M150,104 C126,112 126,134 164,136")}
      ${limb("M214,104 C238,112 238,134 200,136")}
      ${TORSO}
      <path d="M170,112 C176,118 188,118 194,112" fill="none" class="l"/>
      <g transform="rotate(-6 182 88)">${HEAD}</g>
      ${DESK}
      ${arrow("M118,112 L96,126")}
      ${arrow("M246,112 L268,126")}
      <path class="a" d="M150,70 C140,64 136,54 138,44" marker-end="url(#ah)"/>
      <path class="a" d="M214,70 C224,64 228,54 226,44" marker-end="url(#ah)"/>`,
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
    body: `${CHAIR}${TORSO}${HEAD}
      ${limb("M218,104 C246,100 266,98 288,98")}
      <path d="M288,90 L300,90 L302,116 L294,120 L288,108 Z" fill="${SKIN}" class="l"/>
      ${limb("M148,106 C160,124 250,126 298,118")}
      ${hand(298, 118, 6)}
      ${DESK}
      ${arrow("M326,92 C334,106 330,122 318,130")}`,
  },

  "toe-pull": {
    label: "다리 펴고 발끝 당기기",
    body: `<rect x="14" y="132" width="130" height="12" rx="3" fill="${ORANGE}" class="l"/>
      <rect x="22" y="144" width="9" height="30" fill="#d2d1cc" class="l"/>
      <rect x="40" y="108" width="52" height="24" rx="3" fill="#e7e6e1" class="l"/>
      <rect x="112" y="74" width="40" height="64" rx="14" fill="#c9c8c3" class="l"/>
      ${limb("M168,134 C168,150 170,164 170,172")}
      ${limb("M168,134 L262,140")}
      <path d="M170,106 C180,96 206,96 214,108 L218,138 L162,138 Z" fill="${SKIN}" class="l"/>
      ${limb("M188,108 C206,124 232,128 246,134")}
      ${hand(247, 134, 6)}
      ${headSide(190, 76, 1)}
      <path d="M264,126 L284,114 L288,126 L272,146 Z" fill="${SKIN}" class="l"/>
      <path d="M284,114 L290,102" class="l" fill="none"/>
      ${arrow("M318,146 C322,124 312,108 296,100")}`,
  },

  "hip-stretch": {
    label: "다리 꼬아 엉덩이 늘이기",
    body: `<rect x="14" y="140" width="110" height="12" rx="3" fill="${ORANGE}" class="l"/>
      <rect x="22" y="152" width="9" height="26" fill="#d2d1cc" class="l"/>
      <rect x="112" y="78" width="40" height="64" rx="14" fill="#c9c8c3" class="l"/>
      ${limb("M168,142 L262,142 L262,172")}
      ${body("M176,138 C184,120 196,108 206,100")}
      ${limb("M180,134 L252,116")}
      ${limb("M252,116 L214,130")}
      <path d="M204,134 L196,148 L212,148 Z" fill="${SKIN}" class="l"/>
      ${limb("M210,106 C228,114 240,114 250,112")}
      ${hand(252, 112, 6)}
      ${headSide(222, 82, 1)}
      ${arrow("M276,86 L276,106")}`,
  },

  "forward-bend": {
    label: "앉아서 상체 앞으로 숙이기",
    body: `<rect x="14" y="140" width="110" height="12" rx="3" fill="${ORANGE}" class="l"/>
      <rect x="22" y="152" width="9" height="26" fill="#d2d1cc" class="l"/>
      <rect x="112" y="84" width="34" height="58" rx="14" fill="#c9c8c3" class="l"/>
      ${limb("M166,142 L252,142 L252,172")}
      ${body("M178,132 C192,116 206,106 222,104")}
      ${limb("M226,110 C246,128 262,148 264,166")}
      ${headSide(246,120,1)}
      ${arrow("M190,74 C216,62 250,70 272,94")}`,
  },
};

export function stretchArtSvg(moveId: string): string {
  const art = ARTS[moveId];
  if (!art) throw new Error(`알 수 없는 동작 그림: ${moveId}`);
  return wrap(art.body, art.label);
}

export const ART_IDS = Object.keys(ARTS);
