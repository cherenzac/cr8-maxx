// The drawing kit for AI Sketchbook. A sketch is 800 by 520 and is drawn in steps.
// Everything takes { from, until }: the step where it appears, and the last step where it stays.
// Lines draw themselves when their step comes. Words are outlines, so a saved picture looks the same anywhere.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const letters = createRequire(import.meta.url)(
  fileURLToPath(new URL('../../assets/lettering/letters.js', import.meta.url)),
);

export const W = 800;
export const H = 520;
/** Colors by name. The page swaps them after dark; a saved picture uses these. */
export const INK = {
  pen: '#1d1f26',
  paper: '#fffdf7',
  grid: '#e3eef2',
  white: '#ffffff',
  sun: '#ffd45e',
  coral: '#ff8f66',
  sea: '#8fd3ea',
  leaf: '#a4d6a0',
  stone: '#d9dee2',
  red: '#d8432b',
  soft: '#525a66',
  word: '#1d1f26',
};

/** After dark the paper turns to slate and the pen to chalk. */
export const NIGHT = {
  pen: '#f4f0e2',
  paper: '#1a2229',
  grid: '#25303a',
  white: '#34414d',
  sun: '#f5b81f',
  coral: '#f0673c',
  sea: '#45aad6',
  leaf: '#5fb56c',
  stone: '#4b555f',
  red: '#ff8570',
  soft: '#b9c2c9',
  word: '#14171c',
};
export const list = (colors) =>
  Object.entries(colors)
    .map(([name, value]) => `--sk-${name}:${value}`)
    .join(';');

const n = (v) => String(Math.round(v * 10) / 10);
const color = (name) => (INK[name] ? `var(--sk-${name})` : name);
const measure = (text) => [...text].reduce((sum, ch) => sum + (letters[ch] ? letters[ch][0] : 300), 0);
export const wide = (text, size) => (measure(text) * size) / 1000;

export class Sketch {
  /** name: the lesson's folder name. It sets the wobble, so a drawing never changes by itself. */
  constructor(name) {
    this.seed = [...name].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 100003, 7);
    this.out = [];
    this.glyphs = new Map();
    this.steps = 1;
    this.order = {};
    this.boxes = [];
    this.id = name;
  }
  static wide(text, size) {
    return wide(text, size);
  }
  rand(lo, hi) {
    this.seed = (this.seed * 16807 + 11) % 2147483647;
    return lo + ((this.seed % 10007) / 10007) * (hi - lo);
  }

  /** Put drawn parts on the page. at: { from, until, move: { step: [x, y] }, cls, still } */
  add(inside, at = {}) {
    const from = at.from || 1;
    this.boxes = [];
    this.steps = Math.max(this.steps, from, ...(at.move ? Object.keys(at.move).map(Number) : []));
    this.order[from] = (this.order[from] || 0) + 1;
    // A bird that was already there only changes its look: it does not draw itself again.
    const still = at.still || (from > 1 && this.bird && inside.startsWith('<g class="bird'));
    if (inside.startsWith('<g class="bird')) this.bird = true;
    const wait = still ? 0 : Math.min(1.6, (this.order[from] - 1) * 0.09);
    const last = at.move ? at.move[Math.max(...Object.keys(at.move).map(Number))] : null;
    const data = `data-from="${from}"${at.until ? ` data-until="${at.until}"` : ''}${at.move ? ` data-move='${JSON.stringify(at.move)}'` : ''}`;
    this.out.push(
      `<g class="s${still ? ' still' : ''}" ${data} style="--w:${n(wait)}s${last ? `;transform:translate(${last[0]}px,${last[1]}px)` : ''}">` +
        (at.cls ? `<g class="${at.cls}">` + inside + `</g>` : inside) +
        `</g>`,
    );
    return this;
  }

  // ---- marks: each returns drawn parts, to pass to add() ----
  fill(d, name, more = '') {
    return `<path class="f" d="${d}" fill="${color(name)}"${more}/>`;
  }
  stroke(d, name = 'pen', width = 5) {
    return `<path class="l" pathLength="1" d="${d}" stroke="${color(name)}" stroke-width="${n(width)}"/>`;
  }
  /** A line through points that wanders a little, as a hand does. */
  hand(points, shut = false, much = 1.6) {
    const p = points.flatMap(([x, y], i) => {
      const next = points[i + 1] || (shut ? points[0] : null);
      if (!next) return [[x, y]];
      const far = Math.hypot(next[0] - x, next[1] - y);
      const cuts = Math.max(1, Math.round(far / 70));
      return Array.from({ length: cuts }, (_, k) => [
        x + ((next[0] - x) * k) / cuts + (k ? this.rand(-much, much) : 0),
        y + ((next[1] - y) * k) / cuts + (k ? this.rand(-much, much) : 0),
      ]);
    });
    return `M${p.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}${shut ? 'Z' : ''}`;
  }
  /** A box with rounded, slightly uneven corners. Its color sits a little off its outline. */
  box(x, y, w, h, fill = 'white', { r = 10, width = 5, pen = 'pen' } = {}) {
    const j = () => this.rand(-2, 2);
    this.boxes.push([x, y, w, h, fill]);
    const d = (dx, dy) =>
      `M${n(x + r + dx)} ${n(y + dy + j())}L${n(x + w - r + dx)} ${n(y + dy + j())}Q${n(x + w + dx)} ${n(y + dy)} ${n(x + w + dx + j())} ${n(y + r + dy)}L${n(x + w + dx + j())} ${n(y + h - r + dy)}Q${n(x + w + dx)} ${n(y + h + dy)} ${n(x + w - r + dx)} ${n(y + h + dy + j())}L${n(x + r + dx)} ${n(y + h + dy + j())}Q${n(x + dx)} ${n(y + h + dy)} ${n(x + dx + j())} ${n(y + h - r + dy)}L${n(x + dx + j())} ${n(y + r + dy)}Q${n(x + dx)} ${n(y + dy)} ${n(x + r + dx)} ${n(y + dy)}Z`;
    return (fill ? this.fill(d(0, 0), 'paper') + this.fill(d(5, 5), fill) : '') + this.stroke(d(0, 0), pen, width);
  }
  round(x, y, r, fill = 'white', { width = 5, off = 4 } = {}) {
    const d = (o) =>
      `M${n(x - r + o)} ${n(y + o)}a${n(r)} ${n(r)} 0 1 1 ${n(r * 2)} ${n(this.rand(-1, 1))}a${n(r)} ${n(r)} 0 1 1 ${n(-r * 2)} 0Z`;
    return (fill ? this.fill(d(0), 'paper') + this.fill(d(off), fill) : '') + this.stroke(d(0), 'pen', width);
  }
  line(points, name = 'pen', width = 5) {
    return this.stroke(this.hand(points), name, width);
  }
  /** An arrow along a curve: from, bend, to. */
  arrow([x1, y1], [x2, y2], bend = 0, name = 'pen', width = 5) {
    const [mx, my] = [(x1 + x2) / 2 - (y2 - y1) * bend, (y1 + y2) / 2 + (x2 - x1) * bend];
    const a = Math.atan2(y2 - my, x2 - mx);
    const head = 20;
    const wing = (t) => `${n(x2 - head * Math.cos(a + t))} ${n(y2 - head * Math.sin(a + t))}`;
    return (
      this.stroke(`M${n(x1)} ${n(y1)}Q${n(mx)} ${n(my)} ${n(x2)} ${n(y2)}`, name, width) +
      this.stroke(`M${wing(0.5)}L${n(x2)} ${n(y2)}L${wing(-0.5)}`, name, width)
    );
  }
  /** Words, drawn letter by letter with a slight wobble. anchor: start, middle or end. */
  text(words, x, y, size = 32, { anchor = 'middle', fill = 'pen' } = {}) {
    // Words on a colored box stay dark at night, when the pen turns to chalk.
    const under = this.boxes
      .filter(([bx, by, w, h]) => x >= bx && x <= bx + w && y >= by && y - size * 0.3 <= by + h)
      .pop();
    if (fill === 'pen' && under && ['sun', 'coral', 'sea', 'leaf'].includes(under[4])) fill = 'word';
    const k = size / 1000;
    let at = anchor === 'middle' ? -measure(words) / 2 : anchor === 'end' ? -measure(words) : 0;
    let out = '';
    for (const ch of words) {
      const glyph = letters[ch];
      if (!glyph) throw new Error(`The lettering has no ${ch}`);
      if (glyph[1]) {
        if (!this.glyphs.has(ch)) this.glyphs.set(ch, `${this.id}-${this.glyphs.size}`);
        out += `<use href="#${this.glyphs.get(ch)}" x="${Math.round(at)}" y="${Math.round(this.rand(-9, 9))}"/>`;
      }
      at += glyph[0];
    }
    return (
      `<g class="t" fill="${color(fill)}" transform="translate(${n(x)} ${n(y)}) scale(${Math.round(k * 10000) / 10000})">` +
      out +
      `</g>`
    );
  }
  tick(x, y, size = 24, name = 'pen') {
    return this.stroke(
      `M${n(x - size * 0.5)} ${n(y)}L${n(x - size * 0.1)} ${n(y + size * 0.42)}L${n(x + size * 0.6)} ${n(y - size * 0.5)}`,
      name,
      6,
    );
  }
  cross(x, y, size = 24, name = 'red') {
    const s = size * 0.45;
    return this.stroke(
      `M${n(x - s)} ${n(y - s)}L${n(x + s)} ${n(y + s)}M${n(x + s)} ${n(y - s)}L${n(x - s)} ${n(y + s)}`,
      name,
      6,
    );
  }
  /** A card with a word on it, as wide as the word needs. */
  card(words, x, y, fill = 'white', { size = 30, w = 0, h = 0, pen = 'pen' } = {}) {
    const cw = w || wide(words, size) + 28;
    const ch = h || size * 1.65;
    return (
      this.box(x, y, cw, ch, fill, { r: 6, width: 4, pen }) +
      (words ? this.text(words, x + cw / 2, y + ch / 2 + size * 0.35, size) : '')
    );
  }
  /** Coins, for what something costs. */
  coins(x, y, count, r = 13) {
    return Array.from({ length: count }, (_, i) => this.round(x + i * r * 1.5, y, r, 'sun', { width: 4, off: 2 })).join(
      '',
    );
  }

  // ---- birds ----
  /** The model. x, y is where it stands. full is how much its beak holds, 0 to 1. */
  pelican(x, y, size = 1, { full = 0.25, flip = false, eye = 'open' } = {}) {
    const p = full * 100;
    const body =
      'M0 -74C30 -100 62 -116 90 -112C104 -126 98 -156 110 -182C118 -208 152 -214 166 -194L162 -164C150 -148 138 -134 146 -112C170 -82 152 -34 108 -28C64 -22 20 -36 0 -74Z';
    const top = 'M164 -194C200 -190 250 -178 294 -156C298 -152 294 -144 288 -146C244 -160 200 -166 161 -168Z';
    const pouch = `M161 -168C${n(168 - p * 0.05)} ${n(-150 + p)} ${n(236 + p * 0.1)} ${n(-146 + p)} 288 -146C244 -160 200 -166 161 -168Z`;
    const wing = 'M34 -84C56 -102 104 -100 118 -84C104 -54 62 -50 34 -84Z';
    const s = (d, w = 5) => this.stroke(d, 'pen', w / size);
    const off = (d, name) => `<g transform="translate(4 4)">${this.fill(d, name)}</g>`;
    const eyes = {
      open: `<circle class="f blink" cx="146" cy="-190" r="5.5" fill="${color('pen')}"/>`,
      happy: s('M138 -188q8 -10 16 0', 4),
      worried: `<circle class="f" cx="146" cy="-187" r="5.5" fill="${color('pen')}"/>${s('M136 -203l16 6', 4)}`,
      shut: s('M138 -190q8 8 16 0', 4),
    }[eye];
    return (
      `<g class="bird" transform="translate(${n(x)} ${n(y)}) scale(${flip ? -size : size} ${size})">` +
      s('M92 -30L92 -2L112 -2M92 -2L80 0M120 -32L122 -2L142 -2M122 -2L110 0') +
      this.fill(body, 'paper') +
      off(body, 'white') +
      off(wing, 'sea') +
      s(body) +
      s(wing) +
      s('M58 -76q14 10 30 6M74 -90q14 8 28 4', 3.5) +
      this.fill(pouch, 'sun') +
      s(pouch) +
      this.fill(top, 'coral') +
      s(top) +
      eyes +
      '</g>'
    );
  }
  /** A small model: a little shore bird. */
  sandpiper(x, y, size = 1, { flip = false, eye = 'open' } = {}) {
    const body =
      'M0 -46C16 -70 44 -80 62 -76C70 -92 92 -94 100 -78C104 -66 98 -58 92 -54C88 -32 66 -22 44 -26C26 -28 10 -34 0 -46Z';
    const s = (d, w = 5) => this.stroke(d, 'pen', w / size);
    return (
      `<g class="bird small" transform="translate(${n(x)} ${n(y)}) scale(${flip ? -size : size} ${size})">` +
      s('M42 -26L38 -2L52 -2M60 -28L64 -2L78 -2') +
      this.fill(body, 'paper') +
      `<g transform="translate(4 4)">` +
      this.fill(body, 'leaf') +
      `</g>` +
      s(body) +
      s('M100 -74L132 -66L98 -64') +
      s('M22 -52q20 14 38 2', 4) +
      (eye === 'happy'
        ? s('M80 -76q6 -8 12 0', 4)
        : `<circle class="f blink" cx="86" cy="-76" r="5" fill="${color('pen')}"/>`) +
      `</g>`
    );
  }
  /** A person, drawn simply. arm: down, up or point. */
  person(x, y, size = 1, { shirt = 'coral', arm = 'down', flip = false } = {}) {
    const s = (d, w = 5) => this.stroke(d, 'pen', w / size);
    const torso = 'M-30 -92Q0 -112 30 -92L34 -34H-34Z';
    const arms = {
      down: 'M-30 -88L-46 -48M30 -88L46 -48',
      up: 'M-30 -88L-54 -128M30 -88L54 -128',
      point: 'M-30 -88L-44 -46M30 -86L74 -100',
    }[arm];
    return (
      `<g transform="translate(${n(x)} ${n(y)}) scale(${flip ? -size : size} ${size})">` +
      s('M-16 -34L-18 0H-30M16 -34L18 0H30') +
      this.fill(torso, 'paper') +
      `<g transform="translate(4 4)">` +
      this.fill(torso, shirt) +
      `</g>` +
      s(torso) +
      s(arms) +
      this.round(0, -130, 26, 'white', { width: 5 / size }) +
      s('M-26 -136Q-20 -166 4 -160Q26 -160 26 -136Q8 -150 -26 -136', 5) +
      `<circle class="f" cx="-7" cy="-128" r="3.4" fill="${color('pen')}"/>` +
      `<circle class="f" cx="11" cy="-128" r="3.4" fill="${color('pen')}"/>` +
      s('M-5 -117q8 6 14 0', 4) +
      `</g>`
    );
  }
  ground(y = 470, at = {}) {
    return this.add(
      this.line(
        [
          [40, y],
          [W - 40, y + 2],
        ],
        'pen',
        5,
      ),
      { ...at, still: true },
    );
  }

  /** The drawing. file: true for a picture of its own, which carries its own colors and shows one step. */
  svg(label, { file = false, dark = false, step = this.steps } = {}) {
    let squares = '';
    for (let x = 40; x < W; x += 40) squares += `M${x} 0V${H}`;
    for (let y = 40; y < H; y += 40) squares += `M0 ${y}H${W}`;
    const defs = [...this.glyphs].map(([ch, id]) => `<path id="${id}" d="${letters[ch][1]}"/>`).join('');
    const words = String(label).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const body =
      `<rect width="${W}" height="${H}" fill="var(--sk-paper)"/>` +
      `<path d="${squares}" stroke="var(--sk-grid)" stroke-width="1.5"/>`;
    const open = (more) =>
      `<svg xmlns="http://www.w3.org/2000/svg" ${more}viewBox="0 0 ${W} ${H}" role="img" aria-label="${words}" fill="none" stroke-linecap="round" stroke-linejoin="round">` +
      `<defs>` +
      defs +
      `</defs>`;
    if (!file) return `${open('class="sk" ')}${body}${this.out.join('')}</svg>`;
    const parts = this.out
      .filter(
        (g) =>
          Number(g.match(/data-from="(\d+)"/)[1]) <= step &&
          Number((g.match(/^<g[^>]*data-until="(\d+)"/) || [0, 99])[1]) >= step,
      )
      .join('')
      .replace(/ pathLength="1"| class="[^"]*"| data-(from|until|move)=("[^"]*"|'[^']*')|--w:[^;"]*;?/g, '')
      .replace(/ style=""/g, '');
    if (dark)
      return (
        `${open(`width="${W}" height="${H}" `)}` +
        `<style>svg{${list(INK)}}@media(prefers-color-scheme:dark){svg{${list(NIGHT)}}}</style>` +
        body +
        parts +
        `</svg>\n`
      );
    return `${open(`width="${W}" height="${H}" `)}${body}${parts}</svg>\n`.replace(
      /var\(--sk-(\w+)\)/g,
      (_, name) => INK[name],
    );
  }
}
