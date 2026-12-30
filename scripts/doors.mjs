// The three doors on the Pick your path page and the front page. Behind each one: a boat being built, a boat waiting to leave, and the boats already at sea.
// 600 by 720. The parts that move have a class, and assets/pages/path.css moves them.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { bird } = createRequire(import.meta.url)(
  fileURLToPath(new URL('../projects/second-judge/scene.js', import.meta.url)),
);
const r = (x, y, w, h, f, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${more}/>`;
const c = (x, y, q, f, more = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${more}/>`;
const p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
const l = (d, s, w, more = '') =>
  `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const g = (t, inside, k = '') => `<g transform="${t}">${k ? `<g class="${k}">${inside}</g>` : inside}</g>`;
const wave = (y, tall, f) =>
  p(`M-60 ${y}${Array.from({ length: 6 }, (_, i) => `q60 ${i % 2 ? tall : -tall} 120 0`).join('')}V760H-60Z`, f);
const boat = (sail, s = 1) =>
  `<g transform="scale(${s})">` +
  p('M-78 0H86Q60 40 24 40H-42Q-68 34 -78 0Z', '#fff8e8') +
  p('M-72 12H74L68 21H-68Z', sail) +
  r(-2, -160, 8, 160, '#7a4d33') +
  p('M14 -158Q98 -88 80 -14H14Z', sail) +
  p('M-9 -136Q-58 -70 -68 -14H-9Z', '#fff') +
  `</g>`;

const builders =
  r(0, 0, 600, 720, '#ffcf8a') +
  c(452, 190, 70, '#fff6d6') +
  p('M0 420V330Q90 250 180 330T400 316T600 340V420Z', '#e8936a', 'opacity=".6"') +
  r(0, 410, 600, 60, '#3f9fc0') +
  p('M0 456Q300 436 600 460V720H0Z', '#e9c68b') +
  // the boat on its stand, half painted, with its ribs showing
  l('M170 640L212 540M430 640L388 540M150 640H450', '#7a4a2f', 18) +
  p('M92 420H508Q470 566 372 566H214Q126 552 92 420Z', '#c98b54') +
  p('M92 420H330Q322 520 300 566H214Q126 552 92 420Z', '#ff6b35') +
  l('M372 432V552M412 432Q412 510 398 548M452 432Q450 490 434 520', '#8f5a34', 9) +
  r(82, 406, 436, 20, '#7a4a2f', 'rx="9"') +
  g(
    'translate(128 408)',
    g(
      'scale(1.75)',
      bird('happy') +
        `<g transform="translate(180 -106) rotate(14)">` +
        r(-4, -10, 9, 62, '#7a4a2f', 'rx="4"') +
        r(-20, 40, 42, 24, '#3b4048', 'rx="4"') +
        `</g>`,
    ),
    'tap',
  ) +
  g('translate(452 366)', l('M0 -34V-54M28 -24L42 -38M-28 -24L-42 -38', '#ff3d2e', 9), 'spark') +
  r(60, 590, 74, 58, '#0b4f7d', 'rx="6"') +
  r(54, 584, 86, 14, '#0f679f', 'rx="5"') +
  l('M97 584L112 520', '#7a4a2f', 8) +
  p('M103 524l22 -46l12 4l-14 48Z', '#ffd23f');

const shippers =
  r(0, 0, 600, 720, '#8fd3ea') +
  c(140, 150, 62, '#fff6d6') +
  p(
    'M350 130q8 -34 44 -32q22 -34 58 -10q36 -8 40 30h26q18 14 0 24H346q-18 -8 4 -12Z',
    '#fff',
    'opacity=".85" class="cloud-by"',
  ) +
  p('M0 400V350Q120 270 232 352Q300 330 340 400Z', '#5fae8c') +
  wave(400, 10, '#3f9fc0') +
  g('translate(392 474)', boat('#ff6b35', 1.6), 'bob') +
  wave(500, 14, '#1f7fae') +
  // the signal: two flags change places on the mast
  r(92, 188, 12, 400, '#fff8e8', 'rx="6"') +
  c(98, 184, 13, '#ffd23f') +
  g('translate(104 214)', p('M0 0H112L88 32L112 64H0Z', '#1fa67a') + l('M26 32l14 14l26 -28', '#fff', 10), 'go') +
  g('translate(104 214)', p('M0 0H112L88 32L112 64H0Z', '#d93a2b') + l('M34 16V48M58 16V48', '#fff', 11), 'stay') +
  r(0, 588, 300, 26, '#a56a41', 'rx="4"') +
  [36, 130, 236].map((x) => r(x, 604, 22, 130, '#7a4a2f')).join('') +
  g('translate(166 592) scale(1.65)', bird('open')) +
  wave(660, 10, '#17618f');

const leaders =
  r(0, 0, 600, 720, '#1c2f5e') +
  r(0, 250, 600, 190, '#f08a5d', 'opacity=".55"') +
  r(0, 330, 600, 110, '#ffb56b', 'opacity=".75"') +
  c(420, 420, 58, '#ffe3a0') +
  [
    [60, 70],
    [150, 130],
    [470, 60],
    [540, 150],
    [330, 90],
    [250, 40],
  ]
    .map(([x, y]) => c(x, y, 4, '#fff'))
    .join('') +
  r(0, 424, 600, 300, '#1b5f8c') +
  wave(500, 10, '#174f7a') +
  g('translate(500 500)', boat('#ffd23f', 0.62), 'bob') +
  g('translate(330 548)', boat('#ff8fa3', 0.8), 'bob d1') +
  wave(576, 12, '#123f66') +
  g('translate(480 640)', boat('#ff6b35', 1.05), 'bob d2') +
  wave(676, 12, '#0d2f50') +
  g('translate(144 250)', p('M0 0L620 -90V120Z', '#fff3b8', 'opacity=".45"'), 'beam') +
  p('M0 720V640Q120 560 270 640Q300 680 310 720Z', '#22313f') +
  p('M96 640L112 306H176L192 640Z', '#fffdf6') +
  p('M103 500H185L188 572H100Z', '#ff6b35') +
  p('M108 392H180L183 446H105Z', '#ff6b35') +
  r(92, 292, 104, 18, '#22313f', 'rx="5"') +
  r(114, 214, 60, 80, '#ffe28a') +
  r(114, 214, 60, 80, 'none', 'stroke="#22313f" stroke-width="8"') +
  p('M104 216L144 170L184 216Z', '#ff6b35') +
  g('translate(214 640) scale(1.05)', bird('worried'));

/** A small sign for each path, for the tags: a hammer, a sail and a lighthouse. */
const SIGNS = {
  builders: 'M2 3h11q6 1 8 7q-4-3-8-2v2H2ZM6 11h5v11H6Z',
  shippers: 'M10 2v14H3ZM12 5l8 11h-8ZM2 18h20l-4 4H6Z',
  leaders: 'M9 2h6v4H9ZM8 7h8l2 15H6ZM17 3l5-1v5l-5-1ZM7 3L2 2v5l5-1Z',
};
export const icon = (key) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SIGNS[key]}"/></svg>`;

const all = { builders, shippers, leaders };
export const door = (key) =>
  `<svg viewBox="0 0 600 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${all[key]}</svg>`;
