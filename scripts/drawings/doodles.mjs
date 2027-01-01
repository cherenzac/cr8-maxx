// A small flat drawing for each idea that nobody has built yet. 320 by 200, one color of ground.
// An idea without one gets the bottle. Add yours here under the idea's name.
const O = '#ff6b35',
  Y = '#ffd23f',
  W = '#fffdf6',
  P = '#ff8fa3',
  T = '#3fb8a8',
  D = '#1d1f26',
  B = '#0b4f7d',
  S = '#c9dfe8',
  K = '#8f5a3a';
const r = (x, y, w, h, f, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${more}/>`;
const c = (x, y, q, f, more = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${more}/>`;
const p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
const l = (d, s, w = 6, more = '') =>
  `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const g = (t, inside) => `<g transform="${t}">${inside}</g>`;
const lines = (x, y, w, n, gap = 14, s = S) =>
  Array.from({ length: n }, (_, i) => r(x, y + i * gap, i === n - 1 ? w * 0.6 : w, 6, s, 'rx="3"')).join('');
const wrench = (f) => p('M-11 -20C-34 -34 -34 -66 -12 -78V-54H12V-78C34 -66 34 -34 11 -20V62A11 11 0 0 1 -11 62Z', f);
const paper = (x, y, t, f) =>
  g(`translate(${x} ${y}) rotate(${t})`, r(-32, -8, 64, 16, f, 'rx="3"') + r(-22, -2, 34, 4, D, 'opacity=".25"'));

export const doodles = {
  'Twin Tools': [
    B,
    g('translate(112 104) rotate(-14)', wrench(O)) +
      g('translate(208 104) rotate(14)', wrench('#ff8250')) +
      l('M148 92H172M148 112H172', W, 8),
  ],
  'Same Judge, Twice': [
    Y,
    [0, 1, 2, 3]
      .map((i) =>
        g(
          `translate(${56 + i * 69} ${i % 2 ? 116 : 84})`,
          r(-5, 26, 10, 50, K, 'rx="4"') +
            c(0, 0, 34, W) +
            (i === 2 ? l('M-12 -12L12 12M12 -12L-12 12', O, 9) : l('M-14 1L-4 12L16 -11', T, 9)),
        ),
      )
      .join(''),
  ],
  'Who Checks?': [
    B,
    Array.from({ length: 24 }, (_, i) =>
      r(18 + (i % 8) * 36, 26 + Math.floor(i / 8) * 40, 26, 26, [4, 13, 18].includes(i) ? O : '#3f86b5', 'rx="5"'),
    ).join('') +
      [70, 160, 250]
        .map((x, i) => c(x, 156, 15, Y) + p(`M${x - 25} 200v-8a25 20 0 0 1 50 0v8Z`, [W, P, T][i]))
        .join(''),
  ],
  'Why Did It Go Up?': [
    P,
    l('M34 160L110 132L176 140L278 44', D, 10) +
      p('M286 28l6 38l-32 -18Z', D) +
      [0, 1, 2]
        .map((i) =>
          g(
            `translate(${96 + i * 54} ${176 - i * 4}) rotate(${[-16, 12, -8][i]})`,
            r(-20, -9, 40, 18, i === 1 ? O : W, 'rx="4"'),
          ),
        )
        .join(''),
  ],
  'Which Day?': [
    '#bfe8d6',
    [92, 80, 96, 84, 90, 128, 122, 138, 126].map((y, i) => c(40 + i * 30, y, 9, i > 4 ? O : T)).join('') +
      l('M175 30V170', D, 5, 'stroke-dasharray="2 11"') +
      g('translate(175 34)', p('M0 -14L54 2L0 18Z', Y)),
  ],
  'Moving Goalposts': [
    T,
    r(0, 158, 320, 42, '#2a7d72') +
      g('translate(206 158)', l('M-48 0V-96H48V0', W, 10)) +
      g('translate(110 158)', l('M-48 0V-96H48V0', '#8fded1', 7, 'stroke-dasharray="1 14"')) +
      l('M118 30H190m-14 -13l15 13l-15 13', Y, 8) +
      c(54, 146, 17, W) +
      c(54, 146, 6, D),
  ],
  'Ship or Wait': [
    B,
    p('M0 150q26 -16 54 0t54 0t54 0t54 0t54 0t54 0V200H0Z', '#2f93bd') +
      g(
        'translate(186 140)',
        p('M-54 0H60Q42 28 18 28H-30Q-48 24 -54 0Z', W) + r(0, -100, 6, 100, K) + p('M12 -98Q66 -54 54 -10H12Z', O),
      ) +
      r(40, 40, 8, 120, W) +
      r(20, 26, 48, 76, D, 'rx="10"') +
      c(44, 46, 12, '#ff5a45') +
      c(44, 80, 12, '#2f5a44'),
  ],
  Loophole: [
    '#a9dcec',
    r(28, 78, 264, 14, K, 'rx="5"') +
      r(28, 138, 264, 14, K, 'rx="5"') +
      [44, 86, 206, 248].map((x) => p(`M${x} 176V62l15 -18l15 18V176Z`, W)).join('') +
      g(
        'translate(160 128)',
        c(0, 0, 25, O) +
          c(-8, -6, 5, W) +
          c(10, -6, 5, W) +
          c(-7, -6, 2.5, D) +
          c(11, -6, 2.5, D) +
          l('M-10 9q10 8 20 0', D, 4),
      ),
  ],
  'Still Teaching': [
    Y,
    Array.from({ length: 28 }, (_, i) =>
      r(
        24 + (i % 7) * 40,
        26 + Math.floor(i / 7) * 40,
        30,
        30,
        [3, 9, 12, 17, 24].includes(i) ? O : [5, 19].includes(i) ? P : '#8bd3a8',
        'rx="6"',
      ),
    ).join(''),
  ],
  'New Keys': [
    '#bfe8d6',
    l('M160 28a50 50 0 1 1 -.1 0', D, 9) +
      [
        [-44, T],
        [0, O],
        [40, B],
      ]
        .map(([a, f]) =>
          g(
            `translate(160 ${128 - Math.abs(a) / 9}) rotate(${-a} 0 -50)`,
            c(0, 6, 17, f) + c(0, 1, 6, '#bfe8d6') + r(-5, 20, 10, 50, f) + r(3, 50, 15, 8, f) + r(3, 36, 11, 7, f),
          ),
        )
        .join(''),
  ],
  'Did It Run Twice?': [
    O,
    [0, 1]
      .map((i) =>
        g(
          `translate(${112 + i * 90} ${96 + i * 14}) rotate(${i ? 7 : -7})`,
          r(-44, -66, 88, 132, W, 'rx="6"') +
            lines(-28, -46, 56, 3) +
            r(-28, 8, 56, 26, i ? P : T, 'rx="5"') +
            l('M-10 21H10', W, 5),
        ),
      )
      .join(''),
  ],
  'Second Judge': [
    Y,
    g(
      'translate(110 92) rotate(-10)',
      r(-6, 30, 12, 68, K, 'rx="5"') + c(0, 0, 46, W) + l('M-20 2L-5 17L22 -14', T, 11),
    ) +
      g(
        'translate(214 92) rotate(12)',
        r(-6, 30, 12, 68, K, 'rx="5"') + c(0, 0, 46, W) + l('M-15 -15L15 15M15 -15L-15 15', O, 11),
      ),
  ],
  'Sorting Table': [
    '#bfe8d6',
    r(24, 168, 272, 12, K, 'rx="4"') +
      [0, 1, 2, 3, 4, 5].map((i) => paper(76, 158 - i * 17, [2, -3, 1, -1, 4, -2][i], O)).join('') +
      [0, 1, 2].map((i) => paper(164, 158 - i * 17, [-2, 2, -4][i], Y)).join('') +
      paper(248, 158, 2, P) +
      paper(238, 66, -24, W) +
      l('M262 92q14 16 8 34', D, 4, 'stroke-dasharray="1 10"'),
  ],
  'What Survives': [
    '#a9dcec',
    p('M70 176V104h22v-14h16v14h22v-34h18v-14h22v14h18v34h22v-14h16v14h22V176Z', '#e8c48a') +
      p('M148 176v-30a16 16 0 0 1 32 0v30Z', '#c79b5d') +
      l('M164 56V22', K, 5) +
      p('M166 22l38 11l-38 12Z', O) +
      l('M100 90V60', K, 5) +
      p('M102 60l30 9l-30 10Z', O) +
      p('M0 160q26 -26 54 -12t58 6q30 -18 62 2t66 -2q34 -20 80 4V200H0Z', '#2f93bd') +
      g('translate(268 140) rotate(70)', l('M0 0V-32', K, 5) + p('M2 -32l30 9l-30 10Z', P)),
  ],
  'Leaky Pipe': [
    D,
    r(0, 62, 320, 40, T) +
      r(0, 62, 320, 10, '#7fe0d3') +
      [70, 160, 250].map((x) => r(x - 11, 52, 22, 60, '#2a7d72', 'rx="4"')).join('') +
      [
        [112, 124, 8],
        [114, 154, 6],
        [204, 122, 9],
        [206, 148, 7],
        [203, 172, 5],
      ]
        .map(([x, y, q]) =>
          p(`M${x} ${y - q * 2}q${q * 1.4} ${q * 1.6} 0 ${q * 2.8}q${-q * 1.4} ${-q * 1.2} 0 ${-q * 2.8}Z`, '#7fd0ee'),
        )
        .join('') +
      p('M176 178h58l-7 22h-44Z', O),
  ],
  'Still Warm?': [
    P,
    r(70, 88, 120, 84, W, 'rx="10"') +
      l('M190 106h18a22 22 0 0 1 0 44h-18', W, 12) +
      r(56, 178, 150, 10, D, 'rx="5" opacity=".25"') +
      l('M106 72q-12 -14 0 -26t0 -26', W, 7, 'opacity=".9"') +
      l('M150 72q-12 -14 0 -26t0 -26', W, 7, 'opacity=".55"') +
      c(262, 62, 32, Y) +
      l('M262 42V62L276 70', D, 6),
  ],
  'Room to Say No': [
    B,
    r(66, 24, 188, 156, W, 'rx="8"') +
      [48, 84].map((y) => lines(86, y, 60, 1, 14, S) + r(86, y + 12, 148, 16, S, 'rx="4"')).join('') +
      r(86, 124, 24, 24, W, `rx="5" stroke="${O}" stroke-width="5"`) +
      l('M91 136l6 7l11 -15', O, 6) +
      r(122, 132, 96, 8, D, 'rx="4"'),
  ],
  'What Can It Reach?': [
    '#a9dcec',
    r(34, 62, 110, 108, K, 'rx="6"') +
      r(44, 72, 90, 88, D, 'rx="4"') +
      l('M92 116C132 116 148 74 196 84', O, 18) +
      c(200, 85, 15, O) +
      l('M208 78l16 -9M212 87h18M207 96l14 9', O, 8) +
      c(252, 84, 17, Y) +
      c(252, 84, 7, '#a9dcec') +
      l('M252 102V152M252 134h16M252 150h20', Y, 9),
  ],
  'Hours Really Saved': [
    Y,
    p('M112 24h96v12c0 34 -36 42 -36 64s36 30 36 64v12h-96v-12c0 -34 36 -42 36 -64s-36 -30 -36 -64Z', W) +
      p('M126 60h68q-10 18 -34 26q-24 -8 -34 -26Z', O) +
      p('M122 168q8 -26 38 -34q30 8 38 34Z', O) +
      l('M160 90V132', O, 5, 'stroke-dasharray="1 10"') +
      r(100, 14, 120, 14, K, 'rx="7"') +
      r(100, 172, 120, 14, K, 'rx="7"'),
  ],
  'Cut in Half': [
    T,
    r(48, 40, 104, 124, W, 'rx="6"') +
      lines(62, 58, 76, 6, 16, S) +
      r(176, 40, 104, 124, W, 'rx="6"') +
      lines(190, 58, 76, 6, 16, S) +
      r(108, 88, 44, 12, O) +
      r(176, 88, 40, 12, O) +
      l('M164 22V182', D, 5, 'stroke-dasharray="2 11"'),
  ],
  'Side by Side': [
    T,
    r(28, 46, 78, 26, O, 'rx="13"') +
      r(112, 46, 92, 26, Y, 'rx="13"') +
      r(210, 46, 82, 26, W, 'rx="13"') +
      l('M160 86v18m-9 -8l9 10l9 -10', D, 5) +
      r(28, 118, 78, 20, O, 'rx="10"') +
      r(28, 142, 92, 20, Y, 'rx="10"') +
      r(28, 166, 82, 20, W, 'rx="10"') +
      l('M134 112V190', D, 5, 'stroke-dasharray="2 10"'),
  ],
  'Not In There': [
    Y,
    g(
      'translate(118 104) rotate(-6)',
      r(-58, -78, 116, 156, W, 'rx="6"') + lines(-42, -58, 82, 4) + lines(-42, 16, 82, 3),
    ) +
      g(
        'translate(206 104)',
        l('M34 36L70 74', K, 16) +
          c(0, 0, 52, D) +
          c(0, 0, 42, '#e9f6fb') +
          r(-28, -13, 56, 26, O, 'rx="6"') +
          l('M-12 0H12', W, 6),
      ),
  ],
  'Agent Walkthrough': [
    '#bfe8d6',
    l('M20 176C80 176 60 104 132 110S190 60 296 54', K, 7, 'stroke-dasharray="1 17"') +
      r(150, 90, 9, 84, K) +
      p('M124 74h74l18 17l-18 17h-74Z', O) +
      c(60, 150, 14, D) +
      c(56, 146, 4, W) +
      p('M286 54V16l30 11l-26 11Z', B),
  ],
  'Wave Lab': [
    B,
    l('M10 100C40 20 70 20 100 100S160 180 190 100S250 20 310 100', Y, 9) +
      l(
        'M10 100C28 52 42 52 60 100S92 148 110 100S142 52 160 100S192 148 210 100S242 52 260 100S292 148 310 100',
        P,
        7,
      ) +
      c(100, 100, 12, W),
  ],
  'Chance Room': [
    O,
    g(
      'translate(112 108) rotate(-14)',
      r(-44, -44, 88, 88, W, 'rx="16"') + c(-20, -20, 9, D) + c(20, 20, 9, D) + c(0, 0, 9, D),
    ) +
      g(
        'translate(222 92) rotate(18)',
        r(-38, -38, 76, 76, D, 'rx="14"') + c(-17, -17, 8, W) + c(17, 17, 8, W) + c(17, -17, 8, W) + c(-17, 17, 8, W),
      ),
  ],
  'Green Wave': [
    '#a9dcec',
    r(0, 150, 320, 50, '#565b66') +
      l('M10 175H310', Y, 5, 'stroke-dasharray="26 22"') +
      [64, 160, 256]
        .map(
          (x, i) =>
            r(x - 4, 88, 8, 66, D) +
            r(x - 17, 22, 34, 72, D, 'rx="10"') +
            c(x, 39, 9, '#4a3036') +
            c(x, 58, 9, '#4d4530') +
            c(x, 77, 10, '#4be08a'),
        )
        .join(''),
  ],
  'Lost Postcard': [
    T,
    l('M30 160Q92 40 160 104T292 48', W, 5, 'stroke-dasharray="2 13"') +
      g(
        'translate(168 108) rotate(-9)',
        r(-62, -40, 124, 80, W, 'rx="6"') +
          r(26, -30, 26, 30, O) +
          l('M0 -30V30', S, 4) +
          lines(-52, -22, 40, 3, 16) +
          lines(10, 12, 40, 2, 12),
      ),
  ],
  'Quake Table': [
    Y,
    l('M22 176L60 166L96 180L140 166L184 180L226 166L262 178L300 168', D, 7) +
      g(
        'rotate(8 160 168)',
        [0, 1, 2, 3].map((i) => r(122 + i * 5, 134 - i * 33, 76 - i * 10, 30, [O, B, P, W][i], 'rx="3"')).join(''),
      ),
  ],
  'Ticket Booth': [
    P,
    g(
      'translate(160 100) rotate(-8)',
      p('M-112 -46H112V-14A14 14 0 0 0 112 14V46H-112V14A14 14 0 0 0 -112 -14Z', W) +
        l('M52 -40V40', S, 4, 'stroke-dasharray="3 9"') +
        lines(-86, -22, 104, 3, 18, O) +
        r(72, -22, 18, 44, D),
    ),
  ],
  'Patch Maker': [
    '#bfe8d6',
    c(160, 100, 76, B) +
      c(160, 100, 67, 'none', `stroke="${Y}" stroke-width="5" stroke-dasharray="9 7"`) +
      p('M106 126L144 66L166 98L182 78L214 126Z', W) +
      p('M144 66L156 84L132 85Z', O) +
      c(196, 62, 9, Y),
  ],
  'Hub Map': [
    Y,
    p('M40 50L120 28L200 50L280 28V154L200 176L120 154L40 176Z', W) +
      p('M120 28L200 50V176L120 154Z', '#e6eef0') +
      l('M70 140Q120 90 160 120T250 76', O, 6, 'stroke-dasharray="2 13"') +
      p('M250 82c-22 -26 -20 -50 0 -50s22 24 0 50Z', O) +
      c(250, 53, 7, W),
  ],
  'Topic Board': [
    '#a9dcec',
    [
      [66, 62, -8, O],
      [168, 54, 5, Y],
      [262, 78, -5, W],
      [96, 136, 6, B],
      [212, 142, -7, P],
    ]
      .map(([x, y, t, f]) =>
        g(`translate(${x} ${y}) rotate(${t})`, p('M-44 -22H26L46 0L26 22H-44Z', f) + c(28, 0, 5, '#a9dcec')),
      )
      .join(''),
  ],
};
export const doodle = (name) => {
  const [ground, inside] = doodles[name] || [
    '#d3eaf4',
    p(
      'M146 44h28v24c0 12 20 18 20 42v44a14 14 0 0 1 -14 14h-40a14 14 0 0 1 -14 -14v-44c0 -24 20 -30 20 -42Z',
      '#8ecbc3',
    ) + r(147, 26, 26, 22, K),
  ];
  return `<svg class="doodle" viewBox="0 0 320 200" aria-hidden="true">${r(0, 0, 320, 200, ground)}${inside}</svg>`;
};
