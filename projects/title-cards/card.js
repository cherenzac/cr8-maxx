/* Title Cards engine. A headline beside or over a Night Press print. Same settings in, same SVG out.
   Letters are drawn as outlines, so the file looks the same wherever it is opened. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const press = node ? require('../night-press/press.js') : root.NightPress;
  const letters = node ? require('../sign-shop/letters.js') : root.SignLetters;

  const SIZES = {
    slide: { name: 'Slide or video', w: 1920, h: 1080 },
    square: { name: 'Square post', w: 1080, h: 1080 },
    tall: { name: 'Tall video', w: 1080, h: 1920 },
    preview: { name: 'Link picture', w: 1200, h: 630 },
  };
  const LAYOUTS = { band: { name: 'Band' }, side: { name: 'Side' }, label: { name: 'Label' } };
  const TONES = { light: { name: 'Paper' }, dark: { name: 'Ink' } };
  const LINE = 1.1; // line height, in letter sizes

  const n = (v) => String(Math.round(v * 10) / 10);
  const own = (table, key, fallback) => (Object.prototype.hasOwnProperty.call(table, key) ? key : fallback);
  const one = (text) =>
    String(text == null ? '' : text)
      .replace(/\s+/g, ' ')
      .replace(/—/g, '–');
  const drawable = (text) =>
    [...one(text)]
      .filter((ch) => letters[ch])
      .join('')
      .replace(/ +/g, ' ')
      .trim();
  /** The characters in a text that the font does not have, each once. */
  const missing = (text) => [...new Set([...one(text)].filter((ch) => !letters[ch]))];

  function clean(raw) {
    const s = raw || {};
    const print = press.clean({
      word: s.word == null ? 'low tide' : s.word,
      pattern: s.pattern,
      inks: s.inks,
      detail: s.detail,
      misprint: s.misprint == null ? 2 : s.misprint,
    });
    return {
      title: drawable(s.title).slice(0, 120).trim() || 'Your headline',
      small: drawable(s.small).slice(0, 60).trim(),
      size: own(SIZES, s.size, 'slide'),
      layout: own(LAYOUTS, s.layout, 'band'),
      tone: own(TONES, s.tone, 'light'),
      word: print.word,
      pattern: print.pattern,
      inks: print.inks,
      detail: print.detail,
      misprint: print.misprint,
    };
  }

  const measure = (text) => [...text].reduce((sum, ch) => sum + letters[ch][0], 0);
  /** Break words into lines no wider than a limit. */
  function wrap(words, limit) {
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next) > limit) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    return [...lines, line];
  }
  /** The largest letters that fit a box, with lines of about the same length. */
  function fit(text, w, h, most) {
    const words = text.split(' ');
    const longest = Math.max(...words.map(measure));
    let best = { size: 0, lines: [text] };
    for (let count = 1; count <= Math.min(7, words.length); count++) {
      let lo = longest;
      let hi = Math.max(longest, measure(text));
      while (hi - lo > 1) {
        // the narrowest width that still breaks into this many lines
        const middle = (lo + hi) / 2;
        if (wrap(words, middle).length <= count) hi = middle;
        else lo = middle;
      }
      const lines = wrap(words, hi);
      const size = Math.min(most, (w * 1000) / Math.max(...lines.map(measure)), h / ((lines.length - 1) * LINE + 0.95));
      if (size > best.size + 0.01) best = { size, lines };
    }
    return best;
  }

  function write(text, x, y, size) {
    let at = 0;
    let out = '';
    for (const ch of text) {
      if (letters[ch][1]) out += `<path transform="translate(${at})" d="${letters[ch][1]}"/>`;
      at += letters[ch][0];
    }
    return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(size * 10) / 10000})">${out}</g>`;
  }

  /** The print, without its paper margin, filling a box. */
  function picture(s, x, y, w, h) {
    const shape = w / h;
    const format = shape > 1.3 ? 'slide' : shape > 0.87 ? 'square' : shape > 0.6 ? 'poster' : 'phone';
    const size = press.FORMATS[format];
    const { detail = 4, misprint = 2 } = s;
    const margin = Math.round(Math.min(size.w, size.h) * 0.05) + misprint * 2 + 4; // past the slipped edge of the second ink
    const inside = press
      .render({ word: s.word, pattern: s.pattern, inks: s.inks, format, detail, misprint })
      .replace(/^<svg[^>]*>|<\/svg>$/g, '');
    return (
      `<svg x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" viewBox="${margin} ${margin} ${size.w - margin * 2} ${size.h - margin * 2}" preserveAspectRatio="xMidYMid slice">` +
      inside +
      `</svg>`
    );
  }

  /** Where the print and the panel go for each layout. */
  function places(layout, W, H) {
    if (layout === 'side') {
      const wide = W * (W > H * 1.2 ? 0.52 : 0.6);
      return { print: [wide, 0, W - wide, H], panel: [0, 0, wide, H], edge: 'right' };
    }
    if (layout === 'label') {
      const [w, h] = [W * (W > H * 1.2 ? 0.66 : 0.78), H * (H > W * 1.2 ? 0.42 : 0.56)];
      return { print: [0, 0, W, H], panel: [(W - w) / 2, (H - h) / 2, w, h], edge: 'all' };
    }
    const tall = H * 0.44;
    return { print: [0, 0, W, H - tall], panel: [0, H - tall, W, tall], edge: 'top' };
  }

  /** Settings in, SVG string out. */
  function render(raw) {
    const s = clean(raw);
    const { w: W, h: H } = SIZES[s.size];
    const ink = press.INKS[s.inks];
    const [back, front] = s.tone === 'dark' ? [ink.a, ink.paper] : [ink.paper, ink.a];
    const {
      print,
      panel: [x, y, w, h],
      edge,
    } = places(s.layout, W, H);
    const unit = Math.min(W, H);
    const pad = unit * 0.075;
    const strip = unit * 0.018;
    const small = s.small ? Math.min(unit * 0.05, ((w - pad * 2) * 1000) / measure(s.small)) : 0;
    const gap = small ? unit * 0.045 : 0;
    const room = h - pad * 2 - small - gap - (edge === 'top' ? strip : 0);
    const { size, lines } = fit(s.title, w - pad * 2 - (edge === 'right' ? strip : 0), room, unit * 0.2);

    const block = size * ((lines.length - 1) * LINE + 0.95) + gap + small;
    const middle = s.layout === 'label';
    let at = y + (h - block) / 2 + (edge === 'top' ? strip / 2 : 0);
    let words = '';
    lines.forEach((line, i) => {
      const wide = (measure(line) * size) / 1000;
      words += write(line, middle ? x + (w - wide) / 2 : x + pad, at + size * (0.73 + i * LINE), size);
    });
    if (small)
      words += write(
        s.small,
        middle ? x + (w - (measure(s.small) * small) / 1000) / 2 : x + pad,
        at + block - small * 0.2,
        small,
      );

    const rect = (rx, ry, rw, rh, fill) =>
      `<rect x="${n(rx)}" y="${n(ry)}" width="${n(rw)}" height="${n(rh)}" fill="${fill}"/>`;
    const border = {
      top: () => rect(x, y, w, strip, ink.b),
      right: () => rect(x + w - strip, y, strip, h, ink.b),
      all: () => '',
    }[edge]();
    const frame = edge === 'all' ? rect(x - strip, y - strip, w + strip * 2, h + strip * 2, ink.b) : '';
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` +
      rect(0, 0, W, H, ink.paper) +
      picture(s, ...print) +
      frame +
      rect(x, y, w, h, back) +
      border +
      `<g fill="${front}">` +
      words +
      `</g></svg>`
    );
  }

  const KEYS = ['title', 'small', 'size', 'layout', 'tone', 'word', 'pattern', 'inks', 'detail', 'misprint'];
  const toHash = (raw) => {
    const s = clean(raw);
    return '#' + KEYS.map((k) => `${k}=${encodeURIComponent(s[k])}`).join('&');
  };
  const fromHash = (text) => clean(Object.fromEntries(new URLSearchParams(String(text).replace(/^#/, ''))));

  /** A Night Press print, ready for its headline: the same picture, in the nearest size. */
  function fromPrint(raw) {
    const print = press.clean(raw);
    const title = drawable(print.word);
    return clean({
      ...print,
      title: title && title[0].toUpperCase() + title.slice(1),
      size: { phone: 'tall', square: 'square' }[print.format],
    });
  }

  const api = {
    SIZES,
    LAYOUTS,
    TONES,
    clean,
    missing,
    measure,
    fit,
    write,
    picture,
    render,
    fromPrint,
    toHash,
    fromHash,
  };
  if (node) module.exports = api;
  else root.TitleCards = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
