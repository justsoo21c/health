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
const WOOD = "#e6caa5";
const CHAIR_C = "#c3ccd3";
const LEG_C = "#d3dade";
const LINE = 2;

const STYLE = `
  .l{stroke:${INK};stroke-width:${LINE};stroke-linejoin:round;stroke-linecap:round}
  .a{fill:none;stroke:${ORANGE};stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
`;

type P = [number, number];

/** 지나가는 점들을 부드러운 곡선으로 이어 촘촘한 점 목록으로 만든다 (Catmull-Rom). */
function smooth(pts: P[], per = 14): { p: P; t: number }[] {
  const out: { p: P; t: number }[] = [];
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, n)];
    for (let k = 0; k < per; k++) {
      const u = k / per;
      const u2 = u * u;
      const u3 = u2 * u;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
      out.push({ p: [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])], t: (i + u) / n });
    }
  }
  out.push({ p: pts[n], t: 1 });
  return out;
}

const r1 = (v: number) => Math.round(v * 10) / 10;

/** 점들을 따라 굵기가 변하는 둥근 팔다리·몸통. widths는 점 수와 같고 사이는 이어서 계산한다. */
function tube(pts: P[], widths: number[], fill: string): string {
  const s = smooth(pts);
  const wAt = (t: number) => {
    const x = t * (widths.length - 1);
    const i = Math.min(Math.floor(x), widths.length - 2);
    return widths[i] + (widths[i + 1] - widths[i]) * (x - i);
  };
  const left: string[] = [];
  const right: string[] = [];
  s.forEach(({ p, t }, i) => {
    const a = s[Math.max(i - 1, 0)].p;
    const b = s[Math.min(i + 1, s.length - 1)].p;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const w = wAt(t) / 2;
    left.push(`${r1(p[0] - (dy / len) * w)},${r1(p[1] + (dx / len) * w)}`);
    right.push(`${r1(p[0] + (dy / len) * w)},${r1(p[1] - (dx / len) * w)}`);
  });
  const d = `M${left.join("L")}L${right.reverse().join("L")}Z`;
  const first = s[0].p;
  const last = s[s.length - 1].p;
  const caps = `<circle cx="${r1(first[0])}" cy="${r1(first[1])}" r="${r1(widths[0] / 2)}"/><circle cx="${r1(last[0])}" cy="${r1(last[1])}" r="${r1(widths[widths.length - 1] / 2)}"/>`;
  return `<g stroke-linejoin="round"><g fill="${INK}" stroke="${INK}" stroke-width="${LINE * 2}"><path d="${d}"/>${caps}</g><g fill="${fill}"><path d="${d}"/>${caps}</g></g>`;
}

const arm = (pts: P[]) => tube(pts, [15, 12.5, 10.5], SHIRT);
const thigh = (pts: P[]) => tube(pts, [19, 15.5, 12.5], PANTS);
const shoe = (x: number, y: number, dir: 1 | -1 = 1, tilt = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${dir} 1)"><path d="M-6,-8 L5,-8 C13,-8 20,-3 20,4 L20,7 L-6,7 Z" fill="${SHOE}" class="l"/><path d="M-6,3 L20,3" class="l" fill="none"/></g>`;
/** 주먹 쥔 손(둥근 손) */
const hand = (x: number, y: number, r = 6.5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${SKIN}" class="l"/>`;
/** 깍지 낀 손 */
const clasp = (x: number, y: number, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="11" ry="7.5" fill="${SKIN}" class="l"/><path d="M-5,-5 L-5,5 M0,-6 L0,6 M5,-5 L5,5" class="l" fill="none"/></g>`;
const arrow = (d: string) => `<path class="a" marker-end="url(#ah)" d="${d}"/>`;

/** 정면 얼굴. (cx, cy)는 머리 중심이고 앞을 본다. */
const headFront = (cx: number, cy: number, rot = 0) => `
  <g transform="translate(${cx} ${cy}) rotate(${rot})">
    <rect x="-6" y="14" width="12" height="14" rx="4" fill="${SKIN}" class="l"/>
    <ellipse cx="-19" cy="3" rx="3.6" ry="5" fill="${SKIN}" class="l"/><ellipse cx="19" cy="3" rx="3.6" ry="5" fill="${SKIN}" class="l"/>
    <ellipse cx="0" cy="0" rx="18.5" ry="20.5" fill="${SKIN}" class="l"/>
    <path d="M-20,-1 C-24,-24 -4,-30 6,-25 C18,-26 26,-12 20,-1 C17,-9 12,-13 4,-14 C-6,-13 -15,-10 -20,-1 Z" fill="${HAIR}" class="l"/>
    <ellipse cx="-11" cy="8" rx="4" ry="2.6" fill="#f2a79a" opacity=".55"/><ellipse cx="11" cy="8" rx="4" ry="2.6" fill="#f2a79a" opacity=".55"/>
    <circle cx="-7" cy="2" r="1.9" fill="${INK}"/><circle cx="7" cy="2" r="1.9" fill="${INK}"/>
    <path d="M-12,-3 q4,-3 7,-1 M5,-4 q4,-2 7,1" fill="none" class="l"/>
    <path d="M-4,11 q4,3.5 8,0" fill="none" class="l"/>
  </g>`;
/** 옆모습 머리. dir=1이면 오른쪽을 본다. (cx, cy)는 머리 중심. */
const headSide = (cx: number, cy: number, dir: 1 | -1 = 1, rot = 0) => `
  <g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${dir} 1)">
    <rect x="-8" y="14" width="12" height="14" rx="4" fill="${SKIN}" class="l"/>
    <ellipse cx="0" cy="0" rx="18.5" ry="20.5" fill="${SKIN}" class="l"/>
    <path d="M18,3 L24,9 L17,10" fill="${SKIN}" class="l"/>
    <path d="M-19,4 C-26,-20 -4,-29 9,-21 C17,-15 18,-8 16,-3 C9,-12 -3,-12 -8,-6 C-11,-2 -12,4 -19,4 Z" fill="${HAIR}" class="l"/>
    <ellipse cx="-4" cy="3" rx="3.4" ry="4.6" fill="${SKIN}" class="l"/>
    <ellipse cx="7" cy="8" rx="4" ry="2.6" fill="#f2a79a" opacity=".55"/>
    <circle cx="9" cy="-1" r="1.9" fill="${INK}"/>
    <path d="M6,-6 q4,-2 8,0" fill="none" class="l"/>
    <path d="M8,12 q4,2 8,0" fill="none" class="l"/>
  </g>`;

const wrap = (body: string, label: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ART_WIDTH} ${ART_HEIGHT}" width="${ART_WIDTH}" height="${ART_HEIGHT}" role="img" aria-label="${label}">
<style>${STYLE}</style>
<defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M1,1 L9,5 L1,9" fill="none" stroke="${ORANGE}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>
<rect width="${ART_WIDTH}" height="${ART_HEIGHT}" fill="${WALL}"/>
${body}
</svg>`;

const PLANT = (x: number, y: number) => `
  <rect x="${x}" y="${y}" width="16" height="16" rx="3" fill="#d6dfd0" class="l"/>
  <path d="M${x + 8},${y} C${x + 1},${y - 12} ${x + 6},${y - 20} ${x + 9},${y - 24} C${x + 12},${y - 18} ${x + 16},${y - 10} ${x + 8},${y} Z M${x + 8},${y} C${x + 15},${y - 8} ${x + 23},${y - 10} ${x + 26},${y - 14} C${x + 25},${y - 4} ${x + 19},${y} ${x + 8},${y} Z" fill="#9fc08f" class="l"/>`;

/** 정면 장면: 의자 등받이와 책상. 사람은 책상 뒤에 앉는다. */
const FRONT_CHAIR = `<rect x="132" y="62" width="100" height="84" rx="20" fill="${CHAIR_C}" class="l"/>`;
const DESK = `
  <rect x="22" y="140" width="320" height="13" rx="4" fill="${WOOD}" class="l"/>
  <rect x="26" y="153" width="312" height="7" fill="#ece8e0" class="l"/>
  <rect x="40" y="160" width="9" height="22" fill="${LEG_C}" class="l"/>
  <rect x="315" y="160" width="9" height="22" fill="${LEG_C}" class="l"/>
  <path d="M52,140 L60,118 L112,118 L104,140 Z" fill="#ece8e0" class="l"/>
  ${PLANT(318, 124)}
  <rect x="282" y="122" width="18" height="18" rx="4" fill="${SHOE}" class="l"/>
  <path d="M300,127 q7,0 7,6 q0,5 -7,5" fill="none" class="l"/>`;
/** 정면 상체: 어깨선이 둥근 셔츠 */
const TORSO = `
  <path d="M146,112 C146,96 158,90 182,90 C206,90 218,96 218,112 L224,143 L140,143 Z" fill="${SHIRT}" class="l"/>
  <path d="M172,90 L182,104 L192,90" fill="none" class="l"/>`;

/** 옆모습 장면: 의자(등받이·좌석·다리)와 바닥. 사람의 엉덩이는 (176,118)이다. */
const SIDE_CHAIR = `
  <rect x="0" y="168" width="364" height="12" fill="#ece8e0"/>
  <path d="M0,168 L364,168" class="l" fill="none"/>
  <rect x="136" y="60" width="13" height="72" rx="6" fill="${CHAIR_C}" class="l"/>
  <rect x="136" y="124" width="88" height="11" rx="5" fill="${CHAIR_C}" class="l"/>
  <rect x="176" y="134" width="8" height="32" fill="${LEG_C}" class="l"/>
  <rect x="156" y="163" width="48" height="6" rx="3" fill="${LEG_C}" class="l"/>`;
/** 의자 앞의 책상과 노트북·화분 (옆모습) */
const SIDE_DESK = `
  <rect x="268" y="102" width="92" height="10" rx="4" fill="${WOOD}" class="l"/>
  <rect x="346" y="112" width="8" height="56" fill="${LEG_C}" class="l"/>
  <path d="M290,102 L322,102 L314,78 L294,78 Z" fill="#ece8e0" class="l"/>
  ${PLANT(334, 86)}`;
/** 앉은 다리: 허벅지는 앞으로, 정강이는 아래로, 발은 앞으로 */
const SIDE_LEGS = `${thigh([[176, 120], [210, 121], [240, 121]])}${thigh([[240, 121], [241, 140], [241, 158]])}${shoe(236, 163)}`;
/** 곧게 앉은 몸통 (엉덩이 → 어깨) */
const sideTorso = (pts: P[]) => tube(pts, [30, 33, 30], SHIRT);

type Art = { label: string; body: string };

const ARTS: Record<string, Art> = {
  "neck-tilt": {
    label: "목 옆으로 기울이기",
    body: `${FRONT_CHAIR}${TORSO}
      ${arm([[154, 104], [146, 124], [156, 140]])}
      ${headFront(182, 62, 22)}
      ${arm([[210, 104], [240, 84], [232, 50], [198, 40]])}
      ${hand(196, 40, 7)}
      ${DESK}
      ${arrow("M244,40 C262,54 264,74 254,90")}`,
  },

  "cross-arm": {
    label: "한 팔 가슴 앞으로 당기기",
    body: `${FRONT_CHAIR}${TORSO}${headFront(182, 62)}
      ${arm([[210, 104], [178, 104], [146, 102]])}
      ${hand(138, 102, 7)}
      ${arm([[154, 106], [156, 128], [180, 110]])}
      ${hand(182, 108, 6.5)}
      ${DESK}
      ${arrow("M104,80 C118,68 138,66 154,74")}`,
  },

  "shoulder-roll": {
    label: "어깨 뒤로 돌리기",
    body: `${SIDE_CHAIR}${SIDE_DESK}${SIDE_LEGS}
      ${sideTorso([[177, 118], [180, 98], [182, 78]])}
      ${headSide(188, 48, 1)}
      ${arm([[182, 82], [180, 104], [200, 118]])}
      ${hand(204, 119, 6.5)}
      <path class="a" marker-end="url(#ah)" d="M186,62 C160,50 138,70 142,92 C145,106 158,110 170,106"/>`,
  },

  "arm-reach": {
    label: "깍지 끼고 팔 위로 뻗기",
    body: `${FRONT_CHAIR}${TORSO}${headFront(182, 66)}
      ${arm([[154, 106], [146, 70], [168, 28]])}
      ${arm([[210, 106], [218, 70], [196, 28]])}
      ${clasp(182, 18)}
      ${DESK}
      ${arrow("M120,96 L120,42")}
      ${arrow("M244,96 L244,42")}`,
  },

  "chest-open": {
    label: "등 뒤로 깍지 끼고 가슴 펴기",
    body: `${SIDE_CHAIR}${SIDE_DESK}${SIDE_LEGS}
      ${sideTorso([[176, 118], [176, 98], [184, 78]])}
      ${headSide(193, 49, 1, -6)}
      ${arm([[180, 84], [166, 106], [152, 124]])}
      ${clasp(150, 126, 40)}
      ${arrow("M140,112 L118,128")}
      ${arrow("M218,92 L242,86")}`,
  },

  "back-round": {
    label: "깍지 끼고 팔 앞으로 밀어 등 늘이기",
    body: `${SIDE_CHAIR}${SIDE_DESK}${SIDE_LEGS}
      ${sideTorso([[176, 118], [166, 98], [178, 78]])}
      ${headSide(198, 62, 1, 10)}
      ${arm([[184, 86], [222, 88], [250, 88]])}
      ${clasp(262, 88)}
      ${arrow("M284,66 L308,66")}
      ${arrow("M150,92 L128,92")}`,
  },

  "side-bend": {
    label: "한 팔 위로 올려 옆구리 늘이기",
    body: `${FRONT_CHAIR}
      <g transform="rotate(-13 182 142)">
        ${TORSO}
        ${arm([[154, 106], [146, 126], [160, 140]])}
        ${headFront(182, 62)}
        ${arm([[210, 104], [232, 70], [214, 34], [166, 28]])}
        ${hand(160, 29, 7)}
      </g>
      ${DESK}
      ${arrow("M120,44 C96,60 92,88 102,112")}`,
  },

  "toe-pull": {
    label: "다리 펴고 발끝 당기기",
    body: `${SIDE_CHAIR}
      ${thigh([[176, 120], [210, 121], [226, 121]])}${thigh([[226, 121], [227, 140], [227, 158]])}${shoe(222, 163)}
      ${thigh([[176, 118], [230, 124], [286, 130]])}
      <g transform="translate(298 128) rotate(-78)"><path d="M-6,-8 L5,-8 C13,-8 20,-3 20,4 L20,7 L-6,7 Z" fill="${SHOE}" class="l"/><path d="M-6,3 L20,3" class="l" fill="none"/></g>
      ${sideTorso([[178, 118], [192, 98], [208, 82]])}
      ${headSide(224, 62, 1, 18)}
      ${arm([[208, 88], [250, 100], [286, 116]])}
      ${hand(292, 118, 6)}
      ${arrow("M336,108 L316,108")}`,
  },

  "hip-stretch": {
    label: "다리 꼬아 엉덩이 늘이기",
    body: `${SIDE_CHAIR}${SIDE_DESK}
      ${thigh([[176, 121], [210, 122], [240, 122]])}${thigh([[240, 122], [241, 140], [241, 158]])}${shoe(236, 163)}
      ${thigh([[176, 114], [206, 100], [232, 96]])}
      ${thigh([[232, 98], [246, 108], [252, 118]])}${shoe(262, 114, 1, 20)}
      ${sideTorso([[178, 116], [188, 98], [200, 80]])}
      ${headSide(214, 54, 1, 12)}
      ${arm([[200, 86], [226, 94], [236, 90]])}
      ${hand(236, 88, 6)}
      ${arrow("M256,70 L250,90")}`,
  },

  "elbow-pull": {
    label: "한 팔꿈치 머리 뒤로 당기기",
    body: `${FRONT_CHAIR}${TORSO}${headFront(182, 64)}
      ${arm([[210, 106], [240, 84], [236, 46], [200, 40]])}
      ${hand(196, 42, 6.5)}
      ${arm([[154, 106], [138, 66], [168, 22], [220, 22], [238, 44]])}
      ${hand(240, 48, 6.5)}
      ${DESK}
      ${arrow("M274,40 L254,46")}`,
  },
};

export function stretchArtSvg(moveId: string): string {
  const art = ARTS[moveId];
  if (!art) throw new Error(`알 수 없는 동작 그림: ${moveId}`);
  return wrap(art.body, art.label);
}

export const ART_IDS = Object.keys(ARTS);
