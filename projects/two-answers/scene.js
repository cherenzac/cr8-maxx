/* The picture: a signpost on the beach. Each board is one of the answers, and they point different ways. 1200 by 800.
   The page draws it for any finding, and scripts/drawings/plays.mjs puts the same parts in the cover. */
(function (root) {
  'use strict';
  const W = 1200;
  const H = 800;
  const INK = '#10202e';
  const n = (v) => Math.round(v * 10) / 10;
  const r = (x, y, w, h, f, more = '') =>
    `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" ${more}/>`;
  const p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
  const l = (d, s, w) =>
    `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const BOARDS = ['#ffd23f', '#ff8a5c', '#5fd3c4', '#ffb3c1'];

  const sky =
    `<linearGradient id="ta-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86cfea"/><stop offset="1" stop-color="#fff0cc"/></linearGradient>` +
    r(0, 0, W, H, 'url(#ta-sky)') +
    '<circle cx="1000" cy="150" r="58" fill="#fff6cf"/>' +
    p('M96 150c14 -30 58 -34 74 -8c26 -10 52 4 54 26h-150c-12 -4 -4 -18 22 -18Z', '#fff', 'opacity=".85"') +
    p('M0 520Q180 420 360 516T760 496T1200 520V620H0Z', '#8ec8a7') +
    r(0, 540, W, 90, '#3f9fc0') +
    p('M0 556q75 -12 150 0t150 0t150 0t150 0t150 0t150 0t150 0t150 0V640H0Z', '#2f8fb4') +
    p('M0 624Q300 588 620 622T1200 606V800H0Z', '#f0d6a0') +
    p('M0 706Q320 676 700 712T1200 700V800H0Z', '#e2c078');
  const post =
    p('M584 96h36v600h-36Z', '#8f5a3a') +
    p('M602 96h18v600h-18Z', '#7a4a2f') +
    p('M576 100L602 66L628 100Z', '#7a4a2f') +
    p('M520 700Q602 664 690 700Z', '#cda763');

  /** A pelican with its back to nobody and no idea which way to go. Its feet are at 0 0. */
  const bird =
    l('M34 -20V-2h12M54 -20V-2h12', '#e07b1f', 5) +
    p(
      'M-34 -62C-20 -92 16 -100 38 -88C54 -98 46 -120 56 -140C66 -158 94 -154 96 -134C96 -120 80 -112 82 -92C96 -58 80 -18 40 -16C2 -14 -22 -30 -34 -62Z',
      '#fffdf6',
    ) +
    p('M-28 -62C-10 -84 34 -82 52 -64C38 -34 0 -28 -28 -62Z', '#c9dfe8') +
    p('M-34 -62L-58 -50L-26 -46Z', '#c9dfe8') +
    p('M92 -132C126 -132 160 -124 186 -108C178 -84 116 -84 90 -118Z', '#ffd23f') +
    p('M92 -138C128 -138 162 -128 188 -110C184 -104 122 -116 90 -122Z', '#ff8f3f') +
    '<circle cx="76" cy="-134" r="5" fill="#1d1f26"/>' +
    l('M64 -152l16 -5', '#1d1f26', 4);

  /** One board, at its place on the post. words are drawn by the caller: write(text, x, y, size, fill). */
  function board(i, count, words, size, write) {
    const tall = count > 2 ? 104 : 136;
    const y = 132 + i * (tall + 22);
    const right = i % 2 === 0;
    const [x0, x1] = right ? [566, 1040] : [638, 164];
    const tip = right ? 58 : -58;
    const shape = `M${x0} ${y}H${x1}L${x1 + tip} ${y + tall / 2}L${x1} ${y + tall}H${x0}Z`;
    const middle = (x0 + x1 + (right ? 92 : -92)) / 2 + (right ? 0 : 0);
    return (
      `<g transform="rotate(${right ? -2 : 2.5} 602 ${y + tall / 2})">` +
      p(shape, '#0b2f4d', 'opacity=".18" transform="translate(6 10)"') +
      p(shape, BOARDS[i % 4]) +
      `<circle cx="602" cy="${y + 24}" r="7" fill="${INK}" opacity=".6"/><circle cx="602" cy="${y + tall - 24}" r="7" fill="${INK}" opacity=".6"/>` +
      write(words, middle, y + tall / 2 + size * 0.35, size, INK) +
      `</g>`
    );
  }

  const api = { W, H, INK, sky, post, bird, board };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TwoScene = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
