/* Sign Shop engine. No dependencies. Same settings in, same SVG out.
   Letters are drawn as outlines, so the file looks the same wherever it is opened. */
(function (root) {
  'use strict';
  const letters = typeof module !== 'undefined' && module.exports ? require('./letters.js') : root.SignLetters;

  const WOODS = {
    redwood: { name: 'Redwood', face: '#7a3f25', light: '#9a5634', dark: '#5c2c18', edge: '#c27d4f', post: '#5a3322' },
    pine: { name: 'Pine', face: '#c08a4e', light: '#d3a26a', dark: '#9c6a35', edge: '#ecc78f', post: '#7c5530' },
    driftwood: {
      name: 'Driftwood',
      face: '#7d807d',
      light: '#9a9d98',
      dark: '#5f6361',
      edge: '#c3c6c0',
      post: '#565a59',
    },
    green: {
      name: 'Painted green',
      face: '#1f5a3d',
      light: '#2c6f4e',
      dark: '#13402a',
      edge: '#5c9a78',
      post: '#5a3322',
    },
  };
  const PAINTS = {
    yellow: { name: 'Yellow', color: '#ffd23f' },
    cream: { name: 'Cream', color: '#fff4dc' },
    orange: { name: 'Orange', color: '#ff8a4c' },
    dark: { name: 'Burnt', color: '#22150f' },
  };
  const PLACES = {
    coast: { name: 'Coast' },
    desert: { name: 'Desert' },
    woods: { name: 'Woods' },
    none: { name: 'No background' },
  };
  const SHAPES = { board: { name: 'One board' }, planks: { name: 'Separate planks' } };
  const ARROWS = { none: 'No arrow', left: 'Left', right: 'Right' };
  const WIDTH = 1200;
  const MOST = 5;

  const n = (v) => String(Math.round(v * 10) / 10);
  const own = (table, key, fallback) => (Object.prototype.hasOwnProperty.call(table, key) ? key : fallback);
  function random(text) {
    let s = 2166136261;
    for (let i = 0; i < text.length; i++) s = Math.imul(s ^ text.charCodeAt(i), 16777619);
    const next = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.between = (lo, hi) => lo + next() * (hi - lo);
    return next;
  }

  /** Letters the font has. Others are left out rather than drawn as boxes. */
  const drawable = (text) => [...String(text == null ? '' : text)].filter((ch) => letters[ch]).join('');
  function clean(raw) {
    const s = raw || {};
    const lines = (Array.isArray(s.lines) ? s.lines : [])
      .map((line) => ({
        text: drawable(line && line.text)
          .trim()
          .slice(0, 32),
        far: drawable(line && line.far)
          .trim()
          .slice(0, 8),
        arrow: own(ARROWS, line && line.arrow, 'none'),
      }))
      .filter((line) => line.text || line.far)
      .slice(0, MOST);
    return {
      lines: lines.length ? lines : [{ text: 'Your sign', far: '', arrow: 'none' }],
      shape: own(SHAPES, s.shape, 'board'),
      wood: own(WOODS, s.wood, 'redwood'),
      paint: own(PAINTS, s.paint, 'yellow'),
      place: own(PLACES, s.place, 'coast'),
    };
  }

  const measure = (text) => [...text].reduce((sum, ch) => sum + letters[ch][0], 0);
  function write(text, x, y, size) {
    let at = 0;
    let out = '';
    for (const ch of text) {
      if (letters[ch][1]) out += `<path transform="translate(${at})" d="${letters[ch][1]}"/>`;
      at += letters[ch][0];
    }
    return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(size * 10) / 10000})">${out}</g>`;
  }
  const arrow = (x, y, size, way) => {
    const k = way === 'left' ? -1 : 1;
    return `<path d="M${n(x - k * size * 0.5)} ${n(y - size * 0.1)}H${n(x + k * size * 0.08)}V${n(y - size * 0.34)}L${n(x + k * size * 0.5)} ${n(y)}L${n(x + k * size * 0.08)} ${n(y + size * 0.34)}V${n(y + size * 0.1)}H${n(x - k * size * 0.5)}Z"/>`;
  };

  function grain(rng, x, y, w, h, wood, id) {
    let dark = '';
    let light = '';
    const rows = Math.max(4, Math.round(h / 17));
    for (let i = 0; i < rows; i++) {
      const at = y + ((i + rng.between(0.2, 0.8)) / rows) * h;
      const dip = rng.between(-9, 9);
      const thick = rng.between(1.5, 5);
      const from = x + rng.between(-40, w * 0.4);
      const to = from + rng.between(w * 0.35, w * 0.9);
      const mark = `M${n(from)} ${n(at)}C${n(from + (to - from) * 0.3)} ${n(at + dip)} ${n(from + (to - from) * 0.7)} ${n(at - dip)} ${n(to)} ${n(at)}C${n(from + (to - from) * 0.7)} ${n(at - dip + thick)} ${n(from + (to - from) * 0.3)} ${n(at + dip + thick)} ${n(from)} ${n(at)}Z`;
      if (i % 3 === 1) light += mark;
      else dark += mark;
    }
    const kx = x + w * rng.between(0.12, 0.88);
    const ky = y + h * rng.between(0.3, 0.7);
    return (
      `<g clip-path="url(#${id})">` +
      `<path fill="${wood.dark}" opacity=".5" d="${dark}"/>` +
      `<path fill="${wood.light}" opacity=".6" d="${light}"/>` +
      `<ellipse cx="${n(kx)}" cy="${n(ky)}" rx="17" ry="8" fill="${wood.dark}" opacity=".55"/>` +
      `<ellipse cx="${n(kx)}" cy="${n(ky)}" rx="9" ry="4" fill="${wood.light}" opacity=".7"/></g>`
    );
  }

  function backdrop(place, h, rng) {
    const ground = h - 96;
    const ridge = (base, rise, steps, seed) => {
      const pts = [];
      for (let i = 0; i <= steps; i++)
        pts.push(
          `${n((WIDTH * i) / steps)} ${n(base - rise * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + seed))) * rng.between(0.75, 1.1))}`,
        );
      return `M0 ${n(h)}L${pts.join('L')}L${WIDTH} ${n(h)}Z`;
    };
    const sky = (a, b) =>
      `<defs>` +
      `<linearGradient id="air-${place}" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="${a}"/>` +
      `<stop offset="1" stop-color="${b}"/></linearGradient></defs>` +
      `<rect width="${WIDTH}" height="${n(h)}" fill="url(#air-${place})"/>`;
    if (place === 'coast') {
      return (
        sky('#45a9dc', '#d9f2ec') +
        `<circle cx="980" cy="150" r="74" fill="#fffbe3"/>` +
        `<path d="${ridge(ground - 80, 210, 9, 0.4)}" fill="#7dbdb4"/>` +
        `<path d="M0 ${n(ground - 96)}C300 ${n(ground - 110)} 800 ${n(ground - 82)} ${WIDTH} ${n(ground - 98)}V${n(h)}H0Z" fill="#1591ba"/>` +
        `<path d="M0 ${n(ground - 42)}C360 ${n(ground - 62)} 760 ${n(ground - 26)} ${WIDTH} ${n(ground - 48)}V${n(h)}H0Z" fill="#0b6d9f"/>` +
        `<path d="M0 ${n(ground)}C380 ${n(ground - 34)} 800 ${n(ground + 20)} ${WIDTH} ${n(ground - 14)}V${n(h)}H0Z" fill="#2f8f55"/>`
      );
    }
    if (place === 'desert') {
      const y = ground;
      return (
        sky('#f08a5a', '#ffe0a3') +
        `<circle cx="230" cy="${n(ground - 250)}" r="82" fill="#fff3c4"/>` +
        `<path d="M0 ${n(y - 70)}V${n(y - 250)}L60 ${n(y - 258)}L96 ${n(y - 180)}L190 ${n(y - 130)}L330 ${n(y - 90)}H780L830 ${n(y - 170)}L862 ${n(y - 330)}L1010 ${n(y - 338)}L1040 ${n(y - 186)}L1110 ${n(y - 130)}L${WIDTH} ${n(y - 110)}V${n(h)}H0Z" fill="#b5523a"/>` +
        `<path d="M862 ${n(y - 330)}L900 ${n(y - 332)}L912 ${n(y - 178)}L880 ${n(y - 90)}H780L830 ${n(y - 170)}Z" fill="#d06a45"/>` +
        `<path d="M0 ${n(y - 74)}C340 ${n(y - 104)} 760 ${n(y - 52)} ${WIDTH} ${n(y - 86)}V${n(h)}H0Z" fill="#e39a5b"/>` +
        `<path d="M0 ${n(y)}C380 ${n(y - 32)} 800 ${n(y + 18)} ${WIDTH} ${n(y - 12)}V${n(h)}H0Z" fill="#c9774a"/>`
      );
    }
    if (place === 'woods') {
      const trees = (base, tall, fill, count) => {
        let d = '';
        for (let i = 0; i < count; i++) {
          const x = (WIDTH * (i + rng.between(0.15, 0.85))) / count;
          const t = tall * rng.between(0.7, 1.15);
          for (const [k, w] of [
            [1, 0.13],
            [0.74, 0.2],
            [0.46, 0.26],
          ])
            d += `M${n(x)} ${n(base - t * k)}L${n(x + t * w)} ${n(base - t * (k - 0.42))}H${n(x - t * w)}Z`;
        }
        return `<path d="${d}" fill="${fill}"/>`;
      };
      return (
        sky('#8fcbd6', '#f4efd4') +
        `<path d="${ridge(ground - 60, 260, 6, 1.1)}" fill="#8fb4b5"/>` +
        trees(ground - 20, 260, '#4f8f7a', 17) +
        trees(ground + 20, 330, '#246350', 11) +
        `<path d="M0 ${n(ground)}C380 ${n(ground - 32)} 800 ${n(ground + 18)} ${WIDTH} ${n(ground - 12)}V${n(h)}H0Z" fill="#174a3b"/>`
      );
    }
    return '';
  }

  /** Settings in, SVG string out. */
  function render(raw) {
    const s = clean(raw);
    const wood = WOODS[s.wood];
    const paint = PAINTS[s.paint].color;
    const planks = s.shape === 'planks';
    const rng = random(JSON.stringify([s.lines, s.shape]));
    const row = planks ? 168 : 138;
    const x = 100;
    const w = WIDTH - 200;
    const top = 120;
    const pad = planks ? 0 : 46;
    const boards = s.lines.length * row + pad * 2 - (planks ? 24 : 0);
    const h = top + boards + 250;
    const id = `s${Math.floor(rng() * 1e9).toString(36)}`;

    // one letter size for the whole sign, set by its longest line
    const room = (line) => w - (planks ? 170 : 140) - (line.arrow !== 'none' && !planks ? 120 : 0);
    let size = planks ? 104 : 112;
    for (const line of s.lines) {
      const gap = line.text && line.far ? 700 : 0;
      size = Math.min(size, (room(line) * 1000) / Math.max(1, measure(line.text) + measure(line.far) + gap));
    }

    let defs = '';
    let wooden = '';
    let marks = '';
    const posts = planks ? [WIDTH / 2 - 34] : [x + 130, x + w - 198];
    const post = posts
      .map(
        (px) =>
          `<path d="M${n(px)} ${top - 62}l34 -16l34 16V${n(h - 78)}H${n(px)}Z" fill="${wood.post}"/>` +
          `<path d="M${n(px)} ${top - 62}l34 -16V${n(h - 78)}H${n(px)}Z" fill="#fff" opacity=".1"/>`,
      )
      .join('');
    const board = (d, bx, by, bw, bh, key) => {
      defs += `<clipPath id="${id}${key}"><path d="${d}"/></clipPath>`;
      wooden +=
        `<path d="${d}" transform="translate(9 13)" fill="#0c0f16" opacity=".32"/>` +
        `<path d="${d}" fill="${wood.dark}" transform="translate(0 7)"/>` +
        `<path d="${d}" fill="${wood.face}"/>` +
        grain(rng, bx, by, bw, bh, wood, `${id}${key}`) +
        `<path d="${d}" fill="none" stroke="${wood.edge}" stroke-width="4" opacity=".75"/>`;
    };
    if (!planks) {
      const r = 30;
      board(
        `M${x + r} ${top}H${x + w - r}Q${x + w} ${top} ${x + w} ${top + r}V${n(top + boards - r)}Q${x + w} ${n(top + boards)} ${x + w - r} ${n(top + boards)}H${x + r}Q${x} ${n(top + boards)} ${x} ${n(top + boards - r)}V${top + r}Q${x} ${top} ${x + r} ${top}Z`,
        x,
        top,
        w,
        boards,
        'b',
      );
      wooden += `<rect x="${x + 20}" y="${top + 20}" width="${w - 40}" height="${n(boards - 40)}" rx="16" fill="none" stroke="${paint}" stroke-width="5"/>`;
    }
    s.lines.forEach((line, i) => {
      const y = top + pad + row * i;
      const tall = planks ? row - 24 : row;
      const middle = y + tall / 2;
      let left = x + (planks ? 60 : 70);
      let right = x + w - (planks ? 60 : 70);
      if (planks) {
        const cut = 62;
        const l = line.arrow === 'left';
        const r = line.arrow === 'right';
        const shift = r ? 18 : l ? -18 : 0;
        const [a, b] = [x + shift, x + w + shift];
        board(
          `M${l ? a + cut : a} ${n(y)}H${r ? b - cut : b}${r ? `L${b} ${n(middle)}L${b - cut} ${n(y + tall)}` : `V${n(y + tall)}`}H${l ? a + cut : a}${l ? `L${a} ${n(middle)}` : ''}Z`,
          a,
          y,
          b - a,
          tall,
          `p${i}`,
        );
        left += shift + (l ? 40 : 0);
        right += shift - (r ? 40 : 0);
        for (const by of [y + 24, y + tall - 24])
          wooden +=
            `<circle cx="${WIDTH / 2}" cy="${n(by)}" r="7" fill="#2a2d33"/>` +
            `<circle cx="${WIDTH / 2 - 2}" cy="${n(by - 2)}" r="2.5" fill="#fff" opacity=".6"/>`;
      } else if (line.arrow === 'left') {
        marks += arrow(left + 36, middle, 84, 'left');
        left += 112;
      } else if (line.arrow === 'right') {
        marks += arrow(right - 36, middle, 84, 'right');
        right -= 112;
      }
      const base = middle + size * 0.35;
      const wide = (measure(line.text) * size) / 1000;
      const alone = line.arrow === 'none' && !line.far;
      if (line.text) marks += write(line.text, alone ? (left + right - wide) / 2 : left, base, size);
      if (line.far) marks += write(line.far, right - (measure(line.far) * size) / 1000, base, size);
    });
    const cutEdge =
      s.paint === 'dark'
        ? 'fill="#fff" opacity=".3" transform="translate(1.5 3)"'
        : 'fill="#0d0a08" opacity=".55" transform="translate(-2.5 -4.5)"';
    const carved = `<g ${cutEdge}>${marks}</g><g fill="${paint}">${marks}</g>`;
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${n(h)}" width="${WIDTH}" height="${n(h)}">` +
      `<defs>` +
      defs +
      `</defs>` +
      backdrop(s.place, h, random(s.place)) +
      post +
      wooden +
      carved +
      `</svg>`
    );
  }

  // Each line travels as text|distance|arrow, so a link holds the whole sign.
  const pack = (value) => value.replace(/[\\|]/g, (ch) => (ch === '|' ? '\\p' : '\\b'));
  const unpack = (value) =>
    String(value == null ? '' : value).replace(/\\([pb])/g, (_, ch) => (ch === 'p' ? '|' : '\\'));
  const toHash = (raw) => {
    const s = clean(raw);
    return (
      '#' +
      [
        ...s.lines.map((l) => `line=${encodeURIComponent([pack(l.text), pack(l.far), l.arrow].join('|'))}`),
        ...['shape', 'wood', 'paint', 'place'].map((k) => `${k}=${s[k]}`),
      ].join('&')
    );
  };
  const fromHash = (text) => {
    const q = new URLSearchParams(String(text).replace(/^#/, ''));
    return clean({
      ...Object.fromEntries(q),
      lines: q.getAll('line').map((line) => {
        const [t, f, a] = line.split('|');
        return { text: unpack(t), far: unpack(f), arrow: a };
      }),
    });
  };

  const api = { WOODS, PAINTS, PLACES, SHAPES, ARROWS, WIDTH, MOST, clean, render, toHash, fromHash };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SignShop = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
