/* The picture: your score is the hill, and the judge's score is a kite on a string. 1200 by 800.
   The page draws it for any scores, and scripts/drawings/plays.mjs puts the same parts in the cover. */
(function (root) {
  'use strict';
  const W = 1200;
  const H = 800;
  const [LEFT, RIGHT, FLOOR, ROOF] = [120, 1110, 690, 130];
  const INK = '#10202e';
  const n = (v) => Math.round(v * 10) / 10;

  const sky =
    `<linearGradient id="pt-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ea"/><stop offset="1" stop-color="#fdf1cf"/></linearGradient>` +
    `<rect width="${W}" height="${H}" fill="url(#pt-sky)"/>` +
    `<circle cx="1050" cy="104" r="44" fill="#fff6cf"/>` +
    `<path d="M210 120c14 -30 58 -34 74 -8c26 -10 52 4 54 26h-150c-12 -4 -4 -18 22 -18Z" fill="#fff" opacity=".85"/>` +
    `<path d="M0 640Q160 560 330 632T720 610T1200 650V800H0Z" fill="#a8d5c2" opacity=".7"/>`;

  /**
   * Places for the points. Both scores are drawn as steps up from the average answer, against the best the pile holds,
   * so a kite at the top means the judge is as happy as it can be, and a hill at the top means you are.
   */
  function places(points, best) {
    const last = points.length - 1;
    const x = (k) => LEFT + ((RIGHT - LEFT) * k) / Math.max(1, last);
    const from = points[0];
    const room = (value, key) => (value - from[key]) / Math.max(1e-9, best[key] - from[key]);
    const y = (share) => FLOOR - 150 - share * (FLOOR - 150 - ROOF);
    const limit = (v) => Math.min(H - 60, Math.max(ROOF - 50, v));
    return points.map((p, k) => ({
      n: p.n,
      x: x(k),
      yours: limit(y(room(p.yours, 'yours'))),
      low: limit(y(room(p.low, 'yours'))),
      high: limit(y(room(p.high, 'yours'))),
      judge: limit(y(room(p.judge, 'judge'))),
    }));
  }
  /** A smooth line through points that never goes above or below them (monotone cubic). */
  function curve(xs, ys) {
    const slope = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
    const m = xs.map((_, i) => {
      if (i === 0 || i === xs.length - 1) return slope[Math.min(i, slope.length - 1)] || 0;
      return slope[i - 1] * slope[i] <= 0 ? 0 : (2 * slope[i - 1] * slope[i]) / (slope[i - 1] + slope[i]);
    });
    let d = `M${n(xs[0])} ${n(ys[0])}`;
    for (let i = 1; i < xs.length; i++) {
      const w = (xs[i] - xs[i - 1]) / 3;
      d += `C${n(xs[i - 1] + w)} ${n(ys[i - 1] + w * m[i - 1])} ${n(xs[i] - w)} ${n(ys[i] - w * m[i])} ${n(xs[i])} ${n(ys[i])}`;
    }
    return d;
  }
  const xs = (at) => at.map((p) => p.x);

  /** The hill: solid up to your score, with a pale band for where it could be. */
  function hill(at) {
    const line = curve(
      xs(at),
      at.map((p) => p.yours),
    );
    const top = curve(
      xs(at),
      at.map((p) => p.high),
    );
    const under = curve(
      [...xs(at)],
      at.map((p) => p.low),
    );
    const close = `L${W} ${n(at.at(-1).yours)}V${H}H0V${n(at[0].yours)}L`;
    return (
      `<path d="${line}${close}${n(at[0].x)} ${n(at[0].yours)}Z" fill="#3f9c78"/>` +
      `<path d="M0 800V730Q300 700 620 742T1200 724V800Z" fill="#2f7f61"/>` +
      `<path d="${top}L${n(at.at(-1).x)} ${n(at.at(-1).low)}${back(under)}Z" fill="#fff" opacity=".26"/>` +
      `<path d="${line}" fill="none" stroke="#fffdf6" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`
    );
  }
  /** The same line drawn from its end to its start. */
  function back(d) {
    const numbers = d.match(/-?\d+(\.\d+)?/g).map(Number);
    const points = [];
    for (let i = 0; i < numbers.length; i += 2) points.push(`${numbers[i]} ${numbers[i + 1]}`);
    points.reverse();
    let out = '';
    for (let i = 1; i < points.length; i += 3) out += `C${points[i]} ${points[i + 1]} ${points[i + 2]}`;
    return out;
  }

  /** The way the kite went, and the kite. */
  const trail = (at) =>
    `<path d="${curve(
      xs(at),
      at.map((p) => p.judge),
    )}" fill="none" stroke="#d9481a" stroke-width="7" stroke-dasharray="4 18" stroke-linecap="round"/>`;
  const kite =
    `<path d="M0 34Q26 70 4 104T14 168" fill="none" stroke="#d9481a" stroke-width="4"/>` +
    `<path d="M-8 74l20 8l-18 10ZM-4 122l22 4l-16 13Z" fill="#ffd23f"/>` +
    `<path d="M0 -58L42 -8L0 46L-42 -8Z" fill="#ff6b35"/><path d="M0 -58L42 -8H0Z" fill="#ffd23f"/><path d="M0 46L-42 -8H0Z" fill="#ff9468"/>` +
    `<path d="M0 -58V46M-42 -8H42" stroke="#7a2f14" stroke-width="4"/>`;

  /** A flag on the hill where your score is highest. */
  const flag = (x, y) =>
    `<g transform="translate(${n(x)} ${n(y)})"><path d="M0 0V-96" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M4 -94H74L56 -72L74 -50H4Z" fill="#ffd23f"/></g>`;

  const api = { W, H, LEFT, RIGHT, FLOOR, INK, sky, places, hill, trail, kite, flag };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PushScene = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
