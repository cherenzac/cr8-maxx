/* Pocket Zine engine. Eight short notes go in. One sheet that folds into an eight-page booklet comes out.
   It draws with the prints from Night Press and the letters from Title Cards. Runs in the browser and in Node.

   Where the pages go on the sheet, seen from the front:
     7 6 5 4   upside down
     8 1 2 3
   The cut runs along the middle of the sheet, between the two rows, across the two center columns.
   Lengths are in hundredths of an inch. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const press = node ? require('../night-press/press.js') : root.NightPress;
  const cards = node ? require('../title-cards/card.js') : root.TitleCards;

  const PAPERS = { letter: { name: 'US Letter', w: 1100, h: 850 }, a4: { name: 'A4', w: 1169, h: 827 } };
  const LOOKS = { color: { name: 'Full color' }, light: { name: 'Less ink' } };
  const NAMES = ['Front cover', 'Page 2', 'Page 3', 'Page 4', 'Page 5', 'Page 6', 'Page 7', 'Back cover'];
  const ORDER = { top: [7, 6, 5, 4], bottom: [8, 1, 2, 3] };
  const SPREADS = [[1], [2, 3], [4, 5], [6, 7], [8]];
  const MOST = 200; // letters on a page
  const DARK = '#1d1f26';
  const START = [
    'How to watch a sunset',
    'Check what time it starts. Get there twenty minutes early.',
    'Bring a warm layer. It cools down fast once the sun is gone.',
    'Watch the clouds, not the sun. They change every minute.',
    'Take one picture. Then put the phone away.',
    'Turn around. The sky behind you goes pink and blue too.',
    'Stay ten minutes after it sets. The best color can come late.',
    'Made from one sheet of paper. Read it, then pass it on.',
  ];

  const n = (v) => String(Math.round(v * 10) / 10);
  const own = (table, key, fallback) => (Object.prototype.hasOwnProperty.call(table, key) ? key : fallback);
  const known = (ch) => ch === '\n' || !cards.missing(ch).length;
  /** Text the lettering can draw. Line breaks stay. */
  const drawable = (text) =>
    [
      ...String(text == null ? '' : text)
        .replace(/\r\n?/g, '\n')
        .replace(/[^\S\n]+/g, ' ')
        .replace(/—/g, '–'),
    ]
      .filter(known)
      .join('')
      .replace(/ *\n */g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .slice(0, MOST)
      .trim();
  const missing = (text) => cards.missing(String(text).replace(/\s+/g, ' '));

  function clean(raw) {
    const s = raw || {};
    const pages = Array.isArray(s.pages) ? s.pages : [];
    return {
      pages: NAMES.map((_, i) => drawable(pages[i])),
      paper: own(PAPERS, s.paper, 'letter'),
      look: own(LOOKS, s.look, 'color'),
      pattern: own(press.PATTERNS, s.pattern, 'tides'),
      inks: own(press.INKS, s.inks, 'coral'),
    };
  }

  // ---- words ----
  const LEAD = 1.24;
  function wrap(text, limit) {
    const lines = [];
    for (const part of text.split('\n')) {
      let line = '';
      for (const word of part.split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (line && cards.measure(next) > limit) {
          lines.push(line);
          line = word;
        } else line = next;
      }
      lines.push(line);
    }
    return lines;
  }
  /** The largest letters, up to a limit, that hold the text inside a box. */
  function fit(text, w, h, most) {
    let [lo, hi] = [1, most];
    const longest = Math.max(1, ...text.split(/\s/).map((word) => cards.measure(word)));
    hi = Math.min(hi, (w * 1000) / longest);
    const holds = (size) => {
      const lines = wrap(text, (w * 1000) / size);
      return ((lines.length - 1) * LEAD + 0.95) * size <= h;
    };
    if (!holds(hi)) {
      while (hi - lo > 0.1) {
        const middle = (lo + hi) / 2;
        if (holds(middle)) lo = middle;
        else hi = middle;
      }
      hi = lo;
    }
    return { size: hi, lines: wrap(text, (w * 1000) / hi + 0.01) };
  }
  function words(text, [x, y, w, h], most, fill, low) {
    if (!text) return '';
    const { size, lines } = fit(text, w, h, most);
    const tall = ((lines.length - 1) * LEAD + 0.95) * size;
    const top = low ? y + h - tall : y;
    return (
      `<g fill="${fill}">` +
      lines.map((line, i) => (line ? cards.write(line, x, top + size * (0.73 + i * LEAD), size) : '')).join('') +
      `</g>`
    );
  }

  // ---- pages ----
  const rect = (x, y, w, h, fill, more = '') =>
    `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${more}/>`;
  // How each page is laid out in full color: a print, or a field of one ink.
  const PLANS = ['cover', 'print', 'first', 'second', 'print', 'first', 'print', 'second'];
  const PAD = 27;
  function page(s, number, w, h) {
    const ink = press.INKS[s.inks];
    const text = s.pages[number - 1];
    const plan = PLANS[number - 1];
    const light = s.look === 'light';
    const print = (y, tall) =>
      cards.picture({ word: `${s.pages[0]} ${number}`, pattern: s.pattern, inks: s.inks }, 0, y, w, tall);
    const inside = w - PAD * 2;
    let out = rect(0, 0, w, h, '#ffffff');
    const mark = (fill) =>
      `<g fill="${fill}">` +
      cards.write(String(number), w - PAD - (cards.measure(String(number)) * 13) / 1000, h - 20, 13) +
      `</g>`;
    if (plan === 'cover') {
      const tall = h * 0.54;
      if (light)
        return (
          out +
          print(0, h * 0.34) +
          rect(0, h * 0.34, w, 5, ink.a) +
          words(text, [PAD, h * 0.34 + 30, inside, h * 0.66 - 60], 46, ink.a)
        );
      return (
        out +
        print(0, h - tall) +
        rect(0, h - tall, w, tall, ink.a) +
        rect(0, h - tall, w, 7, ink.b) +
        words(text, [PAD, h - tall + 32, inside, tall - 60], 46, '#ffffff')
      );
    }
    if (light) {
      const back = number === 8;
      return (
        out +
        rect(PAD, 30, inside, 5, number % 2 ? ink.b : ink.a) +
        words(text, [PAD, 56, inside, h - 106], back ? 19 : 27, back ? DARK : ink.a, back) +
        (back ? '' : mark(DARK))
      );
    }
    if (plan === 'print') {
      const tall = h * 0.4;
      const top = number % 2 === 0;
      return (
        out +
        print(top ? 0 : h - tall, tall) +
        words(text, [PAD, top ? tall + 28 : 32, inside, h - tall - (top ? 72 : 60)], 27, DARK) +
        (top ? mark(ink.a) : '')
      );
    }
    const [field, front] = plan === 'first' ? [ink.a, '#ffffff'] : [ink.b, DARK];
    return (
      rect(0, 0, w, h, field) +
      words(text, [PAD, 34, inside, h - 90], number === 8 ? 19 : 30, front, number === 8) +
      (number === 8 ? '' : mark(front))
    );
  }

  /** The sheet to print, with small marks where it folds and a dashed line where it is cut. */
  function sheet(raw) {
    const s = clean(raw);
    const { w: W, h: H } = PAPERS[s.paper];
    const [w, h] = [W / 4, H / 2];
    const put = (number, x, y, flip) =>
      `<svg x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" viewBox="0 0 ${n(w)} ${n(h)}">` +
      `<g${flip ? ` transform="rotate(180 ${n(w / 2)} ${n(h / 2)})"` : ''}>` +
      page(s, number, w, h) +
      `</g></svg>`;
    let out = '';
    ORDER.top.forEach((number, i) => {
      out += put(number, i * w, 0, true);
    });
    ORDER.bottom.forEach((number, i) => {
      out += put(number, i * w, h, false);
    });
    let ticks = '';
    for (const x of [w, w * 2, w * 3]) ticks += `M${n(x)} 0v14M${n(x)} ${H}v-14`;
    ticks += `M0 ${h}h14M${W} ${h}h-14`;
    const cut = `M${n(w)} ${h}H${n(w * 3)}`;
    out +=
      `<path d="${ticks}" stroke="#fff" stroke-width="3"/>` +
      `<path d="${ticks}" stroke="${DARK}" stroke-width="1"/>` +
      `<path d="${cut}" stroke="#fff" stroke-width="3"/>` +
      `<path d="${cut}" stroke="${DARK}" stroke-width="1.4" stroke-dasharray="7 5"/>`;
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 3}" height="${H * 3}">` +
      out +
      `</svg>`
    );
  }

  /** The booklet as it opens: the cover, three pairs and the back. */
  function spreads(raw) {
    const s = clean(raw);
    const [w, h] = [PAPERS[s.paper].w / 4, PAPERS[s.paper].h / 2];
    return SPREADS.map((pages) => {
      const wide = w * pages.length;
      const fold =
        pages.length === 2
          ? `<path d="M${n(w)} 0V${n(h)}" stroke="${DARK}" stroke-opacity=".35" stroke-width="1.5"/>` +
            rect(w, 0, 12, h, DARK, ' opacity=".08"')
          : '';
      return {
        pages,
        svg:
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(wide)} ${n(h)}">` +
          pages
            .map(
              (number, i) =>
                `<svg x="${n(i * w)}" width="${n(w)}" height="${n(h)}" viewBox="0 0 ${n(w)} ${n(h)}">` +
                page(s, number, w, h) +
                `</svg>`,
            )
            .join('') +
          fold +
          `</svg>`,
      };
    });
  }

  const toHash = (raw) => {
    const s = clean(raw);
    return (
      '#' +
      [
        ...s.pages.map((text, i) => `p${i + 1}=${encodeURIComponent(text)}`),
        ...['paper', 'look', 'pattern', 'inks'].map((k) => `${k}=${s[k]}`),
      ].join('&')
    );
  };
  const fromHash = (text) => {
    const q = Object.fromEntries(new URLSearchParams(String(text).replace(/^#/, '')));
    return clean({ ...q, pages: NAMES.map((_, i) => q[`p${i + 1}`]) });
  };

  const api = {
    PAPERS,
    LOOKS,
    NAMES,
    ORDER,
    SPREADS,
    MOST,
    START,
    clean,
    missing,
    fit,
    sheet,
    spreads,
    toHash,
    fromHash,
  };
  if (node) module.exports = api;
  else root.PocketZine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
