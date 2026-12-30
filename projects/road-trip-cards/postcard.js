/* Road Trip Cards engine. A place name, a kind of country and a time of day go in. A postcard comes out.
   The name also decides the shape of the hills, the buildings and the bends in the road, so each place has its own view.
   Letters are drawn as outlines, so the file looks the same wherever it is opened. Runs in the browser and in Node. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const lettering = node ? require('../../assets/lettering/lettering.js') : root.Lettering;
  const { letters, missing } = lettering;

  const W = 1200;
  const H = 800;
  const FAR = 440; // the horizon
  const HOURS = {
    morning: {
      name: 'Morning',
      sky: ['#86c5e8', '#ffe6c8'],
      sun: '#fffbe6',
      sunY: 330,
      r: 62,
      tint: ['#ffc9a0', 0.16],
      rays: ['#ffcba4', '#ffdcc0'],
      deep: '#a8432f',
      edge: '#fffaf0',
      word: '#a8432f',
    },
    day: {
      name: 'Day',
      sky: ['#3f9fd8', '#d5eff2'],
      sun: '#fffbe0',
      sunY: 150,
      r: 58,
      tint: ['#ffffff', 0],
      rays: ['#ffd45e', '#ffe28c'],
      deep: '#1f5a8a',
      edge: '#ffffff',
      word: '#1f5a8a',
    },
    sunset: {
      name: 'Sunset',
      sky: ['#7a4f94', '#ffb26b'],
      sun: '#fff0b4',
      sunY: 372,
      r: 84,
      tint: ['#c0486a', 0.27],
      rays: ['#f27d58', '#f8996e'],
      deep: '#4b2a5e',
      edge: '#fff6e0',
      word: '#3f2352',
    },
    night: {
      name: 'Night',
      sky: ['#0d1838', '#3b5c94'],
      sun: '#f8f2d2',
      sunY: 160,
      r: 46,
      tint: ['#0f1b45', 0.58],
      rays: ['#1b2a5a', '#24366d'],
      deep: '#070d22',
      edge: '#ffe7a8',
      word: '#ffe7a8',
    },
  };
  const LOOKS = { letters: { name: 'Big letters' }, view: { name: 'Whole view' } };
  const CARS = {
    wagon: { name: 'Wagon' },
    camper: { name: 'Camper' },
    pickup: { name: 'Pickup' },
    none: { name: 'No car' },
  };

  // ---- small tools ----
  const n = (v) => String(Math.round(v * 10) / 10);
  const own = (table, key, fallback) => (Object.prototype.hasOwnProperty.call(table, key) ? key : fallback);
  function random(text) {
    let s = 2166136261;
    for (let i = 0; i < text.length; i++) s = Math.imul(s ^ text.charCodeAt(i), 16777619);
    const next = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.between = (lo, hi) => lo + next() * (hi - lo);
    return next;
  }
  const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const mix = (hex, to, much) =>
    '#' +
    [0, 1, 2]
      .map((i) =>
        Math.round(channel(hex, i) * (1 - much) + channel(to, i) * much)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  const shape = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more}/>`;
  const poly = (points, fill) => shape(`M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`, fill);
  const box = (x, y, w, h, fill) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"/>`;
  const disc = (x, y, r, fill) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"/>`;

  /** Rolling ground from one side to the other. */
  function roll(rng, base, rise, fill) {
    const [a, b, c] = [rng.between(0, 6.28), rng.between(0, 6.28), rng.between(0.8, 1.5)];
    const points = [];
    for (let x = 0; x <= W; x += 40)
      points.push([
        x,
        base - rise * (0.6 * Math.sin((x / W) * 6.28 * c + a) + 0.3 * Math.sin((x / W) * 6.28 * 2.3 + b)),
      ]);
    return poly([[0, H], ...points, [W, H]], fill);
  }
  function pine(x, base, tall, lit, dark) {
    let out = box(x - tall * 0.03, base - tall * 0.12, tall * 0.06, tall * 0.12, dark);
    for (const [low, high, wide] of [
      [0.1, 0.55, 0.25],
      [0.34, 0.78, 0.2],
      [0.58, 1, 0.14],
    ]) {
      out += poly(
        [
          [x, base - tall * high],
          [x - tall * wide, base - tall * low],
          [x, base - tall * low],
        ],
        lit,
      );
      out += poly(
        [
          [x, base - tall * high],
          [x + tall * wide, base - tall * low],
          [x, base - tall * low],
        ],
        dark,
      );
    }
    return out;
  }
  /** Places for trees and such, clear of the road in the middle. */
  const sides = (rng, count, from = 0, to = 350) =>
    Array.from({ length: count }, (_, i) => {
      const x = from + ((to - from) * (i + rng.between(0.1, 0.9))) / count;
      return i % 2 ? W - x : x;
    });

  // ---- the road, in perspective ----
  function road(rng, top, c) {
    const drift = rng.between(-150, 150);
    const bend = rng.between(130, 210) * (rng() < 0.5 ? -1 : 1);
    const deep = H + 40 - top;
    const middle = (y) => {
      const k = (y - top) / deep;
      return 600 + drift * (1 - k) + bend * Math.sin(2.1 * Math.log((k + 0.045) / 1.045)) * Math.sqrt(k);
    };
    const wide = (y) => 4 + 270 * ((y - top) / deep);
    const [left, right, gl, gr] = [[], [], [], []];
    for (let i = 0; i <= 60; i++) {
      const y = top + deep * (i / 60) ** 2;
      const [x, half] = [middle(y), wide(y)];
      left.push([x - half, y]);
      right.unshift([x + half, y]);
      gl.push([x - half * 1.16, y]);
      gr.unshift([x + half * 1.16, y]);
    }
    let dashes = '';
    for (let z = 1; z < 14; z += 0.9) {
      const [y1, y2] = [top + deep / z, top + deep / (z + 0.42)];
      const [a, b] = [wide(y1) * 0.028, wide(y2) * 0.028];
      dashes += `M${n(middle(y1) - a)} ${n(y1)}L${n(middle(y2) - b)} ${n(y2)}H${n(middle(y2) + b)}L${n(middle(y1) + a)} ${n(y1)}Z`;
    }
    return {
      art: poly([...gl, ...gr], c('#d9c6a0')) + poly([...left, ...right], c('#565b66')) + shape(dashes, c('#ffd75a')),
      middle,
      wide,
    };
  }

  // ---- six kinds of country ----
  const SCENES = {
    coast: {
      name: 'Coast',
      top: 560,
      draw(rng, c) {
        const k = rng() < 0.5 ? 1 : -1;
        const X = (x) => (k > 0 ? W - x : x); // the headland stands on either side
        let out =
          box(0, FAR, W, 240, c('#2f9cc4')) +
          shape(`M0 ${FAR + 60}C300 ${FAR + 44} 700 ${FAR + 78} ${W} ${FAR + 56}V${H}H0Z`, c('#1b7fae'));
        out += poly(
          [
            [X(0), FAR + 8],
            [X(0), 300],
            [X(90), 282],
            [X(170), 318],
            [X(260), 344],
            [X(330), 392],
            [X(400), FAR + 8],
          ],
          c('#8fb7a6'),
        );
        out += poly(
          [
            [X(0), FAR + 70],
            [X(0), 236],
            [X(70), 226],
            [X(150), 250],
            [X(205), 306],
            [X(262), 330],
            [X(300), FAR + 70],
          ],
          c('#5f9a6b'),
        );
        for (const [x, y] of [
          [40, 262],
          [118, 272],
          [196, 330],
          [252, 356],
        ])
          out += poly(
            [
              [X(x), y],
              [X(x + 34), y + 44],
              [X(x + 24), FAR + 70],
              [X(x - 16), FAR + 70],
            ],
            c('#c9a273'),
          );
        // a lighthouse on the point
        out +=
          poly(
            [
              [X(96), 240],
              [X(104), 130],
              [X(134), 130],
              [X(142), 246],
            ],
            c('#fbf7ec'),
          ) +
          poly(
            [
              [X(101), 176],
              [X(102.6), 154],
              [X(135.4), 154],
              [X(137), 176],
            ],
            c('#c8402f'),
          ) +
          poly(
            [
              [X(97.6), 220],
              [X(99.4), 198],
              [X(138.6), 198],
              [X(140.4), 220],
            ],
            c('#c8402f'),
          );
        out +=
          box(Math.min(X(100), X(138)), 122, 38, 9, c('#33343c')) +
          box(Math.min(X(107), X(131)), 100, 24, 24, '#ffe58a') +
          poly(
            [
              [X(102), 102],
              [X(119), 82],
              [X(136), 102],
            ],
            c('#c8402f'),
          );
        const sail = X(rng.between(560, 760));
        out +=
          poly(
            [
              [sail, 372],
              [sail, 432],
              [sail - 38, 432],
            ],
            c('#fffdf4'),
          ) +
          poly(
            [
              [sail + 6, 386],
              [sail + 6, 432],
              [sail + 32, 432],
            ],
            c('#f2875c'),
          ) +
          poly(
            [
              [sail - 44, 438],
              [sail + 40, 438],
              [sail + 26, 452],
              [sail - 32, 452],
            ],
            c('#7a3f2b'),
          );
        out +=
          shape(`M0 ${FAR + 84}C300 ${FAR + 66} 700 ${FAR + 112} ${W} ${FAR + 80}V${H}H0Z`, c('#e9f6f2')) +
          shape(`M0 ${FAR + 96}C300 ${FAR + 80} 700 ${FAR + 124} ${W} ${FAR + 94}V${H}H0Z`, c('#f1d9a4'));
        return {
          back: out + roll(rng, 604, 26, c('#8dbb74')),
          front: sides(rng, 12, 10, 330)
            .map((x) => {
              const y = rng.between(650, 770);
              return shape(
                `M${n(x)} ${n(y)}q-16 -30 -26 -34q14 0 22 16q-4 -26 -2 -40q8 14 9 38q8 -20 22 -26q-12 14 -18 46Z`,
                c('#5f9654'),
              );
            })
            .join(''),
        };
      },
    },
    mountains: {
      name: 'Mountains',
      top: 536,
      draw(rng, c) {
        const peak = (x, y, half, base, lit, dark, snow) => {
          const tip = x + half * rng.between(-0.12, 0.12);
          let out =
            poly(
              [
                [tip, y],
                [x - half, base],
                [x + half * 0.12, base],
              ],
              lit,
            ) +
            poly(
              [
                [tip, y],
                [x + half * 0.12, base],
                [x + half, base],
              ],
              dark,
            );
          if (snow) {
            const at = (t, side) => [tip + (x + side * half - tip) * t, y + (base - y) * t];
            const cut = tip + (x + half * 0.12 - tip) * 0.3;
            out +=
              poly(
                [[tip, y], at(0.34, -1), at(0.24, -0.55), at(0.38, -0.3), [cut, y + (base - y) * 0.27]],
                c('#fdfefb'),
              ) +
              poly([[tip, y], [cut, y + (base - y) * 0.27], at(0.4, 0.42), at(0.24, 0.6), at(0.32, 1)], c('#cfe0ea'));
          }
          return out;
        };
        let out = box(0, 440, W, 100, c('#93b0c3'));
        for (let i = 0; i < 5; i++)
          out += peak(
            80 + i * 260 + rng.between(-60, 60),
            rng.between(250, 320),
            rng.between(210, 270),
            500,
            c('#a9c3d2'),
            c('#93b0c3'),
            false,
          );
        const high = rng.between(330, 860);
        for (const [x, y, half] of [
          [high - 390, rng.between(230, 280), 270],
          [high + 370, rng.between(220, 270), 280],
          [high, rng.between(120, 160), 360],
        ])
          out += peak(x, y, half, 530, c('#7b8fa6'), c('#5d7089'), true);
        out += roll(rng, 510, 26, c('#6ea678'));
        for (const x of sides(rng, 26, -10, 520))
          out += pine(x, rng.between(520, 548), rng.between(52, 92), c('#3f7f5f'), c('#2b6049'));
        return {
          back: out + roll(rng, 560, 22, c('#86b96c')),
          front: sides(rng, 8, 20, 300)
            .sort()
            .map((x) => pine(x, rng.between(690, 770), rng.between(190, 270), c('#2f7354'), c('#1e533d')))
            .join(''),
        };
      },
    },
    desert: {
      name: 'Desert',
      top: 536,
      draw(rng, c) {
        const mesa = (x, y, w, base, slope, tones) => {
          const cap = (base - y) * 0.5;
          const [l, r] = [x - w / 2, x + w / 2];
          let out = poly(
            [
              [l, y],
              [r, y + 4],
              [r + 6, y + cap],
              [r + slope, base],
              [l - slope, base],
              [l - 5, y + cap],
            ],
            tones[0],
          );
          out += poly(
            [
              [x + w * 0.18, y + 2],
              [r, y + 4],
              [r + 6, y + cap],
              [r + slope, base],
              [x + w * 0.3, base],
              [x + w * 0.14, y + cap],
            ],
            tones[1],
          );
          for (const t of [0.16, 0.34]) out += box(l - 2, y + (base - y) * t, w * 0.68, 7, tones[2]);
          return out;
        };
        const near = [c('#c9603f'), c('#a5472f'), c('#e08a5c')];
        const far = [c('#dc9a78'), c('#cc8464'), c('#ecb394')];
        const x = rng.between(180, 330);
        let out =
          mesa(x + 330, rng.between(330, 360), 190, 480, 90, far) +
          mesa(x + 640, rng.between(320, 350), 130, 480, 70, far);
        out +=
          mesa(x, rng.between(220, 260), rng.between(170, 240), 510, 110, near) +
          mesa(x + rng.between(660, 780), rng.between(200, 250), rng.between(90, 150), 510, 90, near);
        out += roll(rng, 500, 16, c('#eab36c'));
        const cactus = (cx, base, tall) => {
          const t = tall * 0.13;
          const body = (fill, shift) =>
            `<path d="M${n(cx + shift)} ${n(base)}V${n(base - tall)}M${n(cx + shift)} ${n(base - tall * 0.38)}H${n(cx + shift - tall * 0.27)}V${n(base - tall * 0.7)}M${n(cx + shift)} ${n(base - tall * 0.52)}H${n(cx + shift + tall * 0.25)}V${n(base - tall * 0.86)}" fill="none" stroke="${fill}" stroke-width="${n(t)}" stroke-linecap="round" stroke-linejoin="round"/>`;
          return (
            `<ellipse cx="${n(cx + tall * 0.14)}" cy="${n(base + 2)}" rx="${n(tall * 0.3)}" ry="${n(tall * 0.05)}" fill="${c('#c08648')}"/>` +
            body(c('#2f6f55'), t * 0.22) +
            body(c('#4b9470'), -t * 0.1)
          );
        };
        for (const at of sides(rng, 8, 30, 420)) out += cactus(at, rng.between(530, 560), rng.between(40, 66));
        const front =
          sides(rng, 6, 40, 330)
            .map((at) => cactus(at, rng.between(680, 770), rng.between(130, 210)))
            .join('') +
          sides(rng, 8, 10, 340)
            .map((at) => {
              const y = rng.between(660, 780);
              return shape(
                `M${n(at)} ${n(y)}q-8 -20 -26 -26q14 0 22 8q-2 -14 2 -26q6 12 6 26q8 -10 22 -10q-18 8 -20 28Z`,
                c('#8d9a5b'),
              );
            })
            .join('');
        return { back: out + roll(rng, 560, 18, c('#e09a55')), front };
      },
    },
    city: {
      name: 'City',
      top: 566,
      draw(rng, c, hour) {
        const lamp = hour === 'night' || hour === 'sunset';
        const row = (base, lo, hi, wide, wall, side, lit, more) => {
          let out = '';
          for (let x = -20; x < W + 20;) {
            const w = rng.between(wide * 0.7, wide * 1.4);
            const middle = 1 - Math.abs(x + w / 2 - 600) / 700; // taller toward the center
            const h = lo + (hi - lo) * rng.between(0.3, 1) * (0.35 + 0.65 * middle);
            const y = base - h;
            const tone = wall[Math.floor(rng() * wall.length)];
            const roof = rng();
            if (roof < 0.24)
              out +=
                box(x + w / 2 - 2.5, y - 62, 5, 62, tone) +
                poly(
                  [
                    [x + w * 0.3, y],
                    [x + w / 2, y - 34],
                    [x + w * 0.7, y],
                  ],
                  tone,
                );
            else if (roof < 0.44)
              out += box(x + w * 0.2, y - 24, w * 0.6, 24, tone) + box(x + w * 0.34, y - 42, w * 0.32, 18, tone);
            else if (roof < 0.6 && more)
              out +=
                box(x + w * 0.3, y - 22, 3, 22, side) +
                box(x + w * 0.3 + 25, y - 22, 3, 22, side) +
                box(x + w * 0.3 - 3, y - 52, 34, 32, c('#9a6240')) +
                poly(
                  [
                    [x + w * 0.3 - 6, y - 52],
                    [x + w * 0.3 + 14, y - 68],
                    [x + w * 0.3 + 34, y - 52],
                  ],
                  c('#6f4430'),
                );
            out += box(x, y, w, h, tone) + box(x + w * 0.78, y, w * 0.22, h, side);
            if (more) {
              const cols = Math.max(2, Math.floor((w * 0.72) / 22));
              let on = '';
              let off = '';
              for (let r = 0; r < Math.floor((h - 26) / 28); r++)
                for (let k = 0; k < cols; k++) {
                  const mark = `M${n(x + 8 + (k * (w * 0.72)) / cols)} ${n(y + 16 + r * 28)}h11v15h-11Z`;
                  if (rng() < (lamp ? 0.5 : 0.12)) on += mark;
                  else off += mark;
                }
              out += shape(off, lit[1]) + shape(on, lit[0]);
            }
            x += w + rng.between(0, 6);
          }
          return out;
        };
        let out = row(520, 60, 300, 74, [c('#a9bccb'), c('#b7c7d2')], c('#9cb0c1'), [], false);
        out += row(
          545,
          60,
          350,
          92,
          [c('#d98c62'), c('#e7c08a'), c('#5f87a3'), c('#c46a50'), c('#8a9fae')],
          c('#54647a'),
          lamp ? ['#ffe08a', c('#4b5a70')] : [c('#fff3c4'), c('#3f546c')],
          true,
        );
        out += box(0, 540, W, H - 540, c('#7fb07a')) + shape(`M0 548H${W}V566H0Z`, c('#d9d3c4'));
        const tree = (x, y, r) =>
          box(x - r * 0.1, y - r * 0.7, r * 0.2, r * 0.8, c('#7a5136')) +
          disc(x, y - r * 1.4, r, c('#3f8a5c')) +
          disc(x - r * 0.28, y - r * 1.6, r * 0.66, c('#5aa674'));
        for (const x of sides(rng, 14, 0, 470)) out += tree(x, 566, rng.between(16, 24));
        return {
          back: out + roll(rng, 600, 10, c('#93c083')),
          front: sides(rng, 6, 30, 300)
            .map((x) => tree(x, rng.between(700, 780), rng.between(46, 66)))
            .join(''),
        };
      },
    },
    lake: {
      name: 'Lake',
      top: 572,
      draw(rng, c) {
        let out = roll(rng, 380, 60, c('#9dbfc4')) + roll(rng, 420, 34, c('#6fa08f'));
        for (const x of sides(rng, 44, -10, 640))
          out += pine(x, rng.between(452, 466), rng.between(44, 84), c('#3f7d63'), c('#2c614d'));
        out += box(0, 462, W, 150, c('#5fb0cd')) + box(0, 462, W, 20, c('#3d7f8f'));
        let glint = '';
        for (let i = 0; i < 22; i++)
          glint += `M${n(rng.between(0, 1140))} ${n(rng.between(492, 580))}h${n(rng.between(24, 90))}`;
        out += `<path d="${glint}" stroke="${c('#a9dcea')}" stroke-width="4" stroke-linecap="round"/>`;
        const k = rng() < 0.5 ? 150 : 830;
        const canoe = k === 150 ? 860 : 300;
        out +=
          shape(`M${canoe - 60} 520q60 26 120 0q-8 26 -28 26h-64q-20 0 -28 -26Z`, c('#c8402f')) +
          disc(canoe - 6, 500, 9, c('#5a3a2c')) +
          shape(`M${canoe - 18} 528q0 -22 12 -22q12 0 12 22Z`, c('#ffd23f')) +
          `<path d="M${canoe + 26} 488L${canoe + 2} 548" stroke="${c('#e9c48a')}" stroke-width="5" stroke-linecap="round"/>`;
        out += roll(rng, 596, 16, c('#7fb36c'));
        // a cabin on the near bank
        const y = 598;
        out +=
          box(k + 146, y - 150, 22, 60, c('#8d8f93')) +
          shape(
            `M${k + 157} ${y - 160}q-16 -20 2 -38q18 -18 0 -40`,
            'none',
            ` stroke="${c('#eef1f0')}" stroke-width="10" stroke-linecap="round" opacity=".75"`,
          );
        out +=
          box(k, y - 78, 190, 88, c('#a5653c')) +
          [0, 1, 2, 3].map((i) => box(k, y - 62 + i * 20, 190, 4, c('#824b2b'))).join('') +
          poly(
            [
              [k - 22, y - 74],
              [k + 36, y - 136],
              [k + 154, y - 136],
              [k + 212, y - 74],
            ],
            c('#3d5f58'),
          ) +
          box(k + 26, y - 52, 38, 32, '#ffe08a') +
          box(k + 118, y - 56, 34, 66, c('#5a3322'));
        return {
          back: out,
          front: sides(rng, 8, 0, 270)
            .map((x) => pine(x, rng.between(720, 800), rng.between(210, 300), c('#2f7356'), c('#1e533e')))
            .join(''),
        };
      },
    },
    farm: {
      name: 'Farmland',
      top: 520,
      draw(rng, c, hour, way) {
        let out = roll(rng, 440, 30, c('#a9c99a')) + roll(rng, 476, 26, c('#e5c364'));
        // crop rows that meet far away, with another crop on each side of the road
        const rows = (x) => {
          let d = '';
          for (let i = -20; i <= 20; i++) d += `M${n(x + i * 14)} 500L${n(x + i * 84)} ${H}`;
          return d;
        };
        const field = (x, fill, line, edge) => {
          const id = `f${x}-${Math.floor(rng() * 1e8).toString(36)}`;
          return (
            `<clipPath id="${id}">` +
            `<path d="M0 ${H}V524C360 498 800 532 ${W} 508${edge}Z"/></clipPath>` +
            `<g clip-path="url(#${id})">` +
            box(0, 490, W, H - 490, fill) +
            `<path d="${rows(x)}" stroke="${line}" stroke-width="9"/></g>`
          );
        };
        let along = ''; // the left field stops at the road
        for (let y = 522; y <= H + 20; y += 14) along += `L${n(way.middle(y))} ${y}`;
        out += field(900, c('#e9c25c'), c('#d3a53f'), `V${H}`);
        out += field(300, c('#9cc06a'), c('#7fa852'), '').replace(
          `C360 498 800 532 ${W} 508Z`,
          `C200 509 400 506 ${n(way.middle(522))} 516${along}Z`,
        );
        const k = rng() < 0.5 ? 120 : 800;
        const y = 540;
        // silo, then barn
        out +=
          box(k + 212, y - 170, 58, 176, c('#d8dcd9')) +
          box(k + 250, y - 170, 20, 176, c('#b3bab9')) +
          shape(`M${k + 212} ${y - 170}a29 29 0 0 1 58 0Z`, c('#8b979c'));
        out +=
          poly(
            [
              [k, y],
              [k, y - 84],
              [k + 26, y - 124],
              [k + 92, y - 152],
              [k + 158, y - 124],
              [k + 184, y - 84],
              [k + 184, y],
            ],
            c('#b53a2c'),
          ) +
          shape(
            `M${k - 10} ${y - 80}L${k + 20} ${y - 128}L${k + 92} ${y - 160}L${k + 164} ${y - 128}L${k + 194} ${y - 80}`,
            'none',
            ` stroke="${c('#5b3230')}" stroke-width="12" stroke-linejoin="round"`,
          );
        out +=
          box(k + 60, y - 66, 64, 66, c('#fff6e6')) +
          box(k + 66, y - 60, 52, 60, c('#8f2c22')) +
          `<path d="M${k + 66} ${y - 60}l52 60m0 -60l-52 60" stroke="${c('#fff6e6')}" stroke-width="6"/>` +
          box(k + 80, y - 116, 24, 26, c('#fff6e6'));
        const fence = (side) => {
          let d = '';
          for (let i = 0; i < 6; i++) {
            const x = side < 0 ? 20 + i * 62 : W - 20 - i * 62;
            d += box(x - 6, 688 - i * 11, 12, 62 - i * 5, c('#fbf6ea'));
          }
          const [a, b] = side < 0 ? [0, 336] : [W, W - 336];
          return (
            d +
            poly(
              [
                [a, 700],
                [b, 642],
                [b, 650],
                [a, 712],
              ],
              c('#fbf6ea'),
            ) +
            poly(
              [
                [a, 726],
                [b, 660],
                [b, 668],
                [a, 738],
              ],
              c('#fbf6ea'),
            )
          );
        };
        return { back: out, front: fence(-1) + fence(1) };
      },
    },
  };

  /** Seen from behind, on the right side of the road. */
  function car(kind, x, y, w, paint, c, hour) {
    if (kind === 'none') return '';
    const night = hour === 'night';
    const u = w / 100; // drawn 100 wide, standing on y
    const P = c(paint);
    const D = c(mix(paint, '#1d1f26', 0.28));
    const glass = c('#bfe0ea');
    const dark = c('#2a2d35');
    const chrome = c('#e6e8e6');
    const lights = (at, h) =>
      `<rect x="5" y="${at}" width="11" height="${h}" rx="3" fill="#ff4a3a"/>` +
      `<rect x="84" y="${at}" width="11" height="${h}" rx="3" fill="#ff4a3a"/>` +
      (night
        ? `<circle cx="10" cy="${at + h / 2}" r="15" fill="#ff5a3c" opacity=".3"/>` +
          `<circle cx="90" cy="${at + h / 2}" r="15" fill="#ff5a3c" opacity=".3"/>`
        : '');
    const base =
      `<ellipse cx="54" cy="1" rx="58" ry="7" fill="#12151d" opacity=".35"/>` +
      `<rect x="8" y="-18" width="16" height="19" rx="4" fill="${dark}"/>` +
      `<rect x="76" y="-18" width="16" height="19" rx="4" fill="${dark}"/>`;
    const plate = (at) => `<rect x="39" y="${at}" width="22" height="9" rx="1.5" fill="${c('#ffe08a')}"/>`;
    const bumper = `<rect x="2" y="-20" width="96" height="8" rx="4" fill="${chrome}"/>`;
    const body = {
      wagon:
        `<rect x="14" y="-94" width="34" height="13" rx="3" fill="${c('#8a5436')}"/>` +
        `<rect x="50" y="-90" width="32" height="9" rx="3" fill="${c('#c8402f')}"/>` +
        `<rect x="12" y="-82" width="76" height="4" rx="2" fill="${dark}"/>` +
        `<path d="M16 -78H84Q90 -62 94 -48H6Q10 -62 16 -78Z" fill="${P}"/>` +
        `<path d="M21 -72H79L84 -50H16Z" fill="${glass}"/>` +
        `<rect x="3" y="-50" width="94" height="34" rx="7" fill="${P}"/>` +
        `<rect x="3" y="-34" width="94" height="10" fill="${c('#a8703f')}"/>` +
        lights(-46, 11) +
        plate(-45) +
        bumper,
      camper:
        `<rect x="22" y="-128" width="56" height="9" rx="4.5" fill="${c('#ffd23f')}"/>` +
        `<rect x="26" y="-119" width="4" height="7" fill="${dark}"/>` +
        `<rect x="70" y="-119" width="4" height="7" fill="${dark}"/>` +
        `<path d="M6 -16V-92Q6 -112 26 -112H74Q94 -112 94 -92V-16Z" fill="${c('#fdf6e6')}"/>` +
        `<path d="M6 -16V-58Q50 -40 94 -58V-16Z" fill="${P}"/>` +
        `<rect x="18" y="-102" width="64" height="34" rx="7" fill="${glass}"/>` +
        `<path d="M18 -102h14v34h-14ZM82 -102h-14v34h14Z" fill="${c('#f4b9a0')}"/>` +
        lights(-46, 13) +
        plate(-36) +
        bumper,
      pickup:
        `<path d="M20 -84H80L87 -52H13Z" fill="${P}"/>` +
        `<path d="M25 -79H75L79 -56H21Z" fill="${glass}"/>` +
        `<rect x="24" y="-66" width="26" height="16" rx="2" fill="${c('#e0a95e')}"/>` +
        `<rect x="52" y="-72" width="24" height="22" rx="2" fill="${c('#4b8f6f')}"/>` +
        `<rect x="3" y="-54" width="94" height="38" rx="5" fill="${P}"/>` +
        `<rect x="18" y="-48" width="64" height="22" rx="3" fill="${D}"/>` +
        lights(-48, 18) +
        plate(-42) +
        bumper,
    }[kind];
    return `<g transform="translate(${n(x - w / 2)} ${n(y)}) scale(${n(u * 100) / 100})">${base}${body}</g>`;
  }

  /** The view: sky, country, road and car. */
  function view(s, withCar) {
    const hour = HOURS[s.hour];
    const rng = random(`${s.place.toLowerCase()}|${s.scene}|${s.turn}`);
    const c = (hex) => mix(hex, hour.tint[0], hour.tint[1]);
    const id = `sky-${s.hour}`;
    const sunX = rng.between(420, 780);
    let sky =
      `<defs>` +
      `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="${hour.sky[0]}"/>` +
      `<stop offset=".62" stop-color="${hour.sky[1]}"/></linearGradient></defs>` +
      `<rect width="${W}" height="${H}" fill="url(#${id})"/>`;
    if (s.hour === 'night') {
      let stars = '';
      const own = random(`stars ${s.place}`);
      for (let i = 0; i < 90; i++) {
        const r = own.between(1, 2.8);
        stars += `M${n(own.between(0, W))} ${n(own.between(0, 400))}m${n(-r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0Z`;
      }
      sky += shape(stars, '#ffffff', ' opacity=".8"');
    }
    sky +=
      disc(sunX, hour.sunY, hour.r * 1.5, hour.sun).replace('/>', ' opacity=".25"/>') +
      disc(sunX, hour.sunY, hour.r, hour.sun);
    if (s.hour !== 'night')
      for (const [x, y, k] of [
        [rng.between(60, 260), rng.between(110, 170), 1],
        [rng.between(840, 1010), rng.between(170, 230), 0.8],
      ])
        sky += `<path transform="translate(${n(x)} ${n(y)}) scale(${k})" d="M0 0a16 16 0 0 1 22 -22a34 34 0 0 1 62 -8a26 26 0 0 1 40 12a18 18 0 0 1 24 18Z" fill="${mix('#ffffff', hour.sky[1], 0.25)}"/>`;
    const way = road(rng, SCENES[s.scene].top, c);
    const land = SCENES[s.scene].draw(rng, c, s.hour, way);
    let on = '';
    if (withCar) {
      const y = 692;
      const half = way.wide(y);
      const paint = ['#e2583e', '#2f8f9d', '#f0a93b', '#4f8f63', '#5a78b8'][
        Math.floor(random(`paint ${s.place}`)() * 5)
      ];
      on = car(s.car, way.middle(y) + half * 0.5, y, half * 0.78, paint, c, s.hour);
    }
    return sky + land.back + way.art + land.front + on;
  }

  // ---- letters ----
  /** One line of text the letters can draw, cut to a length. */
  const drawable = (text, most) =>
    lettering
      .drawable(String(text == null ? '' : text).replace(/\s+/g, ' '))
      .replace(/ +/g, ' ')
      .trim()
      .slice(0, most)
      .trim();
  /** How wide a line is, with "apart" added after each letter. */
  const measure = (text, apart = 0) => lettering.measure(text) + [...text].length * apart;
  /** A line centered on x. "bow" lifts the middle, "apart" spaces the letters, "tall" stretches them. */
  function write(text, x, y, size, { bow = 0, apart = 0, tall = 1 } = {}) {
    const wide = measure(text, apart);
    let at = apart / 2;
    let out = '';
    for (const ch of text) {
      const t = wide ? (at + letters[ch][0] / 2) / wide - 0.5 : 0; // the middle of the word rides higher
      if (letters[ch][1])
        out += `<path transform="translate(${at} ${Math.round(-bow * (1 - 4 * t * t))})" d="${letters[ch][1]}"/>`;
      at += letters[ch][0] + apart;
    }
    const k = n(size * 10) / 10000;
    return (
      `<g transform="translate(${n(x - (wide * size) / 2000)} ${n(y)}) scale(${k}${tall === 1 ? '' : ` ${n(size * tall * 10) / 10000}`})">` +
      out +
      `</g>`
    );
  }
  /** One, two or three lines, whichever lets the letters be largest. */
  function fit(text, w, h, step, apart = 0) {
    const words = text.split(' ');
    let best = { size: 0, lines: [text] };
    const tries = [[text]];
    for (let i = 1; i < words.length; i++) {
      tries.push([words.slice(0, i).join(' '), words.slice(i).join(' ')]);
      for (let k = i + 1; k < words.length; k++)
        tries.push([words.slice(0, i).join(' '), words.slice(i, k).join(' '), words.slice(k).join(' ')]);
    }
    for (const lines of tries) {
      const size = Math.min(
        (w * 1000) / Math.max(...lines.map((line) => measure(line, apart))),
        h / (0.72 + (lines.length - 1) * step),
      );
      if (size > best.size) best = { size, lines };
    }
    return best;
  }

  function clean(raw) {
    const s = raw || {};
    const turn = Math.round(Number(s.turn));
    return {
      place: drawable(s.place, 28) || 'Somewhere',
      above: s.above == null ? 'Greetings from' : drawable(s.above, 32),
      below: drawable(s.below, 40),
      look: own(LOOKS, s.look, 'letters'),
      scene: own(SCENES, s.scene, 'coast'),
      hour: own(HOURS, s.hour, 'day'),
      car: own(CARS, s.car, 'wagon'),
      turn: Number.isFinite(turn) ? Math.min(99, Math.max(0, turn)) : 0,
    };
  }

  /** Settings in, SVG string out. Six by four inches at any size. */
  function render(raw) {
    const s = clean(raw);
    const hour = HOURS[s.hour];
    const big = drawable(s.place.toUpperCase(), 28) || s.place;
    let art;
    if (s.look === 'letters') {
      const [step, apart] = [0.88, 55];
      const [roof, floor] = [s.above ? 156 : 76, s.below ? 650 : 716];
      const { size, lines } = fit(big, 1000, floor - roof - 30, step, apart);
      const alone = lines.length === 1;
      const stretch = alone ? Math.min(1.35, (floor - roof - 60) / (0.8 * size)) : 1; // one long word grows taller
      const bow = alone ? 90 : 0;
      const tall = size * stretch * (0.72 + (lines.length - 1) * step);
      const top = (roof + floor - tall + (bow * size * stretch) / 1000) / 2;
      const word = lines
        .map((line, i) =>
          write(line, 600, top + size * (0.72 * stretch + i * step), size, { bow, apart, tall: stretch }),
        )
        .join('');
      const k = 1000 / size; // letter units in one unit of the card
      const line = (color, width) =>
        `fill="${color}" stroke="${color}" stroke-width="${n(width * k)}" stroke-linejoin="round"`;
      const grow = Math.max(8, size * 0.05);
      let rays = '';
      for (let i = 0; i < 24; i++) {
        const a = ((i * 15 - 3.75) * Math.PI) / 180;
        const b = a + (7.5 * Math.PI) / 180;
        rays += `M600 420L${n(600 + 1300 * Math.cos(a))} ${n(420 + 1300 * Math.sin(a))}L${n(600 + 1300 * Math.cos(b))} ${n(420 + 1300 * Math.sin(b))}Z`;
      }
      let deep = '';
      for (let i = 14; i > 0; i--) deep += `<use href="#word" transform="translate(${n(i * 1.1)} ${n(i * 1.3)})"/>`;
      const edge = top - (bow * size * stretch) / 1000;
      art =
        `<defs>` +
        `<g id="word">` +
        word +
        `</g>` +
        `<mask id="cut" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">` +
        `<g ${line('#fff', grow)}>` +
        `<use href="#word"/></g></mask></defs>` +
        `<rect width="${W}" height="${H}" fill="${hour.rays[0]}"/>${shape(rays, hour.rays[1])}` +
        `<g ${line(hour.deep, grow + 22)}>${deep}</g><g ${line(hour.edge, grow + 20)}><use href="#word"/></g>` +
        `<g mask="url(#cut)">` +
        `<svg x="60" y="${n(edge - 40)}" width="1080" height="${n(top + tall - edge + 80)}" viewBox="0 ${alone ? 90 : 170} ${W} ${alone ? 660 : 590}" preserveAspectRatio="none">` +
        view(s, false) +
        `</svg></g>`;
      if (s.above) {
        const fits = Math.min(74, (900 * 1000) / measure(s.above));
        art += `<g fill="${hour.word}">${write(s.above, 600, Math.max(118, edge - 54), fits)}</g>`;
      }
      if (s.below) {
        const fits = Math.min(48, (900 * 1000) / measure(s.below));
        art += `<g fill="${hour.word}">${write(s.below, 600, Math.min(730, top + tall + 88), fits)}</g>`;
      }
    } else {
      const { size, lines } = fit(s.place, 1000, 190, 0.98);
      const shadow = (parts, wide) =>
        `<g fill="${hour.deep}" stroke="${hour.deep}" stroke-width="${n(wide)}" stroke-linejoin="round">` +
        parts +
        `</g>` +
        `<g fill="${hour.edge}">` +
        parts +
        `</g>`;
      const top = s.above ? 140 : 84;
      const small = s.above ? write(s.above, 600, 108, Math.min(50, (900 * 1000) / measure(s.above))) : '';
      art =
        view(s, true) +
        shadow(small, 150) +
        shadow(lines.map((line, i) => write(line, 600, top + size * (0.74 + i * 0.98), size)).join(''), 11000 / size);
      if (s.below) {
        const fits = Math.min(40, (900 * 1000) / measure(s.below));
        const half = (measure(s.below) * fits) / 2000 + 30;
        art +=
          box(600 - half, 708, half * 2, 56, hour.edge).replace('/>', ' rx="6"/>') +
          `<g fill="${s.hour === 'night' ? hour.deep : hour.word}">` +
          write(s.below, 600, 736 + fits * 0.33, fits) +
          `</g>`;
      }
    }
    const m = 26; // a pale edge, as printed postcards have
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="1800" height="1200">` +
      `<rect width="${W}" height="${H}" fill="#fffdf6"/>` +
      `<svg x="${m}" y="${m}" width="${W - m * 2}" height="${H - m * 2}" viewBox="${m} ${m} ${W - m * 2} ${H - m * 2}">` +
      art +
      `</svg></svg>`
    );
  }

  const KEYS = ['place', 'above', 'below', 'look', 'scene', 'hour', 'car', 'turn'];
  const toHash = (raw) => {
    const s = clean(raw);
    return '#' + KEYS.map((k) => `${k}=${encodeURIComponent(s[k])}`).join('&');
  };
  const fromHash = (text) => clean(Object.fromEntries(new URLSearchParams(String(text).replace(/^#/, ''))));

  const api = { HOURS, LOOKS, CARS, SCENES, clean, missing, fit, measure, render, toHash, fromHash };
  if (node) module.exports = api;
  else root.RoadTripCards = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
