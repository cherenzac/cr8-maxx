/* The picture: the sea over the hours after something breaks. It is night until a person spots a bad one, and day when it has
   stopped. Each bottle is a bad one that got out. 1200 by 800.
   The page draws it for any settings, and scripts/drawings/plays.mjs puts the same parts in the cover. */
(function (root) {
  'use strict';
  const W = 1200;
  const H = 800;
  const SEA = 330;
  const INK = '#10202e';
  const n = (v) => Math.round(v * 10) / 10;
  const r = (x, y, w, h, f, more = '') =>
    `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" ${more}/>`;
  const p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;

  /** at and end are places from 0 to W: where the first one is spotted, and where the AI is stopped. */
  function sky(at, end) {
    const stars = [
      [60, 60],
      [150, 130],
      [240, 50],
      [330, 150],
      [430, 80],
      [520, 40],
      [640, 120],
      [760, 60],
      [880, 140],
      [990, 50],
    ];
    return (
      `<linearGradient id="bn-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0">` +
      [
        [0, '#14264d'],
        [at * 0.85, '#1c2f5e'],
        [at, '#f08a5d'],
        [(at + end) / 2, '#ffcf8a'],
        [end, '#8fd3ea'],
        [W, '#8fd3ea'],
      ]
        .map(
          ([x, color]) =>
            `<stop offset="${n((Math.max(0, Math.min(W, x)) / W) * 1000) / 1000}" stop-color="${color}"/>`,
        )
        .join('') +
      `</linearGradient>` +
      r(0, 0, W, SEA + 10, 'url(#bn-sky)') +
      stars
        .filter(([x]) => x < at * 0.85)
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.500" fill="#fff"/>`)
        .join('') +
      (at > 160 ? `<path d="M96 92a34 34 0 1 0 34 44a28 28 0 0 1 -34 -44Z" fill="#fff6cf"/>` : '')
    );
  }
  const waves = (y, tall, fill) => {
    let d = `M0 ${y}`;
    for (let x = 0; x < W; x += 120) d += `q30 ${-tall * 2} 60 0t60 0`;
    return p(`${d}V${H}H0Z`, fill);
  };
  const sea = waves(SEA, 6, '#1f6f9c') + waves(SEA + 34, 7, '#185f8a') + r(0, 660, W, 140, '#124e74');

  /** A small bottle, drawn around 0 0. */
  const bottle = (fill = '#ff7a45') =>
    p('M-4 -14H4V-7C9 -5 10 0 10 4V12a3 3 0 0 1 -3 3H-7a3 3 0 0 1 -3 -3V4C-10 0 -9 -5 -4 -7Z', fill) +
    r(-4, -18, 8, 5, '#7a4a2f', 'rx="1.500"');

  /** The lighthouse that finds one. It stands on a rock at x. lit is the place of the bottle in its beam. */
  const lighthouse = (x, lit) =>
    (lit
      ? p(
          `M${n(x)} 116L${n(lit.x - 34)} ${n(lit.y + 6)}Q${n(lit.x)} ${n(lit.y + 30)} ${n(lit.x + 34)} ${n(lit.y + 6)}Z`,
          '#fff3b8',
          'opacity=".55"',
        )
      : '') +
    `<g transform="translate(${n(x)} 0)">` +
    p(`M-74 ${SEA + 26}Q-50 ${SEA - 34} 0 ${SEA - 36}T74 ${SEA + 26}Z`, '#3b4048') +
    p(`M-26 ${SEA - 30}L-17 140H17L26 ${SEA - 30}Z`, '#fffdf6') +
    p('M-22 236H22L24 268H-24Z', '#ff6b35') +
    p('M-18.500 172H18.500L20.500 204H-20.500Z', '#ff6b35') +
    r(-26, 132, 52, 10, '#22313f', 'rx="3"') +
    r(-15, 96, 30, 38, '#ffe28a') +
    p('M-24 98L0 70L24 98Z', '#ff6b35') +
    `</g>`;

  /** Where bottle i of many goes: across by its time, and down by a steady scatter. */
  const depth = (i) => 372 + ((i * 0.618034) % 1) * 262;

  const api = { W, H, SEA, INK, sky, sea, bottle, lighthouse, depth };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NoticeScene = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
