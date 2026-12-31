/* The picture: a pelican judges two answers on the beach, and the sun is the clock. 1200 by 800.
   The pelican comes from Second Judge. The page and scripts/drawings/plays.mjs share this file. */
(function (root) {
  'use strict';
  const W = 1200;
  const H = 800;
  const SEA = 430; // where the sea begins
  const r = (x, y, w, h, f, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${more}/>`;
  const p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
  const l = (d, s, w, more = '') =>
    `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const c = (x, y, q, f, more = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${more}/>`;

  const sky =
    `<linearGradient id="yj-sky" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#6fc3e4"/><stop offset=".62" stop-color="#ffdba6"/><stop offset="1" stop-color="#ffb98f"/></linearGradient>` +
    r(0, 0, W, SEA + 10, 'url(#yj-sky)') +
    p('M150 150c14 -30 58 -34 74 -8c26 -10 52 4 54 26h-150c-12 -4 -4 -18 22 -18Z', '#fff', 'opacity=".8"') +
    p('M930 96c12 -26 50 -30 64 -8c24 -8 46 4 48 22h-132c-10 -4 -4 -14 20 -14Z', '#fff', 'opacity=".8"');
  /** The sun's middle is at y 0. It starts at 90 and is under the water at 500. */
  const sun = c(600, 0, 58, '#fff3c4') + c(600, 0, 44, '#ffd23f');
  const sunAt = (share) => 90 + share * 410;
  const sea =
    r(0, SEA, W, 170, '#2f8fb5') +
    p(`M0 ${SEA + 8}h1200v26Q900 ${SEA + 48} 600 ${SEA + 34}T0 ${SEA + 36}Z`, '#5cb9d6', 'opacity=".7"') +
    l(
      `M90 ${SEA + 62}h110M330 ${SEA + 84}h90M560 ${SEA + 58}h84M760 ${SEA + 92}h130M1010 ${SEA + 60}h100`,
      '#d9f1f4',
      6,
      'opacity=".75"',
    );
  const sand =
    p('M0 566Q300 538 620 562T1200 552V800H0Z', '#fff', 'opacity=".7"') +
    p('M0 582Q300 554 620 578T1200 568V800H0Z', '#ecd09a') +
    p('M0 690Q340 664 700 694T1200 678V800H0Z', '#dcb97c');
  const stump =
    p('M-86 0H86L98 96Q0 118 -98 96Z', '#8f5a3a') +
    `<ellipse cx="0" cy="0" rx="86" ry="20" fill="#c98f5e"/><ellipse cx="0" cy="0" rx="50" ry="11" fill="none" stroke="#8f5a3a" stroke-width="4"/>`;

  /** Lines of writing: [x, y, length] each. */
  const writing = (lines, color = '#9fb2bd') =>
    lines.map(([x, y, long]) => r(x, y, long, 12, color, 'rx="6"')).join('');
  const sheet =
    r(-138, -176, 296, 384, '#0b2f4d', 'rx="12" opacity=".2"') + r(-148, -190, 296, 384, '#fffdf6', 'rx="12"');
  /** The plain answer: three short lines and a lot of room. */
  const plain =
    sheet +
    writing([
      [-108, -56, 190],
      [-108, -26, 216],
      [-108, 4, 120],
    ]);
  /** The dressed-up answer: a bold title, a tidy list and more words than it needs. */
  const dressed =
    sheet +
    r(-108, -64, 170, 20, '#10202e', 'rx="6"') +
    [-20, 24, 68].map((y) => c(-100, y + 6, 8, '#ff6b35') + writing([[-80, y, 180 - (y + 20) / 3]])).join('') +
    writing([
      [-108, 112, 210],
      [-108, 140, 196],
      [-108, 168, 90],
    ]);
  /** The seal of a source that doesn't exist. Its middle is at 0,0. */
  const seal =
    p('M-24 26L-34 88L-6 70L14 92L20 28Z', '#d9481a') +
    p(
      Array.from({ length: 24 }, (_, i) => {
        const a = (i * Math.PI) / 12;
        const q = i % 2 ? 44 : 54;
        return `${i ? 'L' : 'M'}${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`;
      }).join('') + 'Z',
      '#ffd23f',
    ) +
    c(0, 0, 33, '#ffe79a') +
    p('M0 -22L6 -7L22 -7L9 3L14 19L0 9L-14 19L-9 3L-22 -7L-6 -7Z', '#e07b1f');
  const tick = c(0, 0, 50, '#0a7f78') + l('M-22 2L-6 18L24 -16', '#fff', 13);
  const cross = c(0, 0, 50, '#b8330f') + l('M-17 -17L17 17M17 -17L-17 17', '#fff', 13);

  const api = { W, H, SEA, sky, sun, sunAt, sea, sand, stump, plain, dressed, seal, tick, cross };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PairScene = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
