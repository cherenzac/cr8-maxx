// Draws the glass office on the front page. Same input, same drawing.
// Every color is a CSS variable from the hour tables in assets/home/office.css,
// so one drawing serves morning, day, sunset and night.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const press = createRequire(import.meta.url)(
  fileURLToPath(new URL('../projects/night-press/press.js', import.meta.url)),
);
export const W = 1600;
export const H = 720;
const ROOF = 64; // underside of the roof ends here
const FLOOR = 586; // the glass meets the floor here
const SEA = 372; // horizon

const n = (v) => String(Math.round(v * 10) / 10);
const esc = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const v = (name) => `var(--${name})`;
const poly = (points, fill, more = '') =>
  `<path d="M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z" fill="${fill}"${more}/>`;
const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more}/>`;
const box = (x, y, w, h, fill, more = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${more}/>`;
const line = (d, stroke, width, more = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${n(width)}" stroke-linecap="round"${more}/>`;

function random(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.between = (lo, hi) => lo + next() * (hi - lo);
  return next;
}

// Sea cliffs, folded the way rain cuts them. The sun is on the left, so left faces are lit.
function cliffs({ seed, from, to, top, base, folds, tone }) {
  const rng = random(seed);
  const step = (to - from) / folds;
  const tops = [];
  for (let i = 0; i <= folds; i++) {
    const t = i / folds;
    const y = base - (base - top(t)) * rng.between(0.9, 1.06);
    tops.push([from + step * i + rng.between(-0.22, 0.22) * step, y]);
  }
  let lit = '';
  let dark = '';
  const crest = [];
  tops.forEach(([x, y], i) => {
    const next = tops[i + 1];
    crest.push([x, y]);
    if (!next) return;
    const gapX = x + (next[0] - x) * rng.between(0.5, 0.66);
    const gapY = Math.max(y, next[1]) + (base - Math.max(y, next[1])) * rng.between(0.1, 0.24);
    crest.push([gapX, gapY]);
    const lean = step * rng.between(0.1, 0.3);
    const foot = base + 6;
    const mid = (y + foot) / 2;
    dark += `M${n(x)} ${n(y)}L${n(gapX)} ${n(gapY)}Q${n(gapX + lean * 0.4)} ${n(mid)} ${n(gapX + lean)} ${n(foot)}L${n(x + lean * 1.3)} ${n(foot)}Q${n(x + lean * 0.2)} ${n(mid)} ${n(x)} ${n(y)}Z`;
    // a smaller spur on the lit side
    const sx = gapX + (next[0] - gapX) * 0.45;
    const sy = gapY + (next[1] - gapY) * 0.45 + (base - gapY) * rng.between(0.14, 0.3);
    lit += `M${n(sx)} ${n(sy)}Q${n(sx + step * 0.16)} ${n((sy + foot) / 2)} ${n(sx + step * 0.05)} ${n(foot)}L${n(sx + step * 0.26)} ${n(foot)}Q${n(sx + step * 0.24)} ${n((sy + foot) / 2)} ${n(sx)} ${n(sy)}Z`;
  });
  const body = [[from - step * 0.8, base + 6], ...crest, [to + 10, base + 6]];
  return poly(body, v(`${tone}-lit`)) + path(lit, v(`${tone}-mid`)) + path(dark, v(`${tone}-dark`));
}

function cloud(x, y, w, seed) {
  const rng = random(seed);
  let puffs = '';
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7;
    const r = w * (0.05 + 0.085 * Math.sin(t * Math.PI)) * rng.between(0.85, 1.2);
    const cx = x + w * (0.08 + 0.84 * t);
    puffs += `M${n(cx - r)} ${n(y)}a${n(r)} ${n(r * 1.05)} 0 0 1 ${n(r * 2)} 0Z`;
  }
  return (
    path(
      `${puffs}M${n(x + w * 0.02)} ${n(y - 7)}h${n(w * 0.96)}q7 3.5 0 7h${n(-w * 0.96)}q-7 -3.5 0 -7Z`,
      v('cloud'),
      ' fill-rule="nonzero"',
    ) +
    path(
      `M${n(x + w * 0.02)} ${n(y)}h${n(w * 0.96)}q-20 7 ${n(-w * 0.2)} 8h${n(-w * 0.5)}q${n(-w * 0.2)} 0 ${n(-w * 0.26)} -8Z`,
      v('cloud-low'),
    )
  );
}

function sea() {
  let out = box(0, SEA, W, FLOOR - SEA + 20, v('sea-far'));
  out += path(
    `M0 ${SEA + 44}C300 ${SEA + 34} 520 ${SEA + 56} 860 ${SEA + 46}S1400 ${SEA + 36} 1600 ${SEA + 48}V${FLOOR + 20}H0Z`,
    v('sea-mid'),
  );
  out += path(
    `M0 ${SEA + 104}C260 ${SEA + 122} 560 ${SEA + 88} 900 ${SEA + 112}S1420 ${SEA + 122} 1600 ${SEA + 100}V${FLOOR + 20}H0Z`,
    v('sea-near'),
  );
  const rng = random(41);
  let glints = '';
  for (let i = 0; i < 17; i++) {
    // the sun's path on the water
    const y = SEA + 5 + i * 8.6;
    const half = (52 - i * 1.4) * rng.between(0.35, 1.05) + i * 2.2;
    const cx = 592 + rng.between(-14, 14);
    glints += `M${n(cx - half)} ${n(y)}Q${n(cx)} ${n(y - 4.6)} ${n(cx + half)} ${n(y)}Q${n(cx)} ${n(y + 4.6)} ${n(cx - half)} ${n(y)}Z`;
  }
  let swell = '';
  for (let i = 0; i < 22; i++) {
    const y = SEA + 18 + rng() ** 0.8 * 190;
    const x = rng.between(20, 1560);
    const half = 12 + (y - SEA) * 0.26;
    swell += `M${n(x - half)} ${n(y)}q${n(half)} -5 ${n(half * 2)} 0q${n(-half)} 2 ${n(-half * 2)} 0Z`;
  }
  return out + path(swell, v('swell')) + path(glints, v('glint'));
}

function frond(x, y, angle, length, droop, fill) {
  const at = (t) => {
    const r = length * t;
    return [x + Math.cos(angle) * r, y + Math.sin(angle) * r + droop * length * t * t];
  };
  const top = [];
  const teeth = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) top.push(at(i / steps));
  for (let i = steps; i > 0; i--) {
    const t = i / steps;
    const [px, py] = at(t);
    const hang = length * 0.27 * Math.sin(Math.min(1, t * 1.02) * Math.PI) ** 0.7 + 2;
    const way = Math.cos(angle) >= 0 ? 1 : -1;
    teeth.push([px + way * hang * 0.34, py + hang], at(t - 0.35 / steps));
  }
  return poly([...top, ...teeth], fill);
}
function palm(x, y, tall, lean, scale) {
  const tx = x + lean;
  const ty = y - tall;
  const left = [];
  const right = [];
  for (let i = 0; i <= 14; i++) {
    // a curved trunk, wide at the foot
    const t = i / 14;
    const cx = x + lean * t ** 1.7;
    const half = scale * (5.2 + 6.5 * (1 - t) ** 2.4);
    left.push([cx - half, y - tall * t]);
    right.unshift([cx + half, y - tall * t]);
  }
  let out = poly([...left, ...right], v('trunk'));
  const size = 150 * scale;
  [
    [-2.75, 0.62],
    [-2.2, 0.55],
    [-0.95, 0.55],
    [-0.4, 0.62],
    [-1.6, 0.4],
  ].forEach(([a, d]) => {
    out += frond(tx, ty, a, size * 0.92, d, v('leaf-dark'));
  });
  [
    [-3.05, 0.72],
    [-2.5, 0.42],
    [-1.25, 0.34],
    [-0.7, 0.44],
    [-0.12, 0.72],
    [2.9, 0.5],
    [0.2, 0.55],
  ].forEach(([a, d]) => {
    out += frond(tx, ty, a, size, d, v('leaf'));
  });
  return (
    out +
    `<circle cx="${n(tx - 6 * scale)}" cy="${n(ty + 7 * scale)}" r="${n(8 * scale)}" fill="${v('nut')}"/>` +
    `<circle cx="${n(tx + 8 * scale)}" cy="${n(ty + 9 * scale)}" r="${n(8 * scale)}" fill="${v('trunk')}"/>`
  );
}

// Broad split leaves along the edge of the terrace.
function leaf(x, y, size, turn, fill, rib) {
  const s = size;
  return (
    `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)})">` +
    path(
      `M0 0C${n(-s * 0.62)} ${n(-s * 0.12)} ${n(-s * 0.66)} ${n(-s * 0.7)} 0 ${n(-s * 1.12)}C${n(s * 0.66)} ${n(-s * 0.7)} ${n(s * 0.62)} ${n(-s * 0.12)} 0 0Z`,
      fill,
    ) +
    line(
      `M0 0V${n(-s * 0.96)}M0 ${n(-s * 0.28)}L${n(-s * 0.3)} ${n(-s * 0.5)}M0 ${n(-s * 0.28)}L${n(s * 0.3)} ${n(-s * 0.5)}M0 ${n(-s * 0.55)}L${n(-s * 0.24)} ${n(-s * 0.74)}M0 ${n(-s * 0.55)}L${n(s * 0.24)} ${n(-s * 0.74)}`,
      rib,
      s * 0.035,
    ) +
    `</g>`
  );
}
function planting() {
  const rng = random(77);
  let out = '';
  const bed = (from, to, tall, count) => {
    for (const layer of [0, 1]) {
      for (let i = 0; i < count; i++) {
        const t = (i + rng.between(0.1, 0.9)) / count;
        const size = tall * rng.between(0.6, 1) * (layer ? 0.8 : 1.12);
        out += leaf(
          from + (to - from) * t,
          FLOOR + 12,
          size,
          rng.between(-34, 34),
          v(layer ? 'leaf' : 'leaf-dark'),
          v(layer ? 'leaf-dark' : 'leaf'),
        );
      }
    }
  };
  bed(-20, 300, 104, 7);
  bed(300, 540, 48, 7);
  bed(1090, 1330, 58, 6);
  bed(1330, 1640, 118, 7);
  return out;
}

function star(cx, cy, r) {
  // an eight-point patchwork star
  let out = '';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const p = (angle, d) => [cx + Math.cos(angle) * d, cy + Math.sin(angle) * d];
    out += poly(
      [[cx, cy], p(a - Math.PI / 8, r * 0.55), p(a, r), p(a + Math.PI / 8, r * 0.55)],
      v(i % 2 ? 'quilt-a' : 'quilt-b'),
    );
  }
  return out;
}

function room(frames, live = false) {
  const full = live || frames.length > 2; // three frames need the whole cabinet, so the radio moves left and the books go
  let out = '';
  // floor, with the light coming through each pane
  out += poly(
    [
      [0, FLOOR],
      [W, FLOOR],
      [W, H],
      [0, H],
    ],
    v('floor'),
  );
  const panes = [0, 180, 500, 820, 1140, 1420, 1600];
  for (let i = 0; i < panes.length - 1; i++) {
    const [a, b] = [panes[i] + 12, panes[i + 1] - 8];
    const slide = (x) => x + 70 + (x - 700) * 0.12;
    out += poly(
      [
        [a, FLOOR + 4],
        [b, FLOOR + 4],
        [slide(b), H],
        [slide(a), H],
      ],
      v('floor-light'),
    );
  }

  // rug, lying flat, so its stars are squashed
  out +=
    `<g transform="translate(330 668) scale(1 .3)">` +
    box(-250, -128, 520, 256, v('quilt-c')) +
    box(-234, -112, 488, 224, v('quilt-ground'));
  for (const x of [-154, 10, 174]) out += star(x, 0, 84);
  out += '</g>';

  // The front page keeps four things made here: a sign outside, two pictures on the cabinet and one on the screen.
  const make = live ? Object.fromEntries(frames.map((f) => [f.make, f])) : {};
  const thing = (f, x, y, w, h, fit = 'xMidYMid slice') =>
    `<g class="thing" id="made-${f.make}">` +
    `<image href="${esc(f.cover)}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" preserveAspectRatio="${fit}"/></g>`;
  if (make.sign)
    out +=
      `<a href="${esc(make.sign.href)}" class="frame">` +
      `<title>` +
      esc(make.sign.name) +
      `</title>` +
      box(1207, 486, 8, 100, '#5a3322') +
      thing(make.sign, 1147, 452, 134, 58, 'xMidYMid meet') +
      `</a>`;

  // steel and glass
  const steel = v('steel');
  const edge = v('steel-lit');
  for (const x of [180, 500, 820, 1140, 1420]) {
    out += box(x - 6, ROOF - 10, 12, FLOOR - ROOF + 14, steel) + box(x - 6, ROOF - 10, 3.5, FLOOR - ROOF + 14, edge);
  }
  out += box(0, FLOOR - 7, W, 12, steel) + box(0, FLOOR - 7, W, 3, edge);
  out += box(0, 142, W, 6, steel);
  // reflections on two panes
  out +=
    poly(
      [
        [560, 148],
        [640, 148],
        [545, FLOOR - 7],
        [506, FLOOR - 7],
        [506, 320],
      ],
      v('gleam'),
    ) +
    poly(
      [
        [668, 148],
        [690, 148],
        [580, FLOOR - 7],
        [560, FLOOR - 7],
      ],
      v('gleam'),
    );
  out += poly(
    [
      [1250, 148],
      [1350, 148],
      [1210, FLOOR - 7],
      [1146, FLOOR - 7],
      [1146, 420],
    ],
    v('gleam'),
  );

  // roof, seen from below
  out += poly(
    [
      [0, 0],
      [W, 0],
      [W, ROOF - 14],
      [0, ROOF - 14],
    ],
    v('roof'),
  );
  for (let i = -9; i <= 9; i++)
    out += poly(
      [
        [800 + i * 118 - 3, 0],
        [800 + i * 118 + 3, 0],
        [800 + i * 101 + 1.5, ROOF - 14],
        [800 + i * 101 - 1.5, ROOF - 14],
      ],
      v('roof-line'),
    );
  out += box(0, ROOF - 14, W, 22, steel) + box(0, ROOF - 14, W, 4, edge);

  // lounge chair, with a patchwork throw
  out += path('M150 668h250l18 8h-250Z', v('shade'));
  out += line('M196 604L172 672M372 606L392 672', v('steel'), 7);
  out += path(
    'M166 470C160 452 178 440 196 446L236 566H372C388 566 394 584 384 596L372 606H214C204 606 198 600 195 590Z',
    v('hide'),
  );
  out += path(
    'M166 470C160 452 178 440 196 446L236 566H372C388 566 394 584 388 588H240C228 588 222 582 219 572L182 452Z',
    v('hide-lit'),
  );
  out += `<g>${path('M190 445L252 440L282 566L268 634L226 628L224 566Z', v('quilt-ground'))}`;
  out +=
    `<g transform="translate(238 500) skewX(14) scale(.98 1)">` +
    star(-1, 0, 26) +
    `</g>` +
    `<g transform="translate(252 556) skewX(10)">` +
    star(0, 2, 25) +
    `</g>` +
    `<g transform="translate(248 603) skewX(-4)">` +
    star(1, 2, 21) +
    `</g>` +
    line('M190 445L252 440L282 566L268 634L226 628L224 566Z', v('quilt-c'), 4) +
    `</g>`;

  // the long cabinet the projects stand on
  const [cx, cy, cw, ch] = [520, 566, 590, 92];
  out += path(`M${cx + 14} ${cy + ch + 26}h${cw + 30}l26 10h${-cw - 40}Z`, v('shade'));
  for (const x of [cx + 40, cx + cw - 48]) out += box(x, cy + ch, 8, 34, steel);
  out += box(cx, cy, cw, ch, v('wood')) + box(cx, cy, cw, 9, v('wood-lit'));
  for (let i = 0; i < 3; i++)
    out +=
      box(cx + 10 + i * 193, cy + 17, 184, ch - 25, v('wood-face')) + box(cx + 88 + i * 193, cy + 24, 30, 5, v('wood'));

  // tabletop radio, books and a pennant, on the cabinet
  // On the front page the radio is the sound switch and the lamp turns on.
  if (live)
    out +=
      '<g class="press" id="radio" role="button" tabindex="0" aria-pressed="false" aria-label="Sound"><title>Turn the sound on or off</title>';
  out +=
    `<g transform="translate(${full ? 534 : 958} ${cy})">` +
    box(0, -66, 118, 62, v('radio'), ' rx="11"') +
    box(0, -66, 118, 20, v('radio-lit'), ' rx="10"') +
    box(10, -52, 58, 38, v('radio-face'), ' rx="3"') +
    line('M17 -44h44M17 -36.500h44M17 -29h44M17 -21.500h44', v('radio'), 2.6) +
    `<circle cx="92" cy="-33" r="17" fill="${v('radio-face')}"/>` +
    `<circle cx="92" cy="-33" r="5.5" fill="${v('radio')}"/>` +
    line('M92 -33L101 -43', v('radio'), 2.4) +
    box(12, -5, 12, 5, steel) +
    box(94, -5, 12, 5, steel) +
    `</g>`;
  if (live)
    out +=
      `<g class="notes" aria-hidden="true">` +
      [0, 1, 2]
        .map(
          (i) =>
            `<g class="note n${i}">` +
            line(`M${576 + i * 22} ${cy - 86 - i * 9}v-24l13 -4v22`, v('radio-lit'), 4) +
            `<circle cx="${572 + i * 22}" cy="${cy - 85 - i * 9}" r="5.500" fill="${v('radio-lit')}"/>` +
            `<circle cx="${585 + i * 22}" cy="${cy - 91 - i * 9}" r="5.500" fill="${v('radio-lit')}"/></g>`,
        )
        .join('') +
      `</g></g>`;
  if (!full)
    out +=
      box(540, cy - 13, 66, 13, v('quilt-a')) +
      box(546, cy - 25, 58, 12, v('radio-face')) +
      box(543, cy - 38, 54, 13, v('quilt-b'));
  if (!full)
    out +=
      path(`M560 ${cy - 38}h22l-3 -24h-16Z`, v('pot')) +
      line(`M571 ${cy - 60}q-3 -20 -16 -30M571 ${cy - 60}q2 -24 12 -36M571 ${cy - 60}q0 -18 1 -34`, v('leaf'), 5);

  // project frames
  for (const f of live ? [make.poster, make.postcard].filter(Boolean) : frames) {
    const x = f.x - f.w / 2;
    const y = cy - f.h - 12;
    out += path(`M${n(x + f.w + 6)} ${n(y + 14)}l12 8V${cy}h-12Z`, v('shade'));
    if (f.href) out += `<a href="${esc(f.href)}" class="frame"><title>${esc(f.name)}</title>`;
    out += `${box(x - 6, y - 6, f.w + 12, f.h + 18, v('frame'))}${box(x - 6, y - 6, 3, f.h + 18, v('frame-lit'))}`;
    if (f.make) out += thing(f, x, y, f.w, f.h);
    else
      out += f.print
        ? `<svg x="${n(x)}" y="${n(y)}" width="${f.w}" height="${f.h}" viewBox="0 0 900 1200" id="office-print">` +
          f.print +
          `</svg>`
        : `<image href="${esc(f.cover)}" x="${n(x)}" y="${n(y)}" width="${f.w}" height="${f.h}" preserveAspectRatio="xMidYMid slice"/>`;
    out += `${box(x, y, f.w, f.h, v('dim'))}${f.href ? '</a>' : ''}`;
  }

  // desk
  out += path('M1180 676h400l20 12h-396Z', v('shade'));
  out += line('M1214 562L1190 680M1232 562L1262 680M1548 562L1524 680M1560 562L1590 680', v('steel'), 7);
  out += box(1172, 548, 450, 15, v('wood')) + box(1172, 548, 450, 5, v('wood-lit'));
  // screen
  out +=
    path('M1352 548l8 -30h44l8 30Z', v('steel')) +
    box(1286, 398, 192, 124, v('steel'), ' rx="6"') +
    box(1293, 405, 178, 110, v('screen'));
  if (make.title)
    out +=
      `<a href="${esc(make.title.href)}" class="frame">` +
      `<title>` +
      esc(make.title.name) +
      `</title>` +
      thing(make.title, 1293, 405, 178, 110) +
      box(1293, 405, 178, 110, v('dim')) +
      `</a>`;
  else
    out +=
      box(1305, 419, 74, 9, v('screen-ink')) +
      box(1305, 437, 104, 6, v('screen-soft')) +
      box(1305, 450, 88, 6, v('screen-soft')) +
      box(1305, 463, 96, 6, v('screen-soft')) +
      box(1423, 419, 36, 50, v('roof')) +
      box(1305, 487, 154, 14, v('quilt-a'));
  // lamp
  if (live)
    out +=
      '<g class="press" id="lamp" role="button" tabindex="0" aria-pressed="false" aria-label="Lamp"><title>Turn the lamp on or off</title>';
  out += path('M1500 400L1546 424L1500 548H1400Z', v('lamp-glow'), live ? ' class="glow"' : '');
  out += line('M1530 545C1534 470 1580 430 1556 384', v('steel'), 5) + path('M1506 548a24 9 0 0 1 48 0Z', v('steel'));
  out +=
    path('M1538 366a22 22 0 0 1 32 22L1546 428L1496 400Z', v('radio')) +
    path('M1496 400L1546 428L1543 433L1493 405Z', v('radio-lit'));
  if (live) out += `${box(1486, 360, 96, 190, 'transparent')}</g>`;
  // mug and papers
  out +=
    path('M1232 516h32v26q0 6 -6 6h-20q-6 0 -6 -6Z', v('mug')) +
    line('M1265 523q13 1 11 10q-2 7 -12 6', v('mug'), 5) +
    box(1232, 522, 32, 4, v('roof')) +
    box(1232, 529, 32, 2.5, v('roof'));
  out += poly(
    [
      [1172, 548],
      [1220, 548],
      [1224, 542],
      [1178, 542],
    ],
    v('mug'),
  );
  // pennant pinned to the steel
  out += `<g transform="translate(1424 206) rotate(7)">${poly(
    [
      [0, 0],
      [128, 26],
      [0, 52],
    ],
    v('pennant'),
  )}${box(0, 0, 11, 52, v('quilt-b'))}<text x="20" y="34" font-size="25" font-weight="800" fill="${v('quilt-b')}" font-family="'Bricolage Grotesque',sans-serif">cr8</text></g>`;
  return out;
}

const LABEL = 'A drawing of a glass office above the sea in Hawaii';
const sky = () => {
  const rng = random(5);
  let stars = '';
  for (let i = 0; i < 70; i++) stars += `M${n(rng.between(10, 1590))} ${n(rng.between(70, 330))}h.01`;
  return [
    `<defs>` +
      `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="${v('sky-top')}"/>` +
      `<stop offset=".62" stop-color="${v('sky-low')}"/>` +
      `<stop offset="1" stop-color="${v('sky-edge')}"/></linearGradient></defs>` +
      `<rect width="${W}" height="${SEA + 2}" fill="url(#sky)"/>` +
      line(stars, v('stars'), 2.6),
    `<circle cx="592" r="58" style="cy:var(--sun-y)" fill="${v('sun')}" class="sun"/>`,
  ];
};
const CLOUDS = [
  [60, 268, 300, 3],
  [300, 318, 210, 9],
  [700, 214, 240, 14],
  [842, 330, 180, 21],
];
const far = () =>
  cliffs({ seed: 8, from: 742, to: 1010, base: SEA, folds: 6, tone: 'far', top: (t) => SEA - 22 - 66 * t ** 0.8 }) +
  cliffs({ seed: 31, from: 868, to: 1330, base: SEA, folds: 8, tone: 'mid', top: (t) => SEA - 24 - 176 * t ** 0.75 });
const near = () =>
  cliffs({
    seed: 12,
    from: 1060,
    to: 1680,
    base: SEA + 66,
    folds: 8,
    tone: 'near',
    top: (t) => SEA + 40 - 352 * t ** 0.62,
  }) +
  path(
    `M1000 ${SEA + 76}C1100 ${SEA + 62} 1300 ${SEA + 66} 1600 ${SEA + 58}V${SEA + 92}C1400 ${SEA + 84} 1200 ${SEA + 92} 1000 ${SEA + 76}Z`,
    v('foam'),
  );
const terrace = () => path(`M0 ${FLOOR - 26}H${W}V${FLOOR + 10}H0Z`, v('deck'));

export function office({ frames = [], label = LABEL } = {}) {
  const out =
    sky().join('') +
    CLOUDS.map((c) => cloud(...c)).join('') +
    far() +
    sea() +
    near() +
    terrace() +
    palm(410, FLOOR + 6, 330, -96, 0.94) +
    palm(1110, FLOOR + 6, 236, 62, 0.72) +
    planting() +
    room(frames);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" role="group" aria-label="${esc(label)}">` +
    out +
    `</svg>`
  );
}

/** The front page's copy: the same drawing cut into layers, so the sea can move and near things can slide past far ones.
    The still sea stays underneath. assets/home/home.js draws the moving one over it. */
export function officeLayers({ frames = [], label = LABEL } = {}) {
  const layer = (name, body, more = ' aria-hidden="true"') =>
    `<svg class="layer ${name}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"${more}>` +
    body +
    `</svg>`;
  const [back, sun] = sky();
  const moon =
    `<g class="moon" style="opacity:0">` +
    `<circle r="44" fill="${v('sun')}"/>` +
    `<circle cx="-13" cy="-10" r="9" fill="${v('sky-low')}" opacity=".16"/>` +
    `<circle cx="14" cy="6" r="12" fill="${v('sky-low')}" opacity=".14"/>` +
    `<circle cx="-6" cy="20" r="6" fill="${v('sky-low')}" opacity=".16"/></g>`;
  const smile =
    `<g class="smile" style="opacity:0">` +
    line('M-25 -7q7 -9 14 0M11 -7q7 -9 14 0M-22 12q22 24 44 0', '#a8622c', 4.5) +
    `<circle cx="-34" cy="9" r="7" fill="#f0955f" opacity=".5"/>` +
    `<circle cx="34" cy="9" r="7" fill="#f0955f" opacity=".5"/></g>`;
  const steam =
    `<g class="steam">` + line('M1240 508q-7 -9 0 -18t0 -18M1255 508q-7 -9 0 -18t0 -18', v('cloud'), 3) + `</g>`;
  return [
    layer(
      'sky',
      back + sun + moon + smile + CLOUDS.map((c, i) => `<g class="cloud c${i}">${cloud(...c)}</g>`).join(''),
    ),
    layer('hills', far() + sea()),
    '<canvas class="layer water" id="water" aria-hidden="true"></canvas>',
    layer(
      'shore',
      near() +
        terrace() +
        `<g class="sway a">` +
        palm(410, FLOOR + 6, 330, -96, 0.94) +
        `</g>` +
        `<g class="sway b">` +
        palm(1110, FLOOR + 6, 236, 62, 0.72) +
        `</g>` +
        planting(),
    ),
    layer('room', room(frames, true) + steam, ` role="group" aria-label="${esc(label)}"`),
  ].join('\n    ');
}

export const dayPrint = (iso) => press.render(press.forDate(iso)).replace(/^<svg[^>]*>|<\/svg>$/g, '');

/** The same drawing as a file of its own, with the colors for one part of the day filled in. */
export function officePicture(hour, css, frames) {
  const table = (pattern) =>
    Object.fromEntries(
      [...(css.match(pattern) || ['', ''])[1].matchAll(/(--[a-z-]+):([^;]+);/g)].map((m) => [m[1], m[2]]),
    );
  const colors = {
    ...table(/^\.office\{([\s\S]*?)^\}/m),
    ...table(new RegExp(`^\\.office\\[data-hour=${hour}\\]\\{([\\s\\S]*?)^\\}`, 'm')),
  };
  return office({ frames })
    .replace(/var\((--[a-z-]+)\)/g, (_, name) => colors[name])
    .replace('<svg ', `<svg width="${W}" height="${H}" `);
}
