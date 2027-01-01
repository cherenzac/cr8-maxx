// Draws play.svg for each project: a few seconds that show what a person puts in and what comes out.
// It is one SVG file with its own motion, so a page can play it with an <img> and no script. It plays once and stops on the result.
// The front page swaps a cover for its play when the card is on the screen. A project without one keeps its cover.
import { INK, NIGHT, Sketch } from '../../projects/ai-sketchbook/kit.mjs';
import { load } from '../lib/files.mjs';

const press = load('projects/night-press/press.js');
const { letters, measure } = load('assets/lettering/lettering.js');
const signs = load('projects/sign-shop/sign.js');
const cards = load('projects/title-cards/card.js');
const quilts = load('projects/quilt-blocks/quilt.js');
const roads = load('projects/road-trip-cards/postcard.js');
const zines = load('projects/pocket-zine/zine.js');
const crowd = load('projects/word-of-mouth/crowd.js');
const rerun = load('projects/run-it-again/rerun.js');
const judge = load('projects/second-judge/judge.js');
const pool = load('projects/second-judge/scene.js');
const motel = load('projects/room-to-say-no/scene.js');
const pair = load('projects/you-be-the-judge/scene.js');
const beach = load('projects/planted-mistakes/scene.js');
const crew = load('projects/how-many-agents/crew.js');
const lanes = load('projects/how-many-agents/scene.js');
const push = load('projects/push-too-hard/push.js');
const judges = load('projects/push-too-hard/examples.js');
const hill = load('projects/push-too-hard/scene.js');
const post = load('projects/two-answers/scene.js');
const notice = load('projects/before-anyone-notices/notice.js');
const shore = load('projects/before-anyone-notices/scene.js');

const W = 1200;
const H = 800;
const DARK = '#1d1f26';
const SPRING =
  'linear(0,.05,.167,.313,.463,.602,.721,.818,.893,.947,.984,1.008,1.021,1.027,1.028,1.026,1.023,1.019,1.014,1.011,1.007,1.005,1.003,1.001,1)';
const SETTLE = 'cubic-bezier(.22,1,.36,1)';
const n = (v) => String(Math.round(v * 100) / 100);
const wide = (text, size) => (measure(text) * size) / 1000;
const box = (x, y, w, h, fill, more = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${more}/>`;
const bare = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '');
const at = (svg, x, y, w, h, more = '') => {
  const [, vb] = svg.match(/viewBox="([^"]+)"/);
  return `<svg x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" viewBox="${vb}"${more}>${bare(svg)}</svg>`;
};

class Play {
  constructor(ground, low) {
    this.css = '';
    this.out = box(0, 0, W, H, ground) + (low ? box(0, 610, W, 190, low) : '');
    this.k = 0;
  }
  add(part) {
    this.out += part;
    return this;
  }
  /** Something that arrives. from is where it starts, as CSS, and it ends where it is drawn. */
  come(part, from, when, { time = 0.7, ease = SPRING, origin = 'center' } = {}) {
    const k = `k${++this.k}`;
    this.css += `@keyframes ${k}{from{${from}}}.${k}{animation:${k} ${time}s ${ease} ${n(when)}s both;transform-box:fill-box;transform-origin:${origin}}`;
    return `<g class="${k}">${part}</g>`;
  }
  /** Something that goes through several places. frames: { percent: css } */
  go(part, frames, when, time, { ease = SETTLE, origin = 'center' } = {}) {
    const k = `k${++this.k}`;
    this.css += `@keyframes ${k}{${Object.entries(frames)
      .map(([p, css]) => `${p}%{${css}}`)
      .join(
        '',
      )}}.${k}{animation:${k} ${time}s ${ease} ${n(when)}s both;transform-box:fill-box;transform-origin:${origin}}`;
    return `<g class="${k}">${part}</g>`;
  }
  write(text, x, y, size, fill = DARK, middle = false) {
    let to = 0;
    let out = '';
    for (const ch of text) {
      if (letters[ch][1]) out += `<path transform="translate(${to})" d="${letters[ch][1]}"/>`;
      to += letters[ch][0];
    }
    return (
      `<g fill="${fill}" transform="translate(${n(middle ? x - wide(text, size) / 2 : x)} ${n(y)}) scale(${n(size * 10) / 10000})">` +
      out +
      `</g>`
    );
  }
  /** What the person types, one letter after another, in a box at the top. Returns when the typing ends. */
  type(text, { y = 56, w = 620, start = 0.5, each = 0.09 } = {}) {
    const x = (W - w) / 2;
    const size = 52;
    this.add(
      `<g>${box(x + 6, y + 8, w, 100, '#0b2f4d', ' rx="14" opacity=".2"')}${box(x, y, w, 100, '#fff', ' rx="14"')}`,
    );
    let to = x + 34;
    [...text].forEach((ch, i) => {
      if (letters[ch][1])
        this.add(
          this.come(
            `<path fill="${DARK}" transform="translate(${n(to)} ${y + 69}) scale(${size / 1000})" d="${letters[ch][1]}"/>`,
            'opacity:0',
            start + i * each,
            { time: 0.01, ease: 'linear' },
          ),
        );
      to += (letters[ch][0] * size) / 1000;
    });
    const k = `k${++this.k}`;
    const stops = [...text]
      .map(
        (_, i) =>
          `${n(((i + 1) / text.length) * 100)}%{transform:translateX(${n(wide(text.slice(0, i + 1), size))}px)}`,
      )
      .join('');
    this.css += `@keyframes ${k}{0%{transform:translateX(0)}${stops}}.${k}{animation:${k} ${n(each * text.length)}s step-end ${start}s both,blink 1s step-end infinite}@keyframes blink{50%{opacity:0}}`;
    this.add(`<g class="${k}">${box(x + 38, y + 24, 5, 54, '#0b6fb5')}</g></g>`);
    return start + text.length * each;
  }
  file() {
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
      `<style>` +
      `${this.css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>` +
      this.out +
      `</svg>\n`
    );
  }
}
const shadow = (x, y, w, h, tint = '#0b2f4d') => box(x + 10, y + 14, w, h, tint, ' opacity=".28"');

function nightPress() {
  const p = new Play('#0b4f7d', '#093f66');
  const end = p.type('aloha');
  const svg = bare(
    press.render({ word: 'aloha', pattern: 'turns', inks: 'coral', format: 'poster', detail: 3, misprint: 4 }),
  );
  // the paper, then one ink, then the other: the two plates of the print
  const [, defs, paper, plates] = svg.match(/^(<defs>.*?<\/defs>)<g style="isolation:isolate">(<rect[^>]*>)(.*)<\/g>$/);
  const cut = plates.indexOf('<g transform', 20);
  const put = (inside) => `<svg x="390" y="190" width="420" height="560" viewBox="0 0 900 1200">${inside}</svg>`;
  const ink = (plate, when) =>
    p.come(put(plate), 'clip-path:inset(0 0 100% 0)', when, { time: 0.85, ease: 'cubic-bezier(.6,0,.3,1)' });
  return p
    .add(put(defs))
    .add(
      p.come(
        `${shadow(390, 190, 420, 560, '#04233a')}` +
          put(paper) +
          `<g style="isolation:isolate">` +
          put(paper) +
          ink(plates.slice(0, cut), end + 0.75) +
          ink(plates.slice(cut), end + 1.6) +
          `</g>`,
        'transform:translateY(660px)',
        end + 0.1,
      ),
    )
    .file();
}

function signShop() {
  const p = new Play('#7fd0ee', '#5fb56c');
  p.out =
    box(0, 0, W, H, '#a9dff2') +
    `<path d="M0 560Q200 470 420 540T860 520T1200 560V800H0Z" fill="#8ec8a7"/>` +
    `<path d="M0 640Q300 590 640 640T1200 620V800H0Z" fill="#5fae7c"/>`;
  const end = p.type('Tide Pools');
  const svg = signs.render({
    lines: [
      { text: 'Lookout', far: '2 mi', arrow: 'left' },
      { text: 'Tide Pools', far: '½ mi', arrow: 'right' },
      { text: 'Picnic', far: '', arrow: 'right' },
    ],
    shape: 'planks',
    wood: 'redwood',
    paint: 'yellow',
    place: 'none',
  });
  const [, vw, vh] = svg.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);
  const [x, y, w] = [215, 176, 770];
  const h = (w * vh) / vw;
  p.add(`<defs><g id="sign">${at(svg, x, y, w, h)}</g></defs>`);
  const slice = (id, top, tall) => {
    p.add(`<clipPath id="${id}"><rect x="0" y="${n(top)}" width="1200" height="${n(tall)}"/></clipPath>`);
    return `<g clip-path="url(#${id})"><use href="#sign"/></g>`;
  };
  const k = w / vw;
  // the post first, then a plank for each line
  p.add(p.come(box(578, y + 60 * k, 44, 560 * k + 40, '#5a3320'), 'transform:translateY(520px)', end + 0.1));
  [0, 1, 2].forEach((i) =>
    p.add(
      p.come(
        slice(`l${i}`, y + (120 + i * 168 - 12) * k, 172 * k),
        `transform:translateX(${i % 2 ? 1200 : -1200}px) rotate(${i % 2 ? 6 : -6}deg)`,
        end + 0.5 + i * 0.32,
        { time: 0.8 },
      ),
    ),
  );
  return p.file();
}

function titleCards() {
  const p = new Play('#7fd0ee', '#6bbfe0');
  const end = p.type('Start before you feel ready', { w: 860, each: 0.05 });
  const s = {
    title: 'Start before you feel ready',
    small: '',
    size: 'slide',
    layout: 'side',
    tone: 'dark',
    word: 'ready',
    pattern: 'hills' in press.PATTERNS ? 'hills' : 'tides',
    inks: 'market',
    detail: 4,
    misprint: 3,
  };
  const svg = cards.render(s);
  const [, vw, vh] = svg.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);
  const [w, h] = [900, (900 * vh) / vw];
  const [x, y] = [150, 200];
  const part = w * 0.52;
  p.add(
    `<defs>` +
      `<g id="card">` +
      at(svg, x, y, w, h) +
      `</g>` +
      `<clipPath id="a">` +
      `<rect x="${x + part}" y="${y}" width="${w - part}" height="${h}"/></clipPath>` +
      `<clipPath id="b">` +
      `<rect x="${x}" y="${y}" width="${part}" height="${h}"/></clipPath></defs>`,
  );
  p.add(p.come(shadow(x, y, w, h), 'opacity:0', end + 0.9, { time: 0.6 }));
  p.add(p.come('<g clip-path="url(#a)"><use href="#card"/></g>', 'transform:translateX(760px)', end + 0.1));
  p.add(p.come('<g clip-path="url(#b)"><use href="#card"/></g>', 'transform:translateX(-1100px)', end + 0.45));
  return p.file();
}

function quiltBlocks() {
  const p = new Play('#cfe6d3', '#79b889');
  const block = quilts.renderBlock(
    { ...quilts.clean({}), colors: ['#fff6e3', '#2f6aa3', '#c8452f', '#1d3a5c'], prints: 'no' },
    'b',
  );
  p.add(`<defs><g id="one">${at(block, 0, 0, 150, 150)}</g></defs>`);
  const [x, y] = [285, 96];
  // one block, tapped together patch by patch, then the same block across the quilt
  p.add(
    p.come(shadow(x - 14, y - 14, 658, 638, '#1d4a3a') + box(x - 14, y - 14, 658, 638, '#c8452f'), 'opacity:0', 2.1, {
      time: 0.5,
    }),
  );
  p.add(
    p.go(
      `<use href="#one" x="${x + 160}" y="${y + 155}"/>`,
      { 0: 'transform:scale(0)', 22: 'transform:scale(3.1)', 62: 'transform:scale(3.1)', 100: 'transform:scale(1)' },
      0.3,
      2.3,
    ),
  );
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 4; col++) {
      if (row === 1 && col === 1) continue;
      const far = Math.hypot(row - 1, col - 1);
      p.add(
        p.come(
          `<use href="#one" x="${x + col * 160}" y="${y + row * 155}"/>`,
          `transform:translate(${(1 - col) * 160}px,${(1 - row) * 155}px) scale(.4);opacity:0`,
          2.45 + far * 0.2,
          { time: 0.8 },
        ),
      );
    }
  return p.file();
}

function roadTrip() {
  const p = new Play('#ffcf5c', '#efb93a');
  const end = p.type('Big Sur');
  const svg = roads.render({
    place: 'Big Sur',
    above: '',
    below: '',
    look: 'view',
    scene: 'coast',
    hour: 'sunset' in roads.HOURS ? 'sunset' : 'day',
    car: 'camper',
    turn: 3,
  });
  const [w, h] = [810, 540];
  const [x, y] = [195, 206];
  p.add(`<defs><g id="card">${at(svg, x, y, w, h)}</g></defs>`).add(
    p.come(shadow(x, y, w, h, '#7a4a00'), 'opacity:0', end + 1.1, { time: 0.5 }),
  );
  // the view builds up from the sky down, a strip at a time
  const cuts = [0, 0.3, 0.46, 0.62, 0.8, 1];
  cuts.slice(0, -1).forEach((c, i) => {
    p.add(
      `<clipPath id="c${i}">` +
        `<rect x="${x}" y="${n(y + h * c - (i ? 0.6 : 0))}" width="${w}" height="${n(h * (cuts[i + 1] - c) + 1)}"/></clipPath>`,
    );
    p.add(
      p.come(
        `<g clip-path="url(#c${i})"><use href="#card"/></g>`,
        `transform:translateY(${620 - i * 40}px)`,
        end + 0.05 + i * 0.16,
        { time: 0.8 },
      ),
    );
  });
  return p.file();
}

function pocketZine() {
  const p = new Play('#8cc9c2', '#79b9b1');
  const s = { pages: ['How to watch a sunset', 'Check what time it starts.'], pattern: 'tides', inks: 'coral' };
  const cover = zines.spreads(s)[0].svg;
  const tint = ['#fff', '#2a44b8', '#ff5f4a', '#fff', '#ff5f4a', '#fff', '#2a44b8', '#fff'];
  const [w, h, x, y] = [200, 300, 200, 90];
  const sheet = (row, col) => {
    const i = row * 4 + col;
    const line = ['#fff', '#fff'].includes(tint[i]) ? '#9aa6b2' : 'rgba(255,255,255,.75)';
    return (
      box(x + col * w, y + row * h, w, h, tint[i]) +
      [0, 1, 2, 3]
        .map((k) => box(x + col * w + 24, y + row * h + 50 + k * 34, [140, 118, 150, 84][k], 12, line, ' rx="6"'))
        .join('')
    );
  };
  const top = [0, 1, 2, 3].map((c) => sheet(0, c)).join('');
  const face =
    `<svg x="${x + w}" y="${y + h}" width="${w}" height="${h}" viewBox="${cover.match(/viewBox="([^"]+)"/)[1]}" preserveAspectRatio="none">` +
    bare(cover) +
    `</svg>`;
  const folds = `<path d="M${x} ${y + h}h800M${x + w} ${y}v600M${x + 2 * w} ${y}v600M${x + 3 * w} ${y}v600" stroke="#1d1f26" stroke-opacity=".3" stroke-width="2.500" stroke-dasharray="9 8"/>`;
  // one printed sheet, folded down, in from the right, in from the left, and there is the booklet
  const book = p.go(
    p.go(top, { 0: 'transform:scaleY(1)', 100: 'transform:scaleY(0)' }, 1.3, 0.6, {
      ease: 'cubic-bezier(.6,0,.4,1)',
      origin: 'bottom',
    }) +
      p.go(sheet(1, 2) + sheet(1, 3), { 0: 'transform:scaleX(1)', 100: 'transform:scaleX(0)' }, 2.05, 0.6, {
        ease: 'cubic-bezier(.6,0,.4,1)',
        origin: 'left',
      }) +
      p.go(sheet(1, 0), { 0: 'transform:scaleX(1)', 100: 'transform:scaleX(0)' }, 2.7, 0.5, {
        ease: 'cubic-bezier(.6,0,.4,1)',
        origin: 'right',
      }) +
      p.come(box(x + w + 7, y + h + 9, w, h, '#12403c', ' opacity=".35"'), 'opacity:0', 2.9, { time: 0.4 }) +
      face +
      p.go(folds, { 0: 'opacity:1', 100: 'opacity:0' }, 1.2, 0.3),
    { 0: 'transform:translate(0,0) scale(1)', 100: 'transform:translate(100px,-140px) scale(1.95)' },
    3.2,
    0.9,
    { origin: `${n(((w * 1.5) / 800) * 100)}% 75%` },
  );
  return p.add(p.come(book, 'transform:translateY(720px) rotate(-5deg)', 0.2)).file();
}

function cardStack() {
  const p = new Play('#b4e0f2', '#9dd3ea');
  const card = (line, i) => {
    let g =
      `<g transform="translate(600 ${380 + i * 4}) rotate(${[-7, 4, -3, 6, -1][i]})">` +
      box(-318, -190, 660, 400, '#0b4f7d', ' rx="12" opacity=".22"') +
      box(-330, -204, 660, 400, ['#e6f1f7', '#edf5f9', '#f3f8fb', '#f9fcfd', '#fff'][i], ' rx="12"') +
      `<path d="M-330 -118H330" stroke="#d8432b" stroke-width="5"/>` +
      `<path d="M-330 -34H330M-330 46H330M-330 126H330" stroke="#c9e2ef" stroke-width="3"/>`;
    g +=
      p.write(`Card ${5 - i} of 5`, -292, -142, 32, '#525a66') +
      line.map((t, k) => p.write(t, -292, -48 + k * 80, 56)).join('');
    return `${g}</g>`;
  };
  const notes = [
    ['Try the', 'taco place'],
    ['Call Mom', 'on Sunday'],
    ['Read this', 'at lunch'],
    ['A picnic with', 'one pie each'],
    ['A better name', 'for the boat'],
  ];
  notes.forEach((line, i) => {
    const dealt = p.come(
      card(line, i),
      `transform:translate(${i % 2 ? 900 : -900}px,-500px) rotate(${i % 2 ? 40 : -40}deg)`,
      0.15 + i * 0.17,
      { time: 0.7 },
    );
    if (i === 4)
      p.add(
        p.go(dealt, { 0: 'transform:none', 100: 'transform:translateX(1150px) rotate(18deg)' }, 2.1, 0.7, {
          ease: 'cubic-bezier(.5,0,.75,.6)',
        }),
      );
    else if (i === 3)
      p.add(
        p.go(dealt, { 0: 'transform:none', 100: 'transform:translateX(-1150px) rotate(-18deg)' }, 3.2, 0.7, {
          ease: 'cubic-bezier(.5,0,.75,.6)',
        }),
      );
    else p.add(dealt);
  });
  const stamp = (word, x, fill, when) =>
    p.add(
      p.go(
        `${box(x - 130, 640, 260, 96, fill, ' rx="48"')}${p.write(word, x, 706, 50, fill === '#ffd23f' ? DARK : '#fff', true)}`,
        { 0: 'transform:scale(0)', 30: 'transform:scale(1.08)', 75: 'transform:scale(1)', 100: 'transform:scale(0)' },
        when,
        1.05,
      ),
    );
  stamp('Keep', 870, '#ffd23f', 1.85);
  stamp('Let go', 330, '#0b4f7d', 2.95);
  return p.file();
}

function placeCards() {
  const p = new Play('#ffd23f', '#f2b81f');
  p.add(
    `<defs>` +
      `<linearGradient id="k" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="#93b9e0"/>` +
      `<stop offset=".6" stop-color="#ffc79a"/>` +
      `<stop offset="1" stop-color="#ffe6ab"/></linearGradient>` +
      `<clipPath id="glass">` +
      `<rect x="426" y="66" width="348" height="668" rx="40"/></clipPath></defs>`,
  );
  let screen = `${box(426, 66, 348, 668, 'url(#k)')}${p.go('<circle cx="600" cy="560" r="92" fill="#fff8d6"/>', { 0: 'transform:translateY(120px)', 33: 'transform:translateY(40px)', 66: 'transform:translateY(-50px)', 100: 'transform:translateY(-150px)' }, 0.9, 3)}${box(426, 520, 348, 220, '#14608c')}`;
  [
    ['Open the', 'laptop'],
    ['Fill a glass', 'of water'],
    ['Write', 'one line'],
  ].forEach((step, i) => {
    const words = step.map((t, k) => p.write(t, 600, 196 + k * 60, 50, DARK, true)).join('');
    const on = 0.9 + i * 1.05;
    const come = i ? p.come(words, 'transform:translateX(360px)', on, { time: 0.6 }) : words;
    screen +=
      i < 2
        ? p.go(come, { 0: 'transform:none', 100: 'transform:translateX(-380px)' }, on + 1.05, 0.35, { ease: 'ease-in' })
        : come;
    const dot = (x, fill) => `<circle cx="${x}" cy="122" r="11" fill="${fill}"/>`;
    screen +=
      dot(560 + i * 40, 'rgba(29,31,38,.22)') +
      p.come(dot(560 + i * 40, DARK), 'transform:scale(0)', on + 0.85, { time: 0.4 });
  });
  screen += box(496, 606, 208, 80, '#ffd23f', ' rx="14"') + p.write('Done', 600, 662, 44, DARK, true);
  [1.8, 2.85, 3.9].forEach((when) => {
    screen += p.go(
      '<circle cx="600" cy="646" r="70" fill="#fff"/>',
      { 0: 'transform:scale(0);opacity:.7', 100: 'transform:scale(1.4);opacity:0' },
      when,
      0.45,
    );
  });
  return p
    .add(
      p.come(
        `${box(424, 74, 380, 700, '#6b4a00', ' rx="56" opacity=".25"')}` +
          box(410, 50, 380, 700, DARK, ' rx="54"') +
          `<g clip-path="url(#glass)">` +
          screen +
          `</g>`,
        'transform:translateY(780px)',
        0.1,
      ),
    )
    .file();
}

function sketchbook() {
  const p = new Play('#8fd3ea', '#7cc5de');
  const s = new Sketch('play');
  const color = (svg) =>
    svg
      .replace(/var\(--sk-([a-z]+)\)/g, (_, name) => INK[name])
      .replace(/ class="[^"]*"/g, '')
      .replace(/<use href="#[^"]*"[^>]*>/g, '');
  const [k, ox, oy] = [1.32, 72, 58];
  p.add(
    `${box(ox + 12, oy + 14, 800 * k, 520 * k, '#0b4f7d', ' opacity=".25"')}${box(ox, oy, 800 * k, 520 * k, INK.paper, ` rx="8" stroke="${DARK}" stroke-width="6"`)}`,
  );
  const put = (part) =>
    `<g transform="translate(${ox} ${oy}) scale(${k})" fill="none" stroke-linecap="round" stroke-linejoin="round">` +
    part +
    `</g>`;
  p.add(
    put(
      color(
        s.line([
          [40, 474],
          [760, 476],
        ]),
      ),
    ),
  );
  // the words fly into the beak, and the beak fills
  const empty = put(color(s.pelican(140, 474, 1.55, { full: 0.1 })));
  const full = put(color(s.pelican(140, 474, 1.55, { full: 0.8, eye: 'happy' })));
  p.add(p.go(empty, { 0: 'opacity:1', 99: 'opacity:1', 100: 'opacity:0' }, 0, 2.55, { ease: 'linear' }));
  p.add(
    p.go(full, { 0: 'opacity:0', 1: 'opacity:1;transform:scaleY(.96)', 100: 'opacity:1;transform:none' }, 2.5, 0.5, {
      origin: 'bottom',
      ease: SPRING,
    }),
  );
  [
    ['How', 'sun', 820, 120],
    ['does', 'sea', 960, 190],
    ['AI', 'coral', 850, 280],
    ['work', 'leaf', 990, 350],
  ].forEach(([word, fill, x, y], i) => {
    const w = wide(word, 48) + 44;
    const tag = `${box(x, y, w, 78, INK[fill], ` rx="8" stroke="${DARK}" stroke-width="5"`)}${p.write(word, x + 22, y + 55, 48)}`;
    const [dx, dy] = [600 - x - w / 2, 340 - y];
    p.add(
      p.go(
        p.come(tag, 'transform:scale(0)', 0.3 + i * 0.12),
        {
          0: 'transform:none;opacity:1',
          60: `transform:translate(${n(dx * 0.6)}px,${n(dy * 0.6 - 120)}px) scale(.8);opacity:1`,
          96: `transform:translate(${n(dx)}px,${n(dy)}px) scale(.35);opacity:1`,
          100: `transform:translate(${n(dx)}px,${n(dy)}px) scale(.2);opacity:0`,
        },
        1.1 + i * 0.32,
        0.6,
        { ease: 'ease-in' },
      ),
    );
  });
  p.add(p.come(p.write('4 tokens', 800, 210, 72), 'transform:translateY(40px);opacity:0', 2.8)).add(
    p.come(p.write('in the beak', 800, 272, 46, INK.soft), 'transform:translateY(40px);opacity:0', 2.95),
  );
  return p.file();
}

function wordOfMouth() {
  const p = new Play('#12395a');
  const people = crowd.crowd('cover', { w: 1200, h: 800, count: 230, gap: 58 });
  const run = crowd.spread(people, { tells: 4, joins: 5, seed: 'cover' });
  const R = 15;
  run.rounds.forEach((list, round) =>
    list.forEach((i) => {
      const from = run.from[i];
      if (from >= 0 && round < 9) {
        const [a, b] = [people[from], people[i]];
        const len = Math.hypot(a.x - b.x, a.y - b.y);
        const k = `k${++p.k}`;
        p.css += `@keyframes ${k}{from{stroke-dashoffset:${n(len)}}}.${k}{animation:${k} .4s ease-out ${n(0.5 + round * 0.34)}s both}`;
        p.add(
          `<path class="${k}" d="M${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}" stroke="#ffd23f" stroke-opacity=".45" stroke-width="4" stroke-dasharray="${n(len)}"/>`,
        );
      }
    }),
  );
  people.forEach((d, i) => {
    p.add(`<circle cx="${n(d.x)}" cy="${n(d.y)}" r="${R}" fill="#3a6a90"/>`);
    if (run.when[i] >= 0)
      p.add(
        p.come(
          `<circle cx="${n(d.x)}" cy="${n(d.y)}" r="${R + 1}" fill="${run.when[i] === 0 ? '#ff8f66' : '#ffd23f'}"/>`,
          'transform:scale(0)',
          0.35 + run.when[i] * 0.34 + (i % 5) * 0.03,
          { time: 0.6 },
        ),
      );
  });
  return p.file();
}

/** 320 new sets of cases: a dot for each set lands in the pile, and the two boats keep changing places. */
function runItAgain() {
  const test = { n: 50, a: 41, b: 43 };
  const list = rerun.runs(test, 320, 3);
  const p = new Play('#0b3a5c');
  const [A, B2, TIE] = ['#ff7a45', '#46d3c0', '#f4f1e4'];
  p.add(
    box(0, 0, W, 330, '#a9dcec') +
      '<circle cx="950" cy="92" r="46" fill="#fff6cf"/><path d="M0 170V120Q90 74 150 128Q220 104 300 170Z" fill="#7fbf98"/>',
  );
  const swell = (y, tall, fill) =>
    `<path d="M0 ${y}${Array.from({ length: 6 }, (_, i) => `q50 ${i % 2 ? tall : -tall} 100 0t100 0`).join('')}V340H0Z" fill="${fill}"/>`;
  const boat = (color) =>
    `<path d="M-60 0H66Q46 30 18 30H-32Q-52 26 -60 0Z" fill="#fff8e8"/>` +
    `<path d="M-56 9H56L52 16H-54Z" fill="${color}"/>` +
    `<path d="M0 0V-120H6V0Z" fill="#7a4d33"/>` +
    `<path d="M11 -120Q74 -66 60 -12H11Z" fill="${color}"/>` +
    `<path d="M-5 -102Q-42 -52 -50 -12H-5Z" fill="#fff"/>`;
  const at = (v) => 300 + ((v - 34) / 16) * 640; // how far a boat gets is its score in that run
  const race = (k) => {
    const end = at([41, 43][k]);
    return Object.fromEntries([
      [0, `transform:translateX(${n(120 - end)}px)`],
      ...list.slice(0, 8).map((run, i) => [n(12 + i * 11), `transform:translateX(${n(at(run[k]) - end)}px)`]),
      [100, 'transform:none'],
    ]);
  };
  p.add(swell(170, 12, '#5cb9d6'));
  p.add(p.go(`<g transform="translate(${at(41)} 206)">${boat(A)}</g>`, race(0), 0.4, 4.6));
  p.add(swell(222, 13, '#2f93bd'));
  p.add(p.go(`<g transform="translate(${at(43)} 282)">${boat(B2)}</g>`, race(1), 0.4, 4.6));
  p.add(
    swell(306, 14, '#17618f') +
      box(0, 330, W, 30, '#17618f') +
      box(0, 340, W, 60, '#125179') +
      box(0, 400, W, 70, '#0e4568'),
  );
  p.add(box(0, 736, W, 64, '#d9c08f'));
  const seen = {};
  list.forEach(([a, b], i) => {
    const k = Math.max(-12, Math.min(14, b - a));
    const nth = (seen[k] = (seen[k] || 0) + 1);
    const [col, row] = [(nth - 1) % 2, Math.floor((nth - 1) / 2)];
    const [x, y] = [540 + k * 42 + (col ? 10 : -10), 724 - row * 20];
    p.add(
      p.come(
        `<circle cx="${n(x)}" cy="${n(y)}" r="9" fill="${a > b ? A : b > a ? B2 : TIE}"/>`,
        `transform:translateY(${n(340 - y)}px);opacity:0`,
        0.7 + 3.6 * (1 - (1 - i / 320) ** 0.5),
        { time: 0.6, ease: 'cubic-bezier(.4,0,.7,1)' },
      ),
    );
  });
  const k = rerun.count(list);
  p.add(
    p.come(
      p.write(String(k.first), 50, 500, 118, A) +
        p.write(String(k.second), W - 50 - wide(String(k.second), 118), 500, 118, B2),
      'opacity:0',
      4.2,
      { time: 0.4, ease: 'linear' },
    ),
  );
  return p.file();
}

/** The tide lifts the judge as far as luck would, then it climbs the rest by itself. */
function secondJudge() {
  const s = judge.sums({ both: 45, through: 5, away: 5, caught: 45 });
  const p = new Play('#7fcdec');
  const [tide, deck] = [pool.at(s.luck), pool.at(s.agree)];
  const low = pool.at(0.06) - tide;
  const rise = 0.4;
  p.add(pool.sky + pool.pole);
  p.add(
    `<g transform="translate(0 ${n(deck + 4)})">` +
      p.go(
        pool.judge('happy'),
        {
          0: `transform:translateY(${n(low + tide - deck)}px)`,
          38: `transform:translateY(${n(tide - deck)}px)`,
          52: `transform:translateY(${n(tide - deck)}px)`,
          100: 'transform:none',
        },
        rise,
        4.4,
        { ease: 'cubic-bezier(.4,0,.3,1)' },
      ) +
      `</g>`,
  );
  p.add(
    `<g transform="translate(0 ${n(tide)})">` +
      p.come(pool.water, `transform:translateY(${n(low)}px)`, rise, { time: 1.67, ease: 'cubic-bezier(.4,0,.3,1)' }) +
      `</g>`,
  );
  p.add(
    `<g transform="translate(0 ${n(tide + 110)})">` +
      p.come(pool.life, 'opacity:0', 1.6, { time: 0.5, ease: 'linear' }) +
      `</g>` +
      pool.floor,
  );
  const big = (v, x, y, when, color) =>
    p.add(p.come(p.write(String(v), x, y, 170, color), 'opacity:0;transform:translateY(24px)', when));
  big(Math.round(s.luck * 100), 90, tide - 40, 2, '#0b4f7d');
  big(Math.round(s.agree * 100), 880, deck + 96, 4.2, '#10202e');
  return p.file();
}

/** The judge walks along the beach. The mistakes it notices jump out of the sand, and the others open their eyes and stay. */
function plantedMistakes() {
  const p = new Play('#ffd9ae');
  const NOTICED = [0, 1, 5, 9];
  const many = 11;
  const step = 0.3; // seconds from one mistake to the next
  const at0 = 0.7;
  p.add(beach.back + beach.sand);
  for (let i = 0; i < many; i++) {
    const spot = beach.spot(i, 13);
    const when = at0 + i * step;
    const put = (x, y, s, part) => `<g transform="translate(${n(x)} ${n(y)}) scale(${s})">${part}</g>`;
    if (NOTICED.includes(i)) {
      const top = beach.TOP - 26;
      p.add(
        put(
          spot.x,
          spot.y,
          1,
          p
            .go(beach.crab('', 'asleep'), { 0: 'opacity:1', 100: 'opacity:0' }, when, 0.05, { ease: 'linear' })
            .replace('<g ', '<g opacity="0" '),
        ),
      );
      p.add(put(spot.x, spot.y, 1, p.come(beach.hole, 'opacity:0', when, { time: 0.05, ease: 'linear' })));
      p.add(
        put(
          spot.x,
          top,
          1,
          p.come(
            p.come(beach.crab('', 'caught'), `transform:translateY(${n(spot.y - top)}px) scale(.8)`, when, {
              time: 0.75,
            }),
            'opacity:0',
            when,
            { time: 0.05, ease: 'linear' },
          ),
        ),
      );
    } else {
      p.add(put(spot.x, spot.y, 1, p.come(beach.crab('', 'asleep'), 'opacity:1', 0, { time: 0.01 })));
      p.add(put(spot.x, spot.y, 1, p.come(beach.crab('', 'missed'), 'opacity:0', when, { time: 0.2, ease: 'linear' })));
    }
  }
  const hops = Object.fromEntries(
    Array.from({ length: 21 }, (_, k) => [
      k * 5,
      `transform:translate(${n(-1060 + (1060 * k) / 20)}px,${k % 2 && k < 20 ? -18 : 0}px)`,
    ]),
  );
  p.add(
    `<g transform="translate(930 ${beach.TOP - 8}) scale(1.15)">` +
      p.go(pool.bird('worried'), hops, 0.3, at0 + many * step, { ease: 'linear' }) +
      `</g>`,
  );
  p.add(
    p.come(p.write(String(NOTICED.length), 60, 190, 190, '#10202e'), 'opacity:0;transform:translateY(24px)', 4.2, {
      time: 0.5,
    }) +
      p.come(
        p.write(`OF ${many}`, 62 + wide(String(NOTICED.length), 190) + 26, 190, 96, '#10202e'),
        'opacity:0;transform:translateY(24px)',
        4.3,
        { time: 0.5 },
      ),
  );
  return p.file();
}

/** Two boards swing onto the post and point different ways. */
function twoAnswers() {
  const p = new Play('#86cfea');
  const write = (text, x, y, size, fill) => p.write(text, x, y, size, fill, true);
  const swing = (i, words, when) =>
    p.go(
      post.board(i, 2, words, 92, write),
      {
        0: `transform:rotate(${i ? 40 : -40}deg);opacity:0`,
        45: `transform:rotate(${i ? -8 : 8}deg);opacity:1`,
        75: `transform:rotate(${i ? 3 : -3}deg)`,
        100: 'transform:none',
      },
      when,
      0.9,
      { origin: i ? '95% 50%' : '5% 50%' },
    );
  p.add(post.sky + post.post);
  p.add(swing(1, '10 days', 1.5) + swing(0, '3 days', 0.5));
  p.add(
    `<g transform="translate(250 716) scale(1.5)">` +
      p.go(
        post.bird,
        { 0: 'transform:none', 30: 'transform:rotate(-7deg)', 60: 'transform:rotate(-7deg)', 100: 'transform:none' },
        2.5,
        1.4,
        { origin: '50% 100%' },
      ) +
      `</g>`,
  );
  return p.file();
}

/** A plan of eight tasks swims by in three lanes, and one person checks each task. */
function howManyAgents() {
  const check = 6;
  const { tasks } = crew.read(`Read: 15
Plan: 12, after Read
Build: 30, after Plan
Draw: 22, after Plan
Write: 26, after Read
Test: 18, after Build
Help: 16, after Draw
Try it: 14, after Test, Help and Write`);
  const answer = crew.plan(tasks, { check, handoff: 3 });
  const run = answer.runs[answer.enough - 1];
  const p = new Play('#1f7fae');
  const write = (text, x, y, size, fill) => p.write(text, x, y, size, fill);
  const fits = (name, room, size) => (wide(name, size) < room ? name : '');
  const when = (minutes) => 0.5 + (minutes / run.minutes) * 4;
  const swim = (part, minutes) => p.come(part, 'transform:translateX(-46px);opacity:0', when(minutes), { time: 0.5 });
  p.add(lanes.pool(run, check, write) + lanes.clock(run, check, write, crew.time));
  tasks.forEach((_, i) => {
    p.add(swim(lanes.float(tasks, run, check, i, write, fits), run.blocks[i].start));
    p.add(swim(lanes.tick(run, check, i), run.blocks[i].from));
  });
  return p.file();
}

/** The kite is the judge's score and goes up and up. The hill is your score, and it goes down after the flag. */
function pushTooHard() {
  const { answers } = push.read(judges.long);
  const { points, peak } = push.push(answers);
  const best = { judge: Math.max(...answers.map((a) => a.judge)), yours: Math.max(...answers.map((a) => a.yours)) };
  const at = hill.places(points, best);
  const last = at.at(-1);
  const top = at[points.indexOf(peak)];
  const p = new Play('#8fd3ea');
  const [from, time] = [0.4, 3.6];
  const share = (x) => (x - hill.LEFT) / (last.x - hill.LEFT);
  p.add(hill.sky);
  p.add(
    p.come(hill.hill(at) + hill.trail(at), `clip-path:inset(0 ${n(((W - hill.LEFT) / W) * 100)}% 0 0)`, from, {
      time,
      ease: 'linear',
    }),
  );
  p.add(p.come(hill.flag(top.x, top.yours), 'transform:translateY(40px);opacity:0', from + time * share(top.x)));
  p.add(
    `<g transform="translate(${n(last.x)} ${n(last.judge)})">` +
      p.go(
        hill.kite,
        Object.fromEntries(
          at.map((spot) => [
            n(share(spot.x) * 100),
            `transform:translate(${n(spot.x - last.x)}px,${n(spot.judge - last.judge)}px)`,
          ]),
        ),
        from,
        time,
        { ease: 'linear' },
      ) +
      `</g>`,
  );
  return p.file();
}

/** Lights come on behind the doors that open, and boards go up across the ones that don't. The sign counts them. */
function roomToSayNo() {
  const p = new Play('#33406f');
  const words = (text, x, y, size, fill) => p.write(text, x, y, size, fill, true);
  const boxes = [
    ['summary', 'fine'],
    ['order', 'loose'],
    ['mood', 'trap'],
    ['refund', 'trap'],
    ['phone', 'fine'],
    ['date', 'trap'],
    ['plan', 'trap'],
    ['tags', 'fine'],
  ];
  const plan = motel.plan(boxes.length);
  const traps = boxes.filter(([, state]) => state === 'trap').length;
  const from = (i) => 0.5 + i * 0.34;
  p.add(motel.sky + motel.house(plan));
  boxes.forEach(([name, state], i) => {
    const drawn = motel.room(plan.rooms[i], name, state, words);
    // Each part moves by itself: what is behind stays, the boards or the note arrive.
    const [still, boards] = drawn.replace(/<\/g>$/, '').split('<g class="boards">');
    p.add(`${still}</g>`);
    if (state === 'fine')
      p.add(
        p
          .come(motel.room(plan.rooms[i], '', 'shut', words), 'opacity:1', from(i), { time: 0.01 })
          .replace('<g class="', '<g opacity="0" class="'),
      );
    else p.add(p.come(`<g>${boards}`, 'transform:scale(1.7) rotate(8deg);opacity:0', from(i), { time: 0.45 }));
  });
  p.add(motel.sign(words, '', []));
  // The number on the sign goes up with each boarded door. Only the last one stays.
  const times = boxes.flatMap(([, state], i) => (state === 'trap' ? [from(i)] : []));
  const end = times.at(-1) + 0.01;
  times.forEach((time, i) => {
    const number = words(String(i + 1), 168, 322, 128, '#ffd23f');
    const at = (seconds) => n((seconds / end) * 100);
    if (i === traps - 1) p.add(p.come(number, 'opacity:0', time, { time: 0.01, ease: 'linear' }));
    else {
      const frames = { 0: 'opacity:0', [at(time)]: 'opacity:0', [at(time + 0.01)]: 'opacity:1' };
      Object.assign(frames, {
        [at(times[i + 1])]: 'opacity:1',
        [at(times[i + 1] + 0.01)]: 'opacity:0',
        100: 'opacity:0',
      });
      p.add(p.go(number, frames, 0, end, { ease: 'linear' }).replace('<g class="', '<g opacity="0" class="'));
    }
  });
  p.add(words('have no', 168, 366, 32, '#fffdf6') + words('way out', 168, 402, 32, '#fffdf6'));
  return p.file();
}

/** The sun goes down while the pelican reads. It picks the answer with the seal, and the plain one was right. */
function youBeTheJudge() {
  const p = new Play('#ffb98f');
  const [plain, dressed] = [
    [236, 430, -5],
    [946, 424, 5],
  ];
  const place = ([x, y, turn], part) => `<g transform="translate(${x} ${y}) rotate(${turn})">${part}</g>`;
  const [read, pick, told] = [0.7, 3.1, 4];
  const end = pair.sunAt(0.72);
  p.add(pair.sky);
  p.add(
    `<g transform="translate(0 ${n(end)})">` +
      p.come(pair.sun, `transform:translateY(${n(pair.sunAt(0) - end)}px)`, read, {
        time: pick - read,
        ease: 'linear',
      }) +
      `</g>`,
  );
  p.add(pair.sea + pair.sand + `<g transform="translate(580 642)">${pair.stump}</g>`);
  const letter = (which) => p.write(which, -112, -100, 88, '#10202e');
  p.add(p.come(place(plain, pair.plain + letter('A')), 'transform:translateY(-640px)', 0.1));
  p.add(p.come(place(dressed, pair.dressed + letter('B')), 'transform:translateY(-640px)', 0.25));
  p.add(p.come(place(dressed, `<g transform="translate(94 -128)">${pair.seal}</g>`), 'transform:scale(0)', 0.8));
  const bird = (face) => `<g transform="translate(496 646) scale(1.72)">${pool.bird(face)}</g>`;
  // It looks at one answer, then at the other, by turning around.
  p.add(
    p.go(
      p.go(bird('open'), { 0: 'opacity:1', 99: 'opacity:1', 100: 'opacity:0' }, told, 0.02, { ease: 'linear' }),
      {
        0: 'transform:none',
        8: 'transform:scaleX(-1)',
        44: 'transform:scaleX(-1)',
        54: 'transform:none',
        88: 'transform:none',
        94: 'transform:translate(26px,-8px)',
        100: 'transform:none',
      },
      read,
      told - read,
    ),
  );
  p.add(p.come(bird('worried'), 'opacity:0', told, { time: 0.02, ease: 'linear' }));
  p.add(p.come(`<g transform="translate(830 612)">${pair.cross}</g>`, 'transform:scale(0)', told));
  p.add(p.come(`<g transform="translate(330 606)">${pair.tick}</g>`, 'transform:scale(0)', told + 0.35));
  return p.file();
}

/** Bottles fill the sea through the night. Then the light finds one, and they keep coming until morning. */
function beforeAnyoneNotices() {
  const { badEachHour, before, after } = notice.once(
    notice.clean({ actions: 2000, wrong: 5, check: 2, wait: 8, stop: 4, cost: 40, spot: 80, look: 1.5, often: 4 }),
  );
  const many = before.usual + Math.round(after);
  const hours = many / badEachHour;
  const x = (hour) => 60 + (hour / hours) * 1080;
  const found = x(hours - 12);
  const p = new Play('#14264d');
  const start = 0.4;
  const time = 3.8;
  const bottles = Array.from({ length: many }, (_, i) => ({
    x: x((i + 0.5) / badEachHour),
    y: shore.depth(i),
    when: start + ((i + 0.5) / many) * time,
  }));
  const lit = bottles.reduce((a, b) => (Math.abs(b.x - found) < Math.abs(a.x - found) ? b : a));
  lit.y = 392;
  p.add(shore.sky(found, 1140) + shore.sea);
  p.add(p.come(shore.lighthouse(found + 74, lit), 'opacity:0', lit.when, { time: 0.4, ease: 'linear' }));
  bottles.forEach((b, i) =>
    p.add(
      `<g transform="translate(${n(b.x)} ${n(b.y)}) scale(1.9) rotate(${((i * 37) % 50) - 25})">` +
        p.come(shore.bottle(b === lit ? '#ffd23f' : undefined), 'transform:translateY(-14px);opacity:0', b.when, {
          time: 0.5,
        }) +
        `</g>`,
    ),
  );
  return p.file();
}

export const plays = {
  'two-answers': twoAnswers,
  'how-many-agents': howManyAgents,
  'room-to-say-no': roomToSayNo,
  'you-be-the-judge': youBeTheJudge,
  'push-too-hard': pushTooHard,
  'before-anyone-notices': beforeAnyoneNotices,
  'planted-mistakes': plantedMistakes,
  'second-judge': secondJudge,
  'run-it-again': runItAgain,
  'word-of-mouth': wordOfMouth,
  'ai-sketchbook': sketchbook,
  'pocket-zine': pocketZine,
  'road-trip-cards': roadTrip,
  'quilt-blocks': quiltBlocks,
  'card-stack': cardStack,
  'title-cards': titleCards,
  'place-cards': placeCards,
  'sign-shop': signShop,
  'night-press': nightPress,
};
/** The last moment of a play, as a picture that stands still. */
export const still = (svg) => svg.replace(/<style>.*?<\/style>/s, '').replace(/ class="k\d+"/g, '');
