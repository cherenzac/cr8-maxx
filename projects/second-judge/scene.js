/* The picture: a measuring pole in the sea. The tide is luck, and the pelican is the judge. 1200 by 800.
   The page moves the parts, and scripts/plays.mjs puts the same parts in the cover. */
(function (root) {
  'use strict';
  const W = 1200;
  const H = 800;
  const ZERO = 716;
  const STEP = 5.2; // one point
  const at = (share) => ZERO - share * 100 * STEP;
  const r = (x, y, w, h, f, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${more}/>`;
  const p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
  const l = (d, s, w, more = '') =>
    `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;

  const sky =
    `<linearGradient id="sj-sky" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#7fcdec"/>` +
    `<stop offset="1" stop-color="#fdf1cf"/></linearGradient>` +
    r(0, 0, W, H, 'url(#sj-sky)') +
    `<circle cx="426" cy="96" r="46" fill="#fff6cf"/>` +
    p('M70 92c14 -30 58 -34 74 -8c26 -10 52 4 54 26h-150c-12 -4 -4 -18 22 -18Z', '#fff', 'opacity=".85"') +
    p('M0 716V560Q90 470 190 560Q270 500 360 600Q420 640 470 716Z', '#8ec8a7') +
    p('M1200 716V520Q1100 440 1010 560Q940 600 880 716Z', '#7fbf98');
  const pole = (() => {
    let out = '';
    for (let i = 0; i < 10; i++) out += r(584, at((i + 1) / 10), 32, STEP * 10, i % 2 ? '#fffdf6' : '#ff6b35');
    return (
      r(584, at(1) - 14, 32, 18, '#8f5a3a', 'rx="4"') +
      out +
      p(`M600 ${at(1) - 10}h16V${ZERO}h-16Z`, '#0b2f4d', 'opacity=".14"')
    );
  })();
  const marks = [0, 50, 100]
    .map(
      (v) =>
        `<text x="512" y="${at(v / 100) + 11 - (v ? 0 : 8)}" text-anchor="end" font-size="30" fill="#10202e" stroke="#fff" stroke-opacity=".55" stroke-width="7" paint-order="stroke">` +
        v +
        `</text>`,
    )
    .join('');
  /** From the tide to 100 is the room that luck leaves. The solid part is what the judge filled. */
  const gauge =
    `<g id="sj-room">` +
    `<rect class="room" x="528" y="0" width="22" height="10" rx="6" fill="#fff" fill-opacity=".55" stroke="#1d1f26" stroke-width="4"/>` +
    `<rect class="got" x="530" y="0" width="18" height="0" fill="#ffd23f"/></g>`;
  const wave = (shift, tall) => {
    let d = `M${shift - 80} 0`;
    for (let x = -80; x < W + 160; x += 120) d += `q30 ${-tall * 2} 60 0t60 0`;
    return `<path d="${d}V900H${shift - 80}Z"/>`;
  };
  /** The top of the water is at y 0, so moving the group moves the tide. */
  const water =
    `<g class="back" fill="#5cb9d6" opacity=".5">` +
    wave(-40, 9) +
    `</g>` +
    `<g class="front" fill="#1f7fae" opacity=".55">` +
    wave(0, 7) +
    `</g>`;
  const floor =
    p(`M0 ${ZERO}Q200 ${ZERO - 14} 420 ${ZERO + 2}T860 ${ZERO - 2}T1200 ${ZERO + 4}V800H0Z`, '#e2c896') +
    p(`M0 ${ZERO + 40}Q300 ${ZERO + 24} 640 ${ZERO + 44}T1200 ${ZERO + 36}V800H0Z`, '#d2b47d') +
    `<g transform="translate(330 748) rotate(14)">` +
    p('M0 -24L7 -7L24 -7L10 4L15 22L0 11L-15 22L-10 4L-24 -7L-7 -7Z', '#ff8f66') +
    `</g>` +
    p('M900 752a24 20 0 0 1 48 0Z', '#fff3df') +
    l('M912 750L920 736M924 750V733M936 750L929 736', '#d9a37c', 3);
  const fish = (x, y, f, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})">` +
    p('M-30 0Q0 -22 30 0Q0 22 -30 0Z', f) +
    p('M-26 0L-48 -15V15Z', f) +
    `<circle cx="16" cy="-4" r="3" fill="#0b2f4d"/></g>`;
  const life = fish(180, 0, '#ffd23f') + fish(258, 34, '#ffd23f', 0.7) + fish(970, 20, '#ff8fa3', -0.9);

  /** Stands on a small deck at y 0. face: open, happy or worried. */
  const bird = (face = 'open') => {
    const eye = {
      open: '<circle cx="76" cy="-134" r="5" fill="#1d1f26"/>',
      happy: l('M69 -132q7 -8 14 0', '#1d1f26', 4),
      worried: '<circle cx="76" cy="-131" r="5" fill="#1d1f26"/>' + l('M66 -146l17 6', '#1d1f26', 4),
    }[face];
    return (
      l('M34 -20V-2h12M54 -20V-2h12', '#e07b1f', 5) +
      p(
        'M-34 -62C-20 -92 16 -100 38 -88C54 -98 46 -120 56 -140C66 -158 94 -154 96 -134C96 -120 80 -112 82 -92C96 -58 80 -18 40 -16C2 -14 -22 -30 -34 -62Z',
        '#fffdf6',
      ) +
      p('M-28 -62C-10 -84 34 -82 52 -64C38 -34 0 -28 -28 -62Z', '#c9dfe8') +
      p('M-34 -62L-58 -50L-26 -46Z', '#c9dfe8') +
      p('M92 -132C126 -132 160 -124 186 -108C178 -84 116 -84 90 -118Z', '#ffd23f') +
      p('M92 -138C128 -138 162 -128 188 -110C184 -104 122 -116 90 -122Z', '#ff8f3f') +
      eye
    );
  };
  const deck =
    r(566, 0, 190, 14, '#8f5a3a', 'rx="5"') +
    p('M616 14H676L616 60Z', '#7a4a2f') +
    r(576, -5, 48, 26, '#5a3320', 'rx="6"');
  /** The judge on its deck. The deck's top is at y 0. */
  const judge = (face) => `${deck}<g transform="translate(662 0)">${bird(face)}</g>`;

  const api = { W, H, ZERO, at, sky, pole, marks, gauge, water, floor, life, bird, judge };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.JudgeScene = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
