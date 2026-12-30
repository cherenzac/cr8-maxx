/* Night Press engine. No dependencies. Same settings in, same SVG out.
   Runs in the browser (globalThis.NightPress) and in Node (require). */
(function (root) {
  'use strict';

  const FORMATS = {
    poster: { name: 'Poster', w: 900, h: 1200 },
    phone: { name: 'Phone wallpaper', w: 900, h: 1950 },
    slide: { name: 'Slide', w: 1600, h: 900 },
    square: { name: 'Square', w: 1200, h: 1200 },
  };

  // Two inks each. Where they overlap, the colours multiply into a third.
  const INKS = {
    coral: { name: 'Blue and coral', paper: '#f2f3ef', a: '#2a44b8', b: '#ff5f4a', since: '2026-12-26' },
    market: { name: 'Green and yellow', paper: '#f4f4ec', a: '#00795c', b: '#ffb91e', since: '2026-12-26' },
    swim: { name: 'Pool and pink', paper: '#f1f4f5', a: '#0a7fc0', b: '#ff74a6', since: '2026-12-26' },
    brick: { name: 'Teal and orange', paper: '#f3f2ee', a: '#17566b', b: '#f4662b', since: '2026-12-26' },
    plum: { name: 'Violet and mint', paper: '#f3f2f5', a: '#63309a', b: '#45cdb2', since: '2026-12-26' },
    soot: { name: 'Black and yellow', paper: '#f3f3f0', a: '#2b2c31', b: '#ffd21a', since: '2026-12-26' },
  };

  // ---- seeded randomness ----
  function hash(text) {
    let h = 1779033703 ^ text.length;
    for (let i = 0; i < text.length; i++) {
      h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function random(text) {
    let s = hash(text);
    const next = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.between = (lo, hi) => lo + next() * (hi - lo);
    next.pick = (list) => list[Math.floor(next() * list.length)];
    return next;
  }

  const n = (v) => String(Math.round(v * 10) / 10);
  const circle = (x, y, r) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/>`;
  const rect = (x, y, w, h) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"/>`;

  // ---- patterns ----
  // Each returns the marks for the two plates. detail runs from 1 to 9.
  const PATTERNS = {
    tides: {
      name: 'Tides',
      since: '2026-12-26',
      draw(rng, w, h, detail) {
        const rows = 5 + detail * 2;
        const horizon = h * rng.between(0.3, 0.45);
        const sun = Math.min(w, h) * rng.between(0.2, 0.3);
        const plates = { a: '', b: circle(w * rng.between(0.3, 0.7), horizon - sun * rng.between(0.1, 0.5), sun) };
        const gap = (h - horizon) / rows;
        const phase = rng.between(0, 6.28);
        const drift = rng.between(0.35, 0.9);
        const waves = rng.between(1.2, 2.6);
        for (let i = 0; i <= rows; i++) {
          const t = i / rows;
          const y = horizon + gap * i;
          const swell = gap * (0.25 + t * 0.9);
          const thick = gap * (0.3 + t * 0.35);
          const top = [];
          const bottom = [];
          for (let k = 0; k <= 60; k++) {
            const x = -20 + ((w + 40) * k) / 60;
            const wave = Math.sin((x / w) * Math.PI * 2 * waves + phase + i * drift);
            const pinch = 0.55 + 0.45 * Math.sin((x / w) * Math.PI * 2 * waves * 0.5 + i * 1.3);
            top.push(`${n(x)} ${n(y + wave * swell - thick * pinch)}`);
            bottom.unshift(`${n(x)} ${n(y + wave * swell + thick * pinch)}`);
          }
          plates[i % 3 === 2 ? 'b' : 'a'] += `<path d="M${top.join('L')}L${bottom.join('L')}Z"/>`;
        }
        return plates;
      },
    },
    orbits: {
      name: 'Orbits',
      since: '2026-12-26',
      draw(rng, w, h, detail) {
        const cx = w * rng.between(0.3, 0.7);
        const cy = h * rng.between(0.3, 0.7);
        const reach = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
        const rings = 4 + detail * 2;
        const step = reach / rings;
        const plates = { a: '', b: circle(cx, cy, step * rng.between(1.6, 2.8)) };
        for (let i = 1; i <= rings; i++) {
          const r = step * i;
          plates.a += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="currentColor" stroke-width="${n(step * rng.between(0.06, 0.42))}"/>`;
          const moons = 1 + Math.floor(rng() * 3);
          for (let m = 0; m < moons; m++) {
            const angle = rng.between(0, Math.PI * 2);
            plates[rng() < 0.75 ? 'b' : 'a'] += circle(
              cx + Math.cos(angle) * r,
              cy + Math.sin(angle) * r,
              step * rng.between(0.22, 0.75),
            );
          }
        }
        return plates;
      },
    },
    turns: {
      name: 'Quarter turns',
      since: '2026-12-26',
      draw(rng, w, h, detail) {
        const size = Math.min(w, h) / (2 + detail);
        const cols = Math.ceil(w / size);
        const rows = Math.ceil(h / size);
        const x0 = (w - cols * size) / 2;
        const y0 = (h - rows * size) / 2;
        const plates = { a: '', b: '' };
        const quarter = (x, y, r, corner) => {
          const [cx, cy, dx, dy, sweep] = [
            [x, y, 1, 1, 1],
            [x + size, y, -1, 1, 0],
            [x + size, y + size, -1, -1, 1],
            [x, y + size, 1, -1, 0],
          ][corner];
          return `<path d="M${n(cx)} ${n(cy)}L${n(cx + dx * r)} ${n(cy)}A${n(r)} ${n(r)} 0 0 ${sweep} ${n(cx)} ${n(cy + dy * r)}Z" stroke="currentColor" stroke-width="1"/>`; // the stroke closes hairline gaps between tiles
        };
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const x = x0 + col * size;
            const y = y0 + row * size;
            const corner = Math.floor(rng() * 4);
            const roll = rng();
            const main = roll < 0.55 ? 'a' : 'b';
            plates[main] += quarter(x, y, size, corner);
            if (rng() < 0.6) plates[main === 'a' ? 'b' : 'a'] += quarter(x, y, size, (corner + 2) % 4);
            else if (rng() < 0.4) plates[main === 'a' ? 'b' : 'a'] += quarter(x, y, size * 0.5, corner);
          }
        }
        return plates;
      },
    },
    hills: {
      name: 'Hills',
      since: '2026-12-26',
      draw(rng, w, h, detail) {
        const layers = 3 + detail;
        const top = h * rng.between(0.28, 0.42);
        const moon = Math.min(w, h) * rng.between(0.1, 0.18);
        const plates = { a: '', b: circle(w * rng.between(0.2, 0.8), top * rng.between(0.45, 0.7), moon) };
        for (let i = 0; i < layers; i++) {
          const t = i / (layers - 1);
          const base = top + (h - top) * t * 0.92;
          const rise = h * (0.05 + 0.05 * (1 - t));
          const p = [rng.between(0, 6.28), rng.between(0, 6.28), rng.between(0, 6.28)];
          const f = [rng.between(0.6, 1.3), rng.between(1.6, 2.8), rng.between(4, 7)];
          const points = [];
          for (let k = 0; k <= 80; k++) {
            const u = k / 80;
            const lift =
              Math.sin(u * 6.28 * f[0] + p[0]) * 0.6 +
              Math.sin(u * 6.28 * f[1] + p[1]) * 0.3 +
              Math.sin(u * 6.28 * f[2] + p[2]) * 0.06;
            points.push(`${n(-20 + (w + 40) * u)} ${n(base - lift * rise)}`);
          }
          const tint = n(0.25 + 0.6 * t);
          plates[i % 2 ? 'b' : 'a'] +=
            `<path fill-opacity="${tint}" d="M${points.join('L')}L${n(w + 20)} ${n(h + 40)}L-20 ${n(h + 40)}Z"/>`;
        }
        return plates;
      },
    },
    plaid: {
      name: 'Plaid',
      since: '2026-12-26',
      draw(rng, w, h, detail) {
        const plates = { a: '', b: '' };
        const unit = Math.min(w, h) / (3 + detail * 1.6);
        const sett = () =>
          Array.from({ length: 4 }, () => [
            rng.between(0.12, 0.95) * unit,
            rng.between(0.12, 0.7) * unit,
            rng() < 0.5 ? 'a' : 'b',
          ]);
        const lay = (bands, length, make) => {
          let at = -rng.between(0, unit);
          for (let i = 0; at < length; i++) {
            const [band, gap, plate] = bands[i % bands.length];
            plates[plate] += make(at, band);
            at += band + gap;
          }
        };
        lay(sett(), w, (at, band) => rect(at, -20, band, h + 40).replace('/>', ' fill-opacity="0.8"/>'));
        lay(sett(), h, (at, band) => rect(-20, at, w + 40, band).replace('/>', ' fill-opacity="0.8"/>'));
        return plates;
      },
    },
    dots: {
      name: 'Halftone',
      since: '2026-12-26',
      draw(rng, w, h, detail) {
        const plates = { a: '', b: '' };
        const pitch = Math.min(w, h) / (9 + detail * 3);
        const reach = Math.hypot(w, h);
        const plate = (key, angle, fx, fy, spread, invert) => {
          const c = Math.cos(angle);
          const s = Math.sin(angle);
          const half = Math.ceil(reach / 2 / pitch) + 1;
          for (let i = -half; i <= half; i++) {
            for (let j = -half; j <= half; j++) {
              const x = w / 2 + (i * c - j * s) * pitch;
              const y = h / 2 + (i * s + j * c) * pitch;
              if (x < -pitch || y < -pitch || x > w + pitch || y > h + pitch) continue;
              let t = Math.max(0, 1 - Math.hypot(x - fx, y - fy) / spread);
              if (invert) t = 1 - t;
              const r = pitch * 0.68 * Math.sqrt(t);
              if (r > pitch * 0.07) plates[key] += circle(x, y, r);
            }
          }
        };
        const spread = Math.min(w, h) * rng.between(0.62, 0.85);
        plate('b', rng.between(0.1, 0.4), w * rng.between(0.25, 0.75), h * rng.between(0.25, 0.6), spread, false);
        plate(
          'a',
          rng.between(0.7, 1.1),
          w * rng.between(0.25, 0.75),
          h * rng.between(0.35, 0.75),
          reach * rng.between(0.5, 0.65),
          rng() < 0.5,
        );
        return plates;
      },
    },
  };

  const own = (table, key, fallback) => (Object.prototype.hasOwnProperty.call(table, key) ? key : fallback);
  const whole = (value, lo, hi, fallback) => {
    const v = Math.round(Number(value));
    return value === '' || value == null || !Number.isFinite(v) ? fallback : Math.min(hi, Math.max(lo, v));
  };

  /** Turn any input into settings the press can print. */
  function clean(raw) {
    const s = raw || {};
    return {
      word:
        String(s.word == null ? '' : s.word)
          .trim()
          .slice(0, 60) || 'hello',
      pattern: own(PATTERNS, s.pattern, 'tides'),
      inks: own(INKS, s.inks, 'coral'),
      format: own(FORMATS, s.format, 'poster'),
      detail: whole(s.detail, 1, 9, 4),
      misprint: whole(s.misprint, 0, 9, 3),
    };
  }

  /** Settings in, SVG string out. The word never appears in the output. */
  function render(raw) {
    const s = clean(raw);
    const { w, h } = FORMATS[s.format];
    const inks = INKS[s.inks];
    const m = Math.round(Math.min(w, h) * 0.05);
    const iw = w - m * 2;
    const ih = h - m * 2;
    const rng = random(`${s.word}|${s.pattern}`);
    const plates = PATTERNS[s.pattern].draw(rng, iw, ih, s.detail);
    const slip = random(`${s.word}|slip`).between(0, Math.PI * 2);
    const dx = Math.cos(slip) * s.misprint * 2;
    const dy = Math.sin(slip) * s.misprint * 2;
    const id = `p${hash(JSON.stringify(s)).toString(36)}`;
    const plate = (ink, marks, x, y) =>
      `<g transform="translate(${n(x)} ${n(y)})" style="mix-blend-mode:multiply" fill="${ink}" color="${ink}">` +
      `<g clip-path="url(#${id})">` +
      marks +
      `</g></g>`;
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">` +
      `<defs><clipPath id="${id}"><rect width="${iw}" height="${ih}"/></clipPath></defs>` +
      `<g style="isolation:isolate"><rect width="${w}" height="${h}" fill="${inks.paper}"/>` +
      plate(inks.a, plates.a, m, m) +
      plate(inks.b, plates.b, m + dx, m + dy) +
      '</g></svg>'
    );
  }

  /** The print for a date (YYYY-MM-DD). Patterns and inks added later never change an earlier date. */
  function forDate(iso) {
    const rng = random(`daily ${iso}`);
    const ready = (table) => Object.keys(table).filter((key) => table[key].since <= iso);
    const patterns = ready(PATTERNS);
    const inks = ready(INKS);
    return clean({
      word: iso,
      pattern: rng.pick(patterns.length ? patterns : ['tides']),
      inks: rng.pick(inks.length ? inks : ['coral']),
      detail: Math.round(rng.between(2, 6)),
      misprint: Math.round(rng.between(1, 5)),
      format: 'poster',
    });
  }

  const KEYS = ['word', 'pattern', 'inks', 'format', 'detail', 'misprint'];
  const toHash = (raw) => {
    const s = clean(raw);
    return '#' + KEYS.map((k) => `${k}=${encodeURIComponent(s[k])}`).join('&');
  };
  const fromHash = (text) => clean(Object.fromEntries(new URLSearchParams(String(text).replace(/^#/, ''))));

  const api = { FORMATS, INKS, PATTERNS, clean, render, forDate, toHash, fromHash };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NightPress = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
