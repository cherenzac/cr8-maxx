/* The picture: every planted mistake is a crab under the sand. The judge walks the beach and digs up the ones it notices. 1200 by 800.
   The pelican comes from Second Judge. The page and scripts/plays.mjs share this file. */
(function (root) {
  'use strict';
  const W = 1200;
  const H = 800;
  const TOP = 432; // where the sand begins
  const r = (x, y, w, h, f, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${more}/>`;
  const p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
  const l = (d, s, w, more = '') =>
    `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const c = (x, y, q, f, more = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${more}/>`;

  const back =
    `<linearGradient id="pm-sky" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#ffb98f"/>` +
    `<stop offset="1" stop-color="#fff0cf"/></linearGradient>` +
    r(0, 0, W, TOP, 'url(#pm-sky)') +
    c(910, 250, 74, '#fff8dc') +
    p('M0 300V252Q120 176 210 262Q300 214 392 300Z', '#d9826b', 'opacity=".55"') +
    r(0, 296, W, 130, '#4aa6c4') +
    l('M120 322h90M420 338h130M760 318h170M980 336h110M250 350h110M610 352h110', '#d9f1f4', 6, 'opacity=".7"') +
    p(
      `M0 ${TOP - 66}Q160 ${TOP - 80} 330 ${TOP - 66}T680 ${TOP - 68}T1200 ${TOP - 70}V${TOP + 20}H0Z`,
      '#fff',
      'opacity=".75"',
    );
  const sand =
    p(`M0 ${TOP - 48}Q300 ${TOP - 60} 620 ${TOP - 46}T1200 ${TOP - 50}V800H0Z`, '#ecd09a') +
    p('M0 540Q260 518 600 544T1200 530V800H0Z', '#dcb97c') +
    p('M0 664Q340 640 700 668T1200 652V800H0Z', '#c9a263') +
    [
      [90, 480],
      [260, 640],
      [470, 492],
      [610, 760],
      [820, 610],
      [990, 490],
      [1130, 700],
      [360, 770],
      [740, 500],
    ]
      .map(([x, y]) => c(x, y, 5, '#fff3d8', 'opacity=".7"'))
      .join('');

  /** Where each thing is buried, for n of them. */
  const spot = (i, n) => ({ x: n < 2 ? 520 : 76 + (i * 930) / (n - 1), y: i % 2 ? 700 : 584 });
  const scale = (n) => (n > 9 ? 1 : 1.14);

  /** One crab, its middle at 0,0. state: asleep, caught, missed or unsure. */
  function crab(no, state) {
    const up = state === 'caught';
    const shell = { asleep: '#d98f66', caught: '#e8733f', missed: '#b9423f', unsure: '#f0a03c' }[state];
    const eye = (x) =>
      l(`M${x} -30V-46`, shell, 7) +
      (state === 'asleep'
        ? l(`M${x - 8} -50q8 7 16 0`, '#3b1f16', 4)
        : c(x, -52, 11, '#fff') + c(x + (state === 'missed' ? 3 : 0), -52, 5, '#1d1f26'));
    const claw = (s) =>
      `<g transform="scale(${s} 1)">` +
      l(up ? 'M40 -10Q66 -22 62 -48' : 'M40 -2Q62 0 64 -18', shell, 10) +
      `<g transform="translate(${up ? 62 : 65} ${up ? -58 : -28}) rotate(${up ? 10 : 24})">` +
      p('M-15 6C-22 -14 -8 -26 -2 -26L0 -8L8 -26C20 -20 20 0 11 8Z', shell) +
      `</g></g>`;
    return (
      `<g>` +
      l('M-34 14L-52 26M-28 22L-42 38M34 14L52 26M28 22L42 38', shell, 7) +
      claw(1) +
      claw(-1) +
      eye(-15) +
      eye(15) +
      `<ellipse cx="0" cy="0" rx="46" ry="33" fill="${shell}"/>` +
      `<ellipse cx="0" cy="-9" rx="34" ry="18" fill="#fff" opacity=".16"/>` +
      `<text y="13" text-anchor="middle" font-size="36" fill="${state === 'asleep' || state === 'unsure' ? '#3b1f16' : '#fff'}">` +
      no +
      `</text></g>`
    );
  }
  /** A shell is a copy with nothing wrong in it. state: asleep, clear, alarm or unsure. */
  function shell(no, state) {
    return (
      `<g>` +
      p('M-40 24C-46 -20 -20 -40 0 -40S46 -20 40 24Q0 38 -40 24Z', state === 'alarm' ? '#ffd23f' : '#fff8ec') +
      l('M0 -36V22M-20 -30L-14 22M20 -30L14 22', '#d9b48c', 4) +
      `<circle cx="0" cy="8" r="21" fill="${state === 'alarm' ? '#ffd23f' : '#fff8ec'}"/>` +
      `<text y="20" text-anchor="middle" font-size="32" fill="#3b1f16">` +
      no +
      `</text>` +
      (state === 'alarm' ? l('M0 -98V-68M0 -54v1', '#a3260f', 11) : '') +
      `</g>`
    );
  }
  const hole = `<ellipse cx="0" cy="0" rx="50" ry="36" fill="#8a6636" opacity=".55"/>`;
  const api = { W, H, TOP, back, sand, spot, scale, crab, shell, hole };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CrabScene = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
