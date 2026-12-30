/* Quilt Blocks engine. A block, how it repeats and a size go in. A picture and a cutting list come out.
   Runs in the browser (globalThis.QuiltBlocks) and in Node (require).

   A block is a square grid of patches. A patch is [cut, one, two]: cut 0 is a whole square of fabric `one`,
   cut 1 is split from the bottom left to the top right (one is the upper left half, two the lower right),
   cut 2 is split from the top left to the bottom right (one is the upper right half, two the lower left).
   Fabrics are 0 to 3, shown to people as A to D. Every length is in inches. */
(function (root) {
  'use strict';

  const PALETTES = {
    porch: { name: 'Porch', colors: ['#fbf0dc', '#c4412f', '#284d7c', '#efb43a'] },
    coast: { name: 'Coast', colors: ['#f2f6f1', '#1f7397', '#f08159', '#f6d272'] },
    prairie: { name: 'Prairie', colors: ['#f7efd6', '#41794c', '#e0873a', '#8a3f4a'] },
    canyon: { name: 'Canyon', colors: ['#f7e5cd', '#a9482f', '#2c7a80', '#e5a13b'] },
    berry: { name: 'Berry', colors: ['#fdf0ee', '#9c2f5c', '#e890a0', '#3f6f60'] },
    night: { name: 'Night', colors: ['#202a4a', '#f5cb62', '#ea7c5e', '#80b8cb'] },
  };
  const LAYOUTS = {
    side: { name: 'Side by side' },
    swap: { name: 'Every second one swaps A and B' },
    plain: { name: 'Plain squares between' },
    strips: { name: 'Strips between' },
  };
  const PATCHES = [2, 3, 4]; // finished patch, so a block is 2 to 4 times this
  const BORDERS = [0, 3, 5];
  const LETTERS = ['A', 'B', 'C', 'D'];
  const STRIP = 2; // finished strip between blocks
  const SEAM = 0.5; // a quarter inch on each side
  const TRIANGLE = 0.875; // added to a square that is cut once corner to corner
  const WIDTH = 40; // usable width of a bolt of quilting cotton
  const BINDING = 2.5;
  const SPARE = 1.1; // a tenth more, for straightening and mistakes

  // ---- blocks ----
  const A = [0, 0, 0];
  const B = [0, 1, 1];
  const C = [0, 2, 2];
  const D = [0, 3, 3];
  /** A patch after its block turns a quarter turn to the right. */
  const turn = ([cut, one, two]) => (cut === 0 ? [0, one, two] : cut === 1 ? [2, one, two] : [1, two, one]);
  /** The four places a patch lands on as the block turns. */
  function around(at, grid) {
    const out = [];
    for (let i = 0, [r, c] = [Math.floor(at / grid), at % grid]; i < 4; i++) {
      out.push(r * grid + c);
      [r, c] = [c, grid - 1 - r];
    }
    return out;
  }
  /** Put a patch down and copy it, turned, to the other three sides. */
  function spread(patches, grid, at, patch) {
    const next = patches.slice();
    let now = patch;
    for (const place of around(at, grid)) {
      next[place] = now;
      now = turn(now);
    }
    if (grid % 2 && at === (grid * grid - 1) / 2) next[at] = patch;
    return next;
  }
  const build = (grid, parts) =>
    Object.entries(parts).reduce(
      (patches, [at, patch]) => spread(patches, grid, Number(at), patch),
      Array(grid * grid).fill(A),
    );

  const BLOCKS = {
    sawtooth: { name: 'Sawtooth Star', grid: 4, patches: build(4, { 1: [2, 0, 1], 4: [2, 1, 0], 5: C }) },
    friendship: { name: 'Friendship Star', grid: 3, patches: build(3, { 1: [2, 0, 1], 4: B }) },
    pinwheel: { name: 'Pinwheel', grid: 2, patches: build(2, { 0: [2, 0, 1] }) },
    dutchman: {
      name: 'Dutchman’s Puzzle',
      grid: 4,
      patches: build(4, { 0: [1, 0, 1], 1: [2, 0, 1], 4: [1, 0, 2], 5: [2, 0, 2] }),
    },
    shoofly: { name: 'Shoo Fly', grid: 3, patches: build(3, { 0: [1, 0, 1], 4: C }) },
    nine: { name: 'Nine Patch', grid: 3, patches: build(3, { 0: B, 1: A, 4: D }) },
  };

  // ---- settings ----
  const own = (table, key, fallback) => (Object.prototype.hasOwnProperty.call(table, key) ? key : fallback);
  const whole = (value, lo, hi, fallback) => {
    const v = Math.round(Number(value));
    return value === '' || value == null || !Number.isFinite(v) ? fallback : Math.min(hi, Math.max(lo, v));
  };
  const okPatch = (p) =>
    Array.isArray(p) && [0, 1, 2].includes(p[0]) && [p[1], p[2]].every((f) => [0, 1, 2, 3].includes(f));
  function clean(raw) {
    const s = raw || {};
    const start = BLOCKS.sawtooth;
    const good =
      [2, 3, 4].includes(s.grid) &&
      Array.isArray(s.patches) &&
      s.patches.length === s.grid * s.grid &&
      s.patches.every(okPatch);
    const colors = Array.isArray(s.colors) ? s.colors : [];
    return {
      grid: good ? s.grid : start.grid,
      patches: (good ? s.patches : start.patches).map(([cut, one, two]) => (cut ? [cut, one, two] : [0, one, one])),
      colors: PALETTES.porch.colors.map((color, i) =>
        /^#[0-9a-f]{6}$/i.test(colors[i]) ? colors[i].toLowerCase() : color,
      ),
      prints: !(s.prints === false || s.prints === 'no'),
      layout: own(LAYOUTS, s.layout, 'side'),
      across: whole(s.across, 1, 12, 4),
      down: whole(s.down, 1, 12, 5),
      patch: PATCHES.includes(Number(s.patch)) ? Number(s.patch) : 3,
      border: BORDERS.includes(Number(s.border)) && s.border !== '' && s.border != null ? Number(s.border) : 3,
    };
  }

  /** Tap a patch. tool is a fabric (0 to 3) or 'cut', half is 1 or 2, and all copies the change to every side. */
  function tap(raw, at, half, tool, all) {
    const s = clean(raw);
    const [cut, one, two] = s.patches[at];
    let patch;
    if (tool === 'cut') {
      const other = one === two ? (one === 0 ? 1 : 0) : two;
      patch = cut === 0 ? [1, one, other] : cut === 1 ? [2, one, two] : [0, one, one];
    } else if (cut === 0) patch = [0, tool, tool];
    else patch = half === 2 ? [cut, one, tool] : [cut, tool, two];
    const middle = s.grid % 2 && at === (s.grid * s.grid - 1) / 2;
    const patches =
      all && !middle ? spread(s.patches, s.grid, at, patch) : s.patches.map((p, i) => (i === at ? patch : p));
    return { ...s, patches };
  }

  /** A new block that looks the same from all four sides and uses at least three fabrics. */
  function surprise(random) {
    const pick = (list) => list[Math.floor(random() * list.length)];
    for (let tries = 0; tries < 200; tries++) {
      const grid = pick([3, 4, 4]);
      const any = () => {
        const cut = pick([0, 1, 1, 2, 2]);
        const one = pick([0, 0, 1, 1, 2, 3]);
        return cut ? [cut, one, pick([0, 0, 1, 2, 3].filter((f) => f !== one))] : [0, one, one];
      };
      const places = grid === 3 ? [0, 1, 4] : [0, 1, 4, 5];
      const patches = build(grid, Object.fromEntries(places.map((at) => [at, any()])));
      if (grid === 3 && patches[4][0]) patches[4] = [0, patches[4][1], patches[4][1]];
      const used = new Set(patches.flatMap(([, one, two]) => [one, two]));
      if (used.size >= 3 && used.has(0) && patches.some(([cut]) => cut)) return { grid, patches };
    }
    return { grid: 4, patches: BLOCKS.dutchman.patches };
  }

  // ---- the quilt ----
  const SWAP = [1, 0, 2, 3];
  /** What sits at each place: 'block', 'swap' or 'plain'. */
  const kind = (s, row, col) => ((row + col) % 2 ? { swap: 'swap', plain: 'plain' }[s.layout] || 'block' : 'block');
  function size(s) {
    const block = s.grid * s.patch;
    const strip = s.layout === 'strips' ? STRIP : 0;
    const inner = [s.across, s.down].map((k) => k * block + (k - 1) * strip);
    return { block, strip, inner, w: inner[0] + s.border * 2, h: inner[1] + s.border * 2 };
  }

  // ---- the picture ----
  const n = (v) => String(Math.round(v * 100) / 100);
  const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const light = (hex) => (channel(hex, 0) * 0.3 + channel(hex, 1) * 0.59 + channel(hex, 2) * 0.11) / 255;
  const mix = (hex, to, much) =>
    '#' +
    [0, 1, 2]
      .map((i) =>
        Math.round(channel(hex, i) * (1 - much) + channel(to, i) * much)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  /** A quieter or brighter tone of the same fabric, for its print. */
  const tone = (hex) => (light(hex) > 0.62 ? mix(hex, '#5b3a1e', 0.2) : mix(hex, '#ffffff', 0.34));
  // Four small prints, drawn in inches: sprigs, dots, stripes and checks.
  const PRINTS = [
    (c) => `<path d="M.35 .5l.13 -.2l.13 .2l-.13 .2ZM1.1 1.25l.13 -.2l.13 .2l-.13 .2Z" fill="${c}"/>`,
    (c) => `<g fill="${c}"><circle cx=".37" cy=".37" r=".1"/><circle cx="1.12" cy="1.12" r=".1"/></g>`,
    (c) => `<path d="M.19 0v1.5M.94 0v1.5" stroke="${c}" stroke-width=".13"/>`,
    (c) => `<path d="M0 0h.75v.75h-.75ZM.75 .75h.75v.75h-.75Z" fill="${c}" opacity=".55"/>`,
  ];
  const fills = (s, id) => s.colors.map((color, i) => (s.prints ? `url(#${id}${LETTERS[i]})` : color));
  const defs = (s, id) =>
    s.prints
      ? s.colors
          .map(
            (color, i) =>
              `<pattern id="${id}${LETTERS[i]}" width="1.5" height="1.5" patternUnits="userSpaceOnUse">` +
              `<rect width="1.5" height="1.5" fill="${color}"/>` +
              PRINTS[i](tone(color)) +
              `</pattern>`,
          )
          .join('')
      : '';

  /** Every piece of the block as { at, half, fabric, points }, with patches one unit wide. */
  function pieces(s) {
    return s.patches.flatMap(([cut, one, two], at) => {
      const [x, y] = [at % s.grid, Math.floor(at / s.grid)];
      const [tl, tr, br, bl] = [
        [x, y],
        [x + 1, y],
        [x + 1, y + 1],
        [x, y + 1],
      ];
      if (!cut) return [{ at, half: 1, fabric: one, points: [tl, tr, br, bl] }];
      const [first, second] =
        cut === 1
          ? [
              [tl, tr, bl],
              [tr, br, bl],
            ]
          : [
              [tl, tr, br],
              [tl, br, bl],
            ];
      return [
        { at, half: 1, fabric: one, points: first },
        { at, half: 2, fabric: two, points: second },
      ];
    });
  }
  const outline = (points, k) => `M${points.map(([x, y]) => `${n(x * k)} ${n(y * k)}`).join('L')}Z`;
  const shapes = (s, fill, k, swap) => {
    const marks = ['', '', '', ''];
    for (const p of pieces(s)) marks[swap ? SWAP[p.fabric] : p.fabric] += outline(p.points, k);
    // the stroke closes hairline gaps between patches of one fabric
    return marks
      .map((d, i) => (d ? `<path d="${d}" fill="${fill[i]}" stroke="${fill[i]}" stroke-width=".03"/>` : ''))
      .join('');
  };
  const seams = (s, k) =>
    pieces(s)
      .map((p) => outline(p.points, k))
      .join('');

  /** The whole quilt, one unit to the inch. */
  function render(raw, id = 'q') {
    const s = clean(raw);
    const { block, strip, w, h } = size(s);
    const fill = fills(s, id);
    const step = block + strip;
    let top = '';
    let lines = '';
    for (let row = 0; row < s.down; row++) {
      for (let col = 0; col < s.across; col++) {
        const [x, y] = [s.border + col * step, s.border + row * step];
        const what = kind(s, row, col);
        if (what === 'plain') top += `<rect x="${x}" y="${y}" width="${block}" height="${block}" fill="${fill[0]}"/>`;
        else top += `<use href="#${id}-${what}" x="${x}" y="${y}"/>`;
        lines += what === 'plain' ? `M${x} ${y}h${block}v${block}h${-block}Z` : '';
        if (strip && row && col)
          top += `<rect x="${x - strip}" y="${y - strip}" width="${strip}" height="${strip}" fill="${fill[3]}"/>`;
      }
    }
    const ground = s.border
      ? `<rect width="${w}" height="${h}" fill="${fill[1]}"/>` +
        `<rect x="${s.border}" y="${s.border}" width="${w - s.border * 2}" height="${h - s.border * 2}" fill="${fill[0]}"/>`
      : `<rect width="${w}" height="${h}" fill="${fill[0]}"/>`;
    // hand stitches run corner to corner across the quilt
    let stitches = '';
    const gap = s.patch * 2;
    for (let at = gap; at < w + h; at += gap) {
      stitches += `M${n(Math.max(0, at - h))} ${n(Math.min(h, at))}L${n(Math.min(w, at))} ${n(Math.max(0, at - w))}`;
      stitches += `M${n(Math.max(0, at - h))} ${n(h - Math.min(h, at))}L${n(Math.min(w, at))} ${n(h - Math.max(0, at - w))}`;
    }
    const scale = 2400 / Math.max(w, h);
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${Math.round(w * scale)}" height="${Math.round(h * scale)}">` +
      `<defs>` +
      defs(s, id) +
      `<g id="${id}-block">` +
      shapes(s, fill, s.patch, false) +
      `<path d="${seams(s, s.patch)}" fill="none" stroke="#1d1f26" stroke-opacity=".2" stroke-width=".07"/></g>` +
      (s.layout === 'swap'
        ? `<g id="${id}-swap">` +
          shapes(s, fill, s.patch, true) +
          `<path d="${seams(s, s.patch)}" fill="none" stroke="#1d1f26" stroke-opacity=".2" stroke-width=".07"/></g>`
        : '') +
      `</defs>` +
      ground +
      top +
      `${lines ? `<path d="${lines}" fill="none" stroke="#1d1f26" stroke-opacity=".16" stroke-width=".07"/>` : ''}` +
      `<path d="${stitches}" fill="none" stroke="#1d1f26" stroke-opacity=".26" stroke-width=".07" stroke-dasharray=".42 .3"/>` +
      `<rect x=".25" y=".25" width="${w - 0.5}" height="${h - 0.5}" fill="none" stroke="${s.colors[3]}" stroke-width=".5"/></svg>`
    );
  }

  /** One block by itself, for buttons and pictures. */
  function renderBlock(raw, id = 'b') {
    const s = clean(raw);
    const side = s.grid * 3;
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}">` +
      `<defs>` +
      defs(s, id) +
      `</defs>` +
      shapes(s, fills(s, id), 3, false) +
      `</svg>`
    );
  }

  // ---- the cutting list ----
  const EIGHTHS = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'];
  /** 3.875 becomes 3⅞. */
  function inches(v) {
    const eighths = Math.round(v * 8);
    const [all, part] = [Math.floor(eighths / 8), eighths % 8];
    return `${all || !part ? all : ''}${EIGHTHS[part]}`;
  }
  const yards = (long) => Math.ceil((long * SPARE) / 9 - 1e-9) / 4; // sold by the quarter yard
  /** Inches of fabric used by count pieces cut from strips across the bolt. */
  const strips = (count, wide, long) => Math.ceil(count / Math.floor(WIDTH / long)) * wide;

  function plan(raw) {
    const s = clean(raw);
    const { block, strip, w, h } = size(s);
    const squares = [0, 0, 0, 0];
    const triangles = [0, 0, 0, 0];
    let plain = 0;
    let blocks = 0;
    for (let row = 0; row < s.down; row++) {
      for (let col = 0; col < s.across; col++) {
        const what = kind(s, row, col);
        if (what === 'plain') {
          plain += 1;
          continue;
        }
        blocks += 1;
        const as = (f) => (what === 'swap' ? SWAP[f] : f);
        for (const [cut, one, two] of s.patches) {
          if (cut) {
            triangles[as(one)] += 1;
            triangles[as(two)] += 1;
          } else squares[as(one)] += 1;
        }
      }
    }
    const around = (w + h) * 2;
    const fabrics = s.colors.map((color, i) => {
      const cuts = [];
      let long = 0;
      const add = (use, count, wide, tall, more) => {
        if (count) {
          cuts.push({ use, count, wide, tall, ...more });
          long += strips(count, Math.min(wide, tall), Math.max(wide, tall));
        }
      };
      const patch = s.patch + SEAM;
      const half = s.patch + TRIANGLE;
      add('Square patches', squares[i], patch, patch);
      add('Triangle patches', Math.ceil(triangles[i] / 2), half, half, { triangles: triangles[i] });
      if (i === 0) add('Plain squares between blocks', plain, block + SEAM, block + SEAM);
      if (i === 0 && strip)
        add('Strips between blocks', (s.across - 1) * s.down + s.across * (s.down - 1), strip + SEAM, block + SEAM);
      if (i === 3 && strip)
        add('Small squares where strips meet', (s.across - 1) * (s.down - 1), strip + SEAM, strip + SEAM);
      const run = (use, total, wide) => {
        const count = Math.ceil(total / WIDTH);
        cuts.push({ use, count, wide, tall: WIDTH, join: true });
        long += count * wide;
      };
      if (i === 1 && s.border) run('Border', around, s.border + SEAM);
      if (i === 3) run('Binding, for the edge', around + 10, BINDING);
      return { letter: LETTERS[i], color, cuts, yards: cuts.length ? yards(long) : 0 };
    });
    // the back: panels of full width fabric, four inches bigger on every side
    const [short, tall] = [Math.min(w, h) + 8, Math.max(w, h) + 8];
    const ways = [
      [short, tall],
      [tall, short],
    ].map(([across, along]) => Math.ceil(across / WIDTH) * along);
    const back = Math.ceil(Math.min(...ways) / 9) / 4;
    const side = Math.min(w, h);
    const covers =
      Math.max(w, h) > side * 1.6
        ? ''
        : side < 40
          ? 'a baby quilt'
          : side < 60
            ? 'a throw'
            : side < 82
              ? 'a twin bed'
              : 'a queen bed or larger';
    return { w, h, block, blocks, plain, fabrics, back, batting: [w + 8, h + 8], covers };
  }

  // ---- links ----
  const toHash = (raw) => {
    const s = clean(raw);
    return (
      '#' +
      [
        `block=${s.patches.map((p) => p.join('')).join('.')}`,
        `colors=${s.colors.map((c) => c.slice(1)).join('.')}`,
        `prints=${s.prints ? 'yes' : 'no'}`,
        ...['layout', 'across', 'down', 'patch', 'border'].map((k) => `${k}=${s[k]}`),
      ].join('&')
    );
  };
  const fromHash = (text) => {
    const q = Object.fromEntries(new URLSearchParams(String(text).replace(/^#/, '')));
    const patches = String(q.block || '')
      .split('.')
      .map((p) => [...p].map(Number))
      .filter((p) => p.length === 3);
    return clean({
      ...q,
      grid: Math.sqrt(patches.length),
      patches,
      colors: String(q.colors || '')
        .split('.')
        .map((c) => `#${c}`),
    });
  };

  const api = {
    PALETTES,
    LAYOUTS,
    PATCHES,
    BORDERS,
    LETTERS,
    BLOCKS,
    clean,
    tap,
    turn,
    surprise,
    size,
    pieces,
    render,
    renderBlock,
    defs,
    fills,
    plan,
    inches,
    toHash,
    fromHash,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.QuiltBlocks = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
