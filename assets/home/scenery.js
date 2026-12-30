/* What a typed word does on the front page: one small thing happens in the view outside, then the view is quiet again.
   An apple shows up in the sky, "go for a run" sends a runner across the water, "happy" makes the sun smile.
   Any other word crosses the sky behind a small plane. The office itself never changes.
   assets/home/home.js owns the sea and calls draw(). To add a word, add a line to WORDS and, if it needs one, a picture. */
(function (root) {
  'use strict';
  const SEA = 372; // the horizon, in the picture's own units
  const SKY = 232; // the middle of the open sky
  const TAU = Math.PI * 2;

  // ---- pictures: [color, path] fills a shape, [color, path, width] draws a line. Each is about 100 units tall. ----
  const PICTURES = {
    apple: [
      [
        '#cf4a3c',
        'M0 -22C-14 -34 -42 -28 -42 4C-42 32 -22 48 -9 46C-4 45 -3 43 0 43C3 43 4 45 9 46C22 48 42 32 42 4C42 -28 14 -34 0 -22Z',
      ],
      ['#e27a64', 'M-30 -6C-30 -17 -24 -22 -17 -22C-24 -16 -26 -8 -26 2C-26 6 -30 4 -30 -6Z'],
      ['#6d4c3a', 'M0 -21C-1 -31 2 -39 7 -45', 5],
      ['#5f9f5c', 'M5 -31C9 -47 24 -49 34 -45C31 -32 18 -25 5 -31Z'],
    ],
    pear: [
      [
        '#c3c457',
        'M0 -36C14 -36 16 -22 18 -12C21 2 36 8 36 26C36 42 20 48 0 48C-20 48 -36 42 -36 26C-36 8 -21 2 -18 -12C-16 -22 -14 -36 0 -36Z',
      ],
      ['#dfe08a', 'M-24 14C-18 8 -13 2 -11 -8C-6 6 -16 16 -22 28C-28 26 -28 20 -24 14Z'],
      ['#6d4c3a', 'M0 -35C0 -42 3 -47 7 -50', 5],
    ],
    pineapple: [
      ['#dfa33a', 'M0 -14C22 -14 30 2 30 18C30 38 18 49 0 49C-18 49 -30 38 -30 18C-30 2 -22 -14 0 -14Z'],
      [
        '#b97a2a',
        'M-26 4L14 46M-29 24L-4 48M-14 -10L28 30M8 -13L30 10M26 4L-14 46M29 24L4 48M14 -10L-28 30M-8 -13L-30 10',
        2.4,
      ],
      [
        '#5f9f5c',
        'M0 -12C-6 -22 -20 -26 -28 -24C-20 -34 -12 -32 -8 -28C-12 -38 -8 -46 0 -52C8 -46 12 -38 8 -28C12 -32 20 -34 28 -24C20 -26 6 -22 0 -12Z',
      ],
    ],
    cherry: [
      ['#5f9f5c', 'M8 -44C18 -52 34 -48 40 -38C28 -32 14 -34 8 -44Z'],
      ['#6d7a45', 'M-20 10C-18 -14 -6 -34 8 -44C12 -24 18 -8 22 12', 4.5],
      ['#c23e42', 'M-20 8C-6 4 4 14 4 27C4 40 -7 48 -20 48C-33 48 -44 39 -44 27C-44 14 -33 4 -20 8Z'],
      ['#a93139', 'M22 10C35 6 45 15 45 28C45 40 35 47 23 47C11 47 2 40 2 28C2 15 10 6 22 10Z'],
      ['#e58b85', 'M-34 20C-32 15 -28 13 -24 13C-28 17 -30 21 -30 26C-33 26 -35 24 -34 20Z'],
    ],
    lemon: [
      [
        '#e8c93f',
        'M-48 6C-42 4 -40 0 -36 -8C-28 -24 -14 -30 0 -30C16 -30 30 -22 37 -8C40 -1 43 1 48 4C44 10 42 12 38 20C30 34 16 40 0 40C-16 40 -29 32 -36 18C-40 12 -43 11 -48 6Z',
      ],
      ['#f6e58c', 'M-26 -4C-20 -14 -12 -19 -2 -20C-12 -13 -18 -6 -20 4C-26 6 -29 2 -26 -4Z'],
    ],
    heart: [
      [
        '#d65f6a',
        'M0 44C-28 22 -46 6 -46 -16C-46 -32 -34 -42 -21 -42C-11 -42 -4 -37 0 -28C4 -37 11 -42 21 -42C34 -42 46 -32 46 -16C46 6 28 22 0 44Z',
      ],
      ['#ec9aa0', 'M-34 -14C-34 -24 -28 -30 -20 -31C-27 -25 -28 -18 -27 -8C-32 -6 -34 -9 -34 -14Z'],
    ],
    star: [
      ['#e9bd45', 'M0 -48L14 -16L48 -13L22 10L30 43L0 25L-30 43L-22 10L-48 -13L-14 -16Z'],
      ['#f5dd8e', 'M0 -48L0 25L-30 43L-22 10L-48 -13L-14 -16Z'],
    ],
    flower: [
      [
        '#e08a9b',
        'M0 -14C-16 -26 -14 -48 0 -50C14 -48 16 -26 0 -14ZM8 -8C14 -26 36 -30 43 -18C47 -4 28 8 8 -8ZM8 0C28 -4 40 14 31 26C20 34 2 20 8 0ZM-8 0C-2 20 -20 34 -31 26C-40 14 -28 -4 -8 0ZM-8 -8C-28 8 -47 -4 -43 -18C-36 -30 -14 -26 -8 -8Z',
      ],
      ['#f3cf5f', 'M0 -16A11 11 0 1 1 0 6A11 11 0 1 1 0 -16Z'],
    ],
    tree: [
      ['#7a5a44', 'M-6 14H6V48H-6Z'],
      [
        '#5b9560',
        'M0 -48C18 -48 26 -36 25 -26C38 -24 42 -8 34 0C36 14 22 20 0 20C-22 20 -36 14 -34 0C-42 -8 -38 -24 -25 -26C-26 -36 -18 -48 0 -48Z',
      ],
      [
        '#86b47e',
        'M-2 -42C-14 -41 -20 -34 -18 -23C-30 -21 -34 -10 -28 -3C-22 -14 -10 -16 -8 -26C-7 -33 -5 -38 -2 -42Z',
      ],
    ],
    leaf: [
      ['#5f9f5c', 'M-30 40C-44 2 -14 -42 40 -44C44 8 10 48 -30 40Z'],
      ['#a9cf9a', 'M-38 48C-22 18 -2 -6 24 -28', 4],
    ],
    house: [
      ['#efe2cb', 'M-34 -4H34V46H-34Z'],
      ['#c65b47', 'M-48 0L0 -42L48 0L40 6H-40Z'],
      ['#4c7ca5', 'M-22 10H-6V26H-22Z'],
      ['#7a5a44', 'M8 12H25V46H8Z'],
    ],
    car: [
      [
        '#4c9f99',
        'M-50 26V8C-50 2 -46 0 -40 -2L-30 -4L-20 -22C-18 -26 -15 -27 -10 -27H12C18 -27 21 -25 24 -21L34 -5C44 -4 50 0 50 10V26Z',
      ],
      ['#d7ebea', 'M-22 -5L-13 -20H-2V-5ZM4 -5V-20H13L23 -5Z'],
      ['#33343a', 'M-28 14A12 12 0 1 1 -28 38A12 12 0 1 1 -28 14ZM28 14A12 12 0 1 1 28 38A12 12 0 1 1 28 14Z'],
      ['#e9e6df', 'M-28 21A5 5 0 1 1 -28 31A5 5 0 1 1 -28 21ZM28 21A5 5 0 1 1 28 31A5 5 0 1 1 28 21Z'],
    ],
    book: [
      ['#3f6f97', 'M-50 -26C-32 -34 -14 -33 0 -24C14 -33 32 -34 50 -26V38C32 30 14 31 0 40C-14 31 -32 30 -50 38Z'],
      [
        '#fbf6ea',
        'M-43 -26C-28 -32 -12 -31 -2 -22V32C-12 24 -28 23 -43 29ZM43 -26C28 -32 12 -31 2 -22V32C12 24 28 23 43 29Z',
      ],
      [
        '#b9b2a4',
        'M-35 -14C-26 -17 -17 -16 -10 -12M-35 -2C-26 -5 -17 -4 -10 0M-35 10C-26 7 -17 8 -10 12M35 -14C26 -17 17 -16 10 -12M35 -2C26 -5 17 -4 10 0M35 10C26 7 17 8 10 12',
        2.6,
      ],
    ],
    cup: [
      ['#f6efe2', 'M-34 -8H26V22C26 34 18 40 6 40H-14C-26 40 -34 34 -34 22Z'],
      ['#f6efe2', 'M26 0C42 -4 46 22 24 22', 7],
      ['#8a5b41', 'M-30 -8H22V-2H-30Z'],
      ['#c65b47', 'M-34 14H26V22C26 23 26 23 26 24H-34Z'],
      ['#ffffff', 'M-14 -18C-20 -26 -8 -32 -14 -42M4 -18C-2 -26 10 -32 4 -42', 4],
    ],
    cat: [
      [
        '#6b6470',
        'M-30 -44L-14 -30C-5 -33 5 -33 14 -30L30 -44C34 -30 34 -20 33 -12C40 14 24 34 0 34C-24 34 -40 14 -33 -12C-34 -20 -34 -30 -30 -44Z',
      ],
      ['#e7d48a', 'M-15 -8A6 7 0 1 1 -15 6A6 7 0 1 1 -15 -8ZM15 -8A6 7 0 1 1 15 6A6 7 0 1 1 15 -8Z'],
      ['#33303a', 'M-15 -7A2.2 6 0 1 1 -15 5A2.2 6 0 1 1 -15 -7ZM15 -7A2.2 6 0 1 1 15 5A2.2 6 0 1 1 15 -7Z'],
      ['#eaa3a0', 'M-4 10H4L0 15Z'],
      ['#d8d2da', 'M-12 14L-44 8M-12 18L-44 22M12 14L44 8M12 18L44 22', 1.8],
    ],
    fish: [
      ['#e08a4a', 'M-46 0C-32 -26 4 -32 26 -4L46 -22C42 -8 42 10 46 24L26 6C4 32 -32 26 -46 0Z'],
      ['#f4c08a', 'M-14 -22C-4 -10 -4 10 -14 22C-9 22 -4 21 1 20C8 8 8 -10 0 -21C-5 -22 -9 -23 -14 -22Z'],
      ['#33303a', 'M-29 -8A4 4 0 1 1 -29 0A4 4 0 1 1 -29 -8Z'],
    ],
    butterfly: [
      ['#d98a3d', 'M-2 -8C-14 -40 -46 -44 -46 -20C-46 -4 -30 6 -4 4ZM2 -8C14 -40 46 -44 46 -20C46 -4 30 6 4 4Z'],
      ['#b9652f', 'M-4 4C-30 6 -34 30 -22 36C-10 40 -3 24 -2 10ZM4 4C30 6 34 30 22 36C10 40 3 24 2 10Z'],
      ['#3b3338', 'M0 -14V28M0 -14C-4 -26 -10 -32 -16 -34M0 -14C4 -26 10 -32 16 -34', 4],
    ],
    turtle: [
      [
        '#7fa36a',
        'M-34 14C-46 12 -50 0 -42 -6C-36 -10 -28 -6 -26 2ZM22 26L34 40C24 42 14 36 10 28ZM-14 28L-22 42C-10 42 -2 36 0 28ZM32 14L48 18L34 24Z',
      ],
      ['#557d57', 'M-28 18C-28 -14 -10 -28 6 -28C24 -28 38 -12 38 18C20 32 -10 32 -28 18Z'],
      ['#a7c48c', 'M-2 -16L12 -16L18 -2L10 12H-4L-12 -2Z'],
      ['#2f3a30', 'M-40 -2A2.5 2.5 0 1 1 -40 3A2.5 2.5 0 1 1 -40 -2Z'],
    ],
    bulb: [
      [
        '#f0d27a',
        'M0 -48C20 -48 34 -34 34 -15C34 -1 26 6 20 14C17 18 16 22 16 26H-16C-16 22 -17 18 -20 14C-26 6 -34 -1 -34 -15C-34 -34 -20 -48 0 -48Z',
      ],
      ['#fbf0c4', 'M-22 -14C-22 -27 -13 -36 -2 -37C-10 -30 -14 -22 -13 -8C-19 -6 -22 -9 -22 -14Z'],
      ['#b98b2f', 'M-8 26V2L-13 -8M8 26V2L13 -8M-8 2H8', 3],
      ['#7d8187', 'M-15 29H15V34H-15ZM-13 37H13L9 46H-9Z'],
    ],
    robot: [
      [
        '#8fa6b5',
        'M-34 -24C-34 -30 -30 -33 -24 -33H24C30 -33 34 -30 34 -24V12C34 18 30 21 24 21H-24C-30 21 -34 18 -34 12Z',
      ],
      ['#7d8b95', 'M0 -33V-44', 4],
      ['#c65b47', 'M0 -52A5 5 0 1 1 0 -42A5 5 0 1 1 0 -52Z'],
      ['#263541', 'M-26 -22H26V6H-26Z'],
      ['#bfe3e0', 'M-12 -14A5 5 0 1 1 -12 -4A5 5 0 1 1 -12 -14ZM12 -14A5 5 0 1 1 12 -4A5 5 0 1 1 12 -14Z'],
      ['#a9bcc8', 'M-22 26H22L28 46H-28Z'],
    ],
    ladybug: [
      [
        '#33303a',
        'M-46 4C-46 -12 -36 -20 -24 -18V26C-36 28 -46 20 -46 4ZM-10 28L-16 42M10 30V44M28 24L36 38M-10 -20L-16 -34M10 -22V-36M28 -16L36 -30',
        4,
      ],
      ['#33303a', 'M-46 4C-46 -12 -36 -20 -24 -18V26C-36 28 -46 20 -46 4Z'],
      ['#c9483c', 'M-28 4C-28 -18 -10 -30 10 -30C32 -30 46 -14 46 4C46 22 32 38 10 38C-10 38 -28 26 -28 4Z'],
      ['#33303a', 'M-28 4H46', 3],
      [
        '#33303a',
        'M-4 -18A6 6 0 1 1 -4 -6A6 6 0 1 1 -4 -18ZM22 -20A6 6 0 1 1 22 -8A6 6 0 1 1 22 -20ZM-4 14A6 6 0 1 1 -4 26A6 6 0 1 1 -4 14ZM22 16A6 6 0 1 1 22 28A6 6 0 1 1 22 16Z',
      ],
    ],
    note: [
      ['#5b5f8a', 'M-18 34V-32L34 -44V22', 7],
      ['#5b5f8a', 'M-21 -36L37 -49V-32L-21 -19Z'],
      [
        '#5b5f8a',
        'M-28 24C-18 20 -12 26 -14 34C-17 44 -34 48 -40 40C-44 33 -38 27 -28 24ZM24 12C34 8 40 14 38 22C35 32 18 36 12 28C8 21 14 15 24 12Z',
      ],
    ],
    key: [
      ['#d9a83f', 'M-22 -22A22 22 0 1 1 -22 22A22 22 0 1 1 -22 -22ZM-22 -9A9 9 0 1 0 -22 9A9 9 0 1 0 -22 -9Z'],
      ['#d9a83f', 'M-2 -5H48V17H39V5H31V13H22V5H-2Z'],
    ],
    camera: [
      ['#4f5560', 'M-46 -20H-22L-14 -32H14L22 -20H46V34H-46Z'],
      ['#c65b47', 'M-46 -10H46V-3H-46Z'],
      ['#e6edf0', 'M0 -14A21 21 0 1 1 0 28A21 21 0 1 1 0 -14Z'],
      ['#3f6f97', 'M0 -6A13 13 0 1 1 0 20A13 13 0 1 1 0 -6Z'],
      ['#cfe2ee', 'M-5 0A4 4 0 1 1 -5 8A4 4 0 1 1 -5 0Z'],
    ],
    gift: [
      ['#4c9f99', 'M-38 -8H38V44H-38Z'],
      ['#3b8782', 'M-44 -22H44V-6H-44Z'],
      ['#f0d9a0', 'M-7 -22H7V44H-7Z'],
      ['#d9a83f', 'M0 -22C-14 -44 -34 -42 -30 -30C-27 -22 -12 -21 0 -22C12 -21 27 -22 30 -30C34 -42 14 -44 0 -22Z', 6],
    ],
    crown: [
      ['#dba93c', 'M-42 -24L-20 -2L0 -36L20 -2L42 -24L34 34H-34Z'],
      ['#c65b47', 'M0 8A6 6 0 1 1 0 20A6 6 0 1 1 0 8Z'],
      ['#f0d27a', 'M-35 24H35L34 34H-34Z'],
    ],
    umbrella: [
      [
        '#c65b47',
        'M-46 4C-44 -26 -24 -42 0 -42C24 -42 44 -26 46 4C38 -4 28 -4 20 4C12 -4 8 -4 0 4C-8 -4 -12 -4 -20 4C-28 -4 -38 -4 -46 4Z',
      ],
      ['#e39a83', 'M0 -42C-14 -32 -20 -16 -20 4C-12 -4 -8 -4 0 4Z'],
      ['#6d5a4e', 'M0 2V36C0 48 18 48 18 36', 5],
    ],
    ball: [
      ['#f4efe4', 'M0 -42A42 42 0 1 1 0 42A42 42 0 1 1 0 -42Z'],
      ['#d9695a', 'M0 -42C-16 -34 -26 -18 -26 0C-26 18 -16 34 0 42C-24 42 -42 24 -42 0C-42 -24 -24 -42 0 -42Z'],
      ['#4c7ca5', 'M0 -42C16 -34 26 -18 26 0C26 18 16 34 0 42C24 42 42 24 42 0C42 -24 24 -42 0 -42Z'],
    ],
    pizza: [
      ['#e3b04f', 'M-40 -30C-16 -46 16 -46 40 -30L2 46Z'],
      ['#b9713a', 'M-44 -28C-18 -48 18 -48 44 -28L39 -20C16 -36 -16 -36 -39 -20Z'],
      [
        '#c4473a',
        'M-12 -20A8 8 0 1 1 -12 -4A8 8 0 1 1 -12 -20ZM14 -16A8 8 0 1 1 14 0A8 8 0 1 1 14 -16ZM0 6A7 7 0 1 1 0 20A7 7 0 1 1 0 6Z',
      ],
    ],
    cake: [
      ['#f3e3cf', 'M-38 2H38V42H-38Z'],
      [
        '#d98592',
        'M-38 -4C-38 -10 -34 -12 -28 -12H28C34 -12 38 -10 38 -4V10C32 18 26 18 20 10C14 18 6 18 0 10C-6 18 -14 18 -20 10C-26 18 -32 18 -38 10Z',
      ],
      ['#4c7ca5', 'M-3 -32H3V-12H-3Z'],
      ['#eab243', 'M0 -48C7 -40 5 -34 0 -34C-5 -34 -7 -40 0 -48Z'],
    ],
    pencil: [
      ['#e0ad3c', 'M-26 16L18 -42L36 -28L-8 30Z'],
      ['#f1d7b2', 'M-26 16L-8 30L-34 46Z'],
      ['#33303a', 'M-30 30L-22 37L-34 46Z'],
      ['#d98592', 'M18 -42L24 -50L42 -36L36 -28Z'],
    ],
    trophy: [
      ['#d9a83f', 'M-24 -40H24C24 -8 16 8 5 12V28H18V40H-18V28H-5V12C-16 8 -24 -8 -24 -40Z'],
      ['#d9a83f', 'M-24 -32C-46 -36 -42 -4 -18 -4M24 -32C46 -36 42 -4 18 -4', 5],
      ['#f3d98a', 'M-15 -34H-7C-7 -16 -5 -6 -1 4C-10 -4 -15 -16 -15 -34Z'],
    ],
  };

  // ---- people and animals, drawn from joints so they move like themselves ----
  const oval = (pen, x, y, rx, ry = rx, turn = 0) => {
    pen.beginPath();
    pen.ellipse(x, y, rx, ry, turn, 0, TAU);
    pen.fill();
  };
  function limb(pen, points, width, color) {
    pen.strokeStyle = color;
    pen.lineWidth = width;
    pen.lineCap = 'round';
    pen.lineJoin = 'round';
    pen.beginPath();
    points.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
    pen.stroke();
  }
  const reach = ([x, y], angle, long) => [x + Math.sin(angle) * long, y + Math.cos(angle) * long]; // 0 points down
  /** Someone about 60 units tall, facing right. Feet at 0. stride: how far the legs swing. */
  function person(
    pen,
    e,
    phase,
    { stride = 0.8, bend = 1.35, lean = 0.16, arm = 1.5, shirt = '#d0604c', hop = 3 } = {},
  ) {
    const skin = e.tint('#8d5a40', 0.18);
    const dark = e.tint('#6f452f', 0.18);
    const top = e.tint(shirt, 0.18);
    const shorts = e.tint('#33475f', 0.18);
    const hip = [0, -28 - Math.abs(Math.sin(phase)) * hop];
    const neck = [Math.sin(lean) * 22, hip[1] - Math.cos(lean) * 21];
    const leg = (p, color) => {
      const thigh = Math.sin(p) * stride + lean * 0.5;
      const knee = reach(hip, thigh, 14);
      const foot = reach(knee, thigh - 0.18 - Math.max(0, Math.cos(p)) * bend, 14.5);
      limb(pen, [knee, foot, [foot[0] + 4.5, foot[1] + 0.5]], 4, color);
      limb(pen, [hip, knee], 6.4, shorts);
    };
    const wave = (p, color) => {
      const up = -Math.sin(p) * stride * 0.95 - lean * 0.3;
      const elbow = reach([neck[0], neck[1] + 3], up, 10.5);
      limb(pen, [[neck[0], neck[1] + 3], elbow, reach(elbow, up + arm, 10)], 3.8, color);
    };
    wave(phase, dark);
    leg(phase + Math.PI, dark);
    limb(pen, [hip, [neck[0], neck[1] + 3]], 10, top);
    leg(phase, skin);
    pen.fillStyle = skin;
    oval(pen, neck[0] + 2.6, neck[1] - 7.5, 6, 6.8);
    pen.fillStyle = e.tint('#2c2429', 0.12);
    pen.beginPath();
    pen.ellipse(neck[0] + 1.4, neck[1] - 9.6, 6.8, 6, -0.3, Math.PI * 0.86, TAU * 1.02);
    pen.fill();
    wave(phase + Math.PI, skin);
  }
  function dolphin(pen, e) {
    pen.fillStyle = e.tint('#5c7f96', 0.2);
    pen.beginPath();
    pen.moveTo(47, 5);
    pen.quadraticCurveTo(38, -3, 30, -5);
    pen.quadraticCurveTo(18, -14, 2, -13);
    pen.quadraticCurveTo(-4, -26, -13, -26);
    pen.quadraticCurveTo(-10, -18, -11, -10);
    pen.quadraticCurveTo(-28, -5, -42, 3);
    pen.quadraticCurveTo(-52, -4, -60, -3);
    pen.quadraticCurveTo(-55, 5, -50, 8);
    pen.quadraticCurveTo(-56, 13, -56, 20);
    pen.quadraticCurveTo(-46, 18, -40, 9);
    pen.quadraticCurveTo(-14, 14, 8, 12);
    pen.quadraticCurveTo(4, 22, -4, 25);
    pen.quadraticCurveTo(14, 25, 20, 10);
    pen.quadraticCurveTo(34, 9, 47, 5);
    pen.fill();
    pen.fillStyle = e.tint('#dfe9ea', 0.2);
    pen.beginPath();
    pen.moveTo(44, 6);
    pen.quadraticCurveTo(20, 3, -20, 8);
    pen.quadraticCurveTo(8, 15, 28, 9);
    pen.fill();
    pen.fillStyle = e.tint('#22313c', 0.1);
    oval(pen, 30, 0.5, 1.7);
  }
  /** White water: soft rings that open where something touched the sea. */
  function ring(pen, e, x, y, age, size = 1) {
    if (age < 0 || age > 1.3) return;
    pen.strokeStyle = e.foam;
    pen.globalAlpha *= 0.8 * (1 - age / 1.3);
    pen.lineWidth = 2.4;
    pen.beginPath();
    pen.ellipse(x, y, (5 + age * 26) * size, (1.5 + age * 6) * size, 0, 0, TAU);
    pen.stroke();
    pen.globalAlpha = e.show;
  }
  const at = (pen, x, y, size, act, turn = 0) => {
    pen.save();
    pen.translate(x, y);
    if (turn) pen.rotate(turn);
    pen.scale(size, size);
    act();
    pen.restore();
  };
  /** The same thing upside down in the water, cut into bands that slide. */
  function mirror(pen, e, y, act, deep = 5) {
    for (let i = 0; i < deep; i++) {
      pen.save();
      pen.beginPath();
      pen.rect(e.left, y + 2 + i * 7, e.right - e.left, 5.6);
      pen.clip();
      pen.globalAlpha = e.show * (0.3 - i * 0.05);
      pen.translate(Math.sin(e.t * 1.8 + i) * (1 + i), 0);
      act();
      pen.restore();
    }
  }

  // ---- things that happen. long: seconds. draw(pen, e): e.t is seconds since it began, e.go runs from 0 to 1. ----
  const cross = (e, wide, back) =>
    back ? e.right + wide - (e.right - e.left + wide * 2) * e.go : e.left - wide + (e.right - e.left + wide * 2) * e.go;
  const mover = (speed, wide, still = 0.36) => ({ still, long: (e) => (e.right - e.left + wide * 2) / speed });
  const DECK = 395; // where things on the water travel: far out, so they pass above the prints on the cabinet
  const SIZE = 0.92;
  const ACTS = {
    picture: {
      long: () => 13,
      still: 0.5,
      draw(pen, e) {
        const x = 918 + e.t * 4.5;
        const y = SKY + 4 + Math.sin(e.t * 0.7) * 3;
        const ease = 1 - (1 - Math.min(1, e.t / 1.6)) ** 3;
        pen.fillStyle = e.cloud;
        for (const [dx, dy, r] of [
          [-52, 44, 15],
          [-30, 38, 22],
          [2, 42, 26],
          [34, 38, 21],
          [56, 45, 14],
        ])
          oval(pen, x + dx * (0.7 + ease * 0.3), y + dy, r * ease, r * 0.82 * ease);
        at(pen, x, y - 6 + (1 - ease) * 12, 0.94, () => shape(pen, e, PICTURES[e.what.picture], 0.24));
        pen.fillStyle = e.cloud;
        for (const [dx, dy, r] of [
          [-42, 54, 15],
          [-14, 56, 17],
          [18, 56, 18],
          [46, 54, 13],
        ])
          oval(pen, x + dx, y + dy, r * ease, r * 0.62 * ease);
      },
    },
    plane: {
      still: 0.5,
      long: (e) => (e.right - e.left + 260 + e.text.length * 27) / 118,
      draw(pen, e) {
        const size = 42;
        const font = `700 ${size}px ${e.font}`;
        pen.font = font;
        pen.textBaseline = 'middle';
        pen.textAlign = 'left';
        const letters = [...e.text];
        const widths = letters.map((_, i) => pen.measureText(letters.slice(0, i + 1).join('')).width);
        const wide = widths[widths.length - 1] + 44;
        const whole = wide + 170;
        const nose = e.calm
          ? Math.max(e.left + 40, (e.left + e.right - whole) / 2)
          : e.right + 60 - (e.right - e.left + whole + 90) * e.go;
        const y = 214 + Math.sin(e.t * 0.9) * 5;
        const flag = nose + 150;
        const lift = (x) => (e.calm ? 0 : Math.sin(x * 0.021 + e.t * 4.2) * 3.4 * Math.min(1, x / 120));
        // the rope and the banner
        limb(
          pen,
          [
            [nose + 74, y - 2],
            [flag, y + lift(0) - 27],
            [flag, y + lift(0) + 27],
            [nose + 74, y - 2],
          ],
          1.5,
          e.tint('#5b5f66', 0.2),
        );
        pen.fillStyle = e.tint('#fffaf0', 0.12);
        pen.beginPath();
        pen.moveTo(flag, y + lift(0) - 29);
        for (let x = 0; x <= wide; x += 12) pen.lineTo(flag + x, y + lift(x) - 29);
        pen.lineTo(flag + wide + 16, y + lift(wide) - 29);
        pen.lineTo(flag + wide, y + lift(wide));
        pen.lineTo(flag + wide + 16, y + lift(wide) + 29);
        for (let x = wide; x >= 0; x -= 12) pen.lineTo(flag + x, y + lift(x) + 29);
        pen.fill();
        pen.fillStyle = e.tint('#a63d1c', 0.06);
        pen.font = font;
        letters.forEach((ch, i) => {
          const x = 18 + (i ? widths[i - 1] : 0);
          pen.fillText(ch, flag + x, y + 2 + lift(x + 12));
        });
        // the plane, flying left
        at(pen, nose, y, 1, () => {
          pen.fillStyle = e.tint('#c4553c', 0.14);
          pen.beginPath();
          pen.moveTo(2, -2);
          pen.quadraticCurveTo(6, -13, 26, -14);
          pen.lineTo(44, -13);
          pen.lineTo(74, -5);
          pen.lineTo(82, -22);
          pen.lineTo(92, -22);
          pen.lineTo(88, 2);
          pen.quadraticCurveTo(50, 12, 20, 11);
          pen.quadraticCurveTo(4, 9, 2, -2);
          pen.fill();
          pen.fillStyle = e.tint('#dcebf0', 0.14);
          pen.beginPath();
          pen.moveTo(24, -14);
          pen.quadraticCurveTo(30, -24, 42, -22);
          pen.lineTo(48, -13);
          pen.fill();
          pen.fillStyle = e.tint('#f3e5c8', 0.14);
          pen.beginPath();
          pen.moveTo(24, -1);
          pen.lineTo(50, -1);
          pen.lineTo(64, 8);
          pen.lineTo(34, 8);
          pen.fill();
          pen.beginPath();
          pen.moveTo(76, -3);
          pen.lineTo(96, -3);
          pen.lineTo(94, 2);
          pen.lineTo(78, 2);
          pen.fill();
          pen.globalAlpha = e.show * 0.35;
          pen.fillStyle = e.tint('#5b5f66', 0.2);
          oval(pen, 0, -2, 2.2, 17);
          pen.globalAlpha = e.show;
        });
      },
    },
    runner: {
      ...mover(128, 60),
      draw(pen, e) {
        const x = cross(e, 60);
        const beat = 9.4;
        const phase = e.t * beat;
        const step = Math.PI / beat;
        const pose = () => person(pen, e, phase);
        mirror(pen, e, DECK, () =>
          at(pen, x, DECK + 2, SIZE, () => {
            pen.scale(1, -1);
            pose();
          }),
        );
        for (let i = 0; i < 5; i++) {
          const k = Math.floor(e.t / step) - i;
          const age = e.t - k * step;
          ring(pen, e, x - 128 * age + 6, DECK + 1, age, 0.8);
        }
        at(pen, x, DECK, SIZE, pose);
      },
    },
    walker: {
      ...mover(52, 80),
      draw(pen, e) {
        const x = cross(e, 80);
        const phase = e.t * 5.2;
        const pose = () => {
          person(pen, e, phase, { stride: 0.46, bend: 0.62, lean: 0.03, arm: 0.35, shirt: '#4c7ca5', hop: 1.2 });
          dog(pen, e, 34, phase * 1.7);
          limb(
            pen,
            [
              [8, -30],
              [24, -20],
              [38, -17],
            ],
            1.3,
            e.tint('#5b4a44', 0.2),
          );
        };
        mirror(pen, e, DECK, () =>
          at(pen, x, DECK + 2, SIZE, () => {
            pen.scale(1, -1);
            pose();
          }),
        );
        for (let i = 0; i < 4; i++) {
          const step = Math.PI / 5.2;
          const k = Math.floor(e.t / step) - i;
          const age = e.t - k * step;
          ring(pen, e, x - 52 * age + 4, DECK + 1, age, 0.6);
        }
        at(pen, x, DECK, SIZE, pose);
      },
    },
    rider: {
      ...mover(110, 60),
      draw(pen, e) {
        const x = cross(e, 60);
        const turn = e.t * 6;
        const pose = () => {
          const metal = e.tint('#c4553c', 0.16);
          for (const wx of [-19, 21]) {
            pen.strokeStyle = e.tint('#33303a', 0.16);
            pen.lineWidth = 2.4;
            pen.beginPath();
            pen.arc(wx, -13, 13, 0, TAU);
            pen.stroke();
            for (let i = 0; i < 3; i++)
              limb(
                pen,
                [
                  [wx + Math.cos(turn + i * 1.05) * 12, -13 + Math.sin(turn + i * 1.05) * 12],
                  [wx - Math.cos(turn + i * 1.05) * 12, -13 - Math.sin(turn + i * 1.05) * 12],
                ],
                0.7,
                e.tint('#d8d8d8', 0.2),
              );
          }
          const seat = [-8, -36];
          const crank = [0, -13];
          const bar = [16, -38];
          limb(pen, [[-19, -13], crank, [15, -33], [-6, -31], [-19, -13]], 2.6, metal);
          limb(pen, [crank, [-7, -34]], 2.6, metal);
          limb(pen, [[21, -13], bar], 2.6, metal);
          const leg = (p, color) => {
            const foot = [Math.cos(p) * 6, -13 + Math.sin(p) * 6];
            const knee = [(seat[0] + foot[0]) / 2 + 9, (seat[1] + foot[1]) / 2 - 4];
            limb(pen, [seat, knee, foot], 4.2, color);
          };
          leg(turn + Math.PI, e.tint('#6f452f', 0.18));
          limb(pen, [seat, [5, -55]], 9, e.tint('#e0ad3c', 0.16));
          leg(turn, e.tint('#8d5a40', 0.18));
          limb(pen, [[5, -54], [11, -44], bar], 3.6, e.tint('#8d5a40', 0.18));
          pen.fillStyle = e.tint('#8d5a40', 0.18);
          oval(pen, 10, -64, 5.8, 6.4);
          pen.fillStyle = e.tint('#33475f', 0.16);
          pen.beginPath();
          pen.ellipse(9.5, -66, 7, 6.4, -0.1, Math.PI, TAU);
          pen.fill();
        };
        mirror(pen, e, DECK, () =>
          at(pen, x, DECK + 2, SIZE, () => {
            pen.scale(1, -1);
            pose();
          }),
        );
        for (let i = 0; i < 4; i++) {
          const age = (e.t % 0.3) + i * 0.3;
          ring(pen, e, x - 110 * age - 14, DECK + 1, age, 0.6);
        }
        at(pen, x, DECK, SIZE, pose);
      },
    },
    swimmer: {
      ...mover(46, 50),
      draw(pen, e) {
        const x = cross(e, 50);
        const y = 399 + Math.sin(e.t * 2) * 1.5;
        const p = e.t * 3.1;
        for (let i = 0; i < 6; i++) {
          pen.globalAlpha = e.show * (0.7 - i * 0.1);
          limb(
            pen,
            [
              [x - 34 - i * 15, y + 3 + i * 0.8],
              [x - 26 - i * 15, y + 1 + i * 0.8],
            ],
            3,
            e.foam,
          );
        }
        pen.globalAlpha = e.show;
        const arm = (q, color) => {
          const s = Math.sin(q);
          if (s > -0.1)
            limb(
              pen,
              [
                [x + 2, y - 2],
                [x + 2 + Math.cos(q) * 12, y - 4 - s * 13],
                [x + 6 + Math.cos(q) * 24, y - s * 15],
              ],
              4.4,
              color,
            );
        };
        arm(p + Math.PI, e.tint('#6f452f', 0.18));
        limb(
          pen,
          [
            [x - 24, y + 1],
            [x + 4, y - 2],
          ],
          7,
          e.tint('#d0604c', 0.18),
        );
        pen.fillStyle = e.tint('#e8c93f', 0.14);
        oval(pen, x + 13, y - 5, 7);
        pen.fillStyle = e.tint('#8d5a40', 0.18);
        oval(pen, x + 15, y - 2.6, 5, 4);
        arm(p, e.tint('#8d5a40', 0.18));
        pen.globalAlpha = e.show * 0.8;
        limb(
          pen,
          [
            [x - 30, y + 5],
            [x - 8, y + 4],
            [x + 24, y + 6],
          ],
          3,
          e.foam,
        );
        pen.globalAlpha = e.show;
      },
    },
    surfer: {
      ...mover(92, 170),
      draw(pen, e) {
        const x = cross(e, 170);
        const y = DECK + 2;
        pen.fillStyle = e.tint('#5aa9bf', 0.3); // a long, low wave that carries the board
        pen.beginPath();
        pen.moveTo(x - 210, y + 14);
        pen.bezierCurveTo(x - 120, y + 8, x - 70, y - 36, x - 10, y - 32);
        pen.bezierCurveTo(x + 30, y - 28, x + 50, y + 8, x + 130, y + 14);
        pen.fill();
        pen.globalAlpha = e.show * 0.9;
        limb(
          pen,
          [
            [x - 118, y - 2],
            [x - 78, y - 20],
            [x - 44, y - 30],
            [x - 14, y - 33],
          ],
          4.5,
          e.foam,
        );
        pen.globalAlpha = e.show;
        for (let i = 0; i < 5; i++) {
          pen.fillStyle = e.foam;
          oval(pen, x - 40 - i * 17, y - 22 + i * 7 + Math.sin(e.t * 5 + i) * 2, 5 - i * 0.5);
        }
        at(
          pen,
          x + 14,
          y - 20,
          1,
          () => {
            pen.fillStyle = e.tint('#f3cf5f', 0.14);
            oval(pen, 2, 1, 29, 3.4);
            const s = Math.sin(e.t * 2.2) * 2;
            const skin = e.tint('#8d5a40', 0.18);
            limb(
              pen,
              [
                [-13, -1],
                [-10, -13],
                [-2, -19 + s],
              ],
              4.4,
              e.tint('#6f452f', 0.18),
            );
            limb(
              pen,
              [
                [15, -1],
                [13, -13],
                [-2, -19 + s],
              ],
              4.6,
              skin,
            );
            limb(
              pen,
              [
                [-2, -19 + s],
                [5, -37 + s],
              ],
              9,
              e.tint('#3f6f97', 0.16),
            );
            limb(
              pen,
              [
                [4, -35 + s],
                [-10, -36 + s * 2],
                [-20, -42 + s * 2],
              ],
              3.6,
              e.tint('#6f452f', 0.18),
            );
            limb(
              pen,
              [
                [5, -35 + s],
                [17, -32 + s],
                [27, -37 + s],
              ],
              3.6,
              skin,
            );
            pen.fillStyle = skin;
            oval(pen, 9, -46 + s, 5.6, 6.2);
            pen.fillStyle = e.tint('#2c2429', 0.12);
            pen.beginPath();
            pen.ellipse(7.6, -48 + s, 6.2, 5.6, -0.3, Math.PI * 0.8, TAU * 1.02);
            pen.fill();
          },
          Math.sin(e.t * 1.7) * 0.05 + 0.1,
        );
      },
    },
    paddler: {
      ...mover(40, 70),
      draw(pen, e) {
        const x = cross(e, 70);
        const y = 397 + Math.sin(e.t * 1.4) * 1.5;
        const p = Math.sin(e.t * 1.9);
        const skin = e.tint('#8d5a40', 0.18);
        const pose = () => {
          pen.fillStyle = e.tint('#f3e5c8', 0.14);
          oval(pen, 0, 0, 36, 3.6);
          limb(
            pen,
            [
              [-5, -2],
              [-4, -27],
            ],
            4.6,
            skin,
          );
          limb(
            pen,
            [
              [6, -2],
              [2, -27],
            ],
            4.6,
            skin,
          );
          limb(
            pen,
            [
              [-1, -27],
              [2, -48],
            ],
            9.5,
            e.tint('#4c9f99', 0.16),
          );
          limb(
            pen,
            [
              [4 + p * 7, -58],
              [18 - p * 9, 5],
            ],
            2,
            e.tint('#6d4c3a', 0.16),
          );
          limb(
            pen,
            [
              [2, -46],
              [5 + p * 6, -54],
            ],
            3.6,
            skin,
          );
          limb(
            pen,
            [
              [2, -45],
              [11 - p * 1.5, -30],
            ],
            3.6,
            skin,
          );
          pen.fillStyle = skin;
          oval(pen, 4, -57, 5.6, 6.2);
          pen.fillStyle = e.tint('#e6d2a4', 0.14);
          oval(pen, 4, -61, 10.5, 2.2);
          pen.beginPath();
          pen.ellipse(4, -61.5, 5.6, 5.2, 0, Math.PI, TAU);
          pen.fill();
        };
        mirror(pen, e, y, () =>
          at(pen, x, y + 2, 1, () => {
            pen.scale(1, -1);
            pose();
          }),
        );
        at(pen, x, y, 1, pose);
        ring(pen, e, x + 24, y + 5, (e.t * 0.6) % 1.3, 0.7);
      },
    },
    dolphins: {
      long: () => 9.5,
      still: 0.17,
      draw(pen, e) {
        for (let i = 0; i < 6; i++) {
          const start = [0.3, 0.75, 3.1, 3.6, 6, 6.5][i];
          const t = (e.t - start) / 1.7;
          const from = e.middle - 330 + i * 92;
          const y = 402;
          if (t > 0 && t < 1) {
            pen.save();
            pen.beginPath();
            pen.rect(e.left, 0, e.right - e.left, y + 2);
            pen.clip();
            at(
              pen,
              from + t * 150,
              y + 24 - Math.sin(t * Math.PI) * 100,
              i % 2 ? 0.72 : 0.86,
              () => dolphin(pen, e),
              -0.95 + t * 1.95,
            );
            pen.restore();
          }
          ring(pen, e, from + 6, y, (t - 0.08) * 1.7, 1.2);
          ring(pen, e, from + 146, y, (t - 0.9) * 1.7, 1.5);
        }
      },
    },
    whale: {
      long: () => 13,
      still: 0.24,
      draw(pen, e) {
        const x = e.middle - 130 + e.t * 11;
        const y = 408;
        const up = Math.sin(Math.min(1, e.t / 6.5) * Math.PI);
        const body = e.tint('#3d5266', 0.2);
        pen.save();
        pen.beginPath();
        pen.rect(e.left, 0, e.right - e.left, y + 2 + Math.sin(e.t * 1.5));
        pen.clip();
        if (e.t < 6.5) {
          pen.fillStyle = body;
          pen.beginPath();
          pen.ellipse(x, y + 44 - up * 34, 96, 38, 0.04, 0, TAU);
          pen.fill();
          pen.beginPath();
          pen.moveTo(x - 52, y + 12 - up * 34);
          pen.lineTo(x - 66, y + 1 - up * 34);
          pen.lineTo(x - 72, y + 20 - up * 34);
          pen.fill();
          const puff = e.t - 1.4;
          if (puff > 0 && puff < 3) {
            pen.fillStyle = e.foam;
            pen.globalAlpha = e.show * 0.75 * (1 - puff / 3);
            for (let i = 0; i < 9; i++)
              oval(
                pen,
                x + 46 + (i - 4) * 3.4 * Math.min(1, puff * 1.4),
                y - 30 - Math.min(1, puff * 1.8) * (26 + (4 - Math.abs(i - 4)) * 8) + puff * 9,
                5 + puff * 2.2,
              );
            pen.globalAlpha = e.show;
          }
        } else {
          const p = (e.t - 7) / 5;
          if (p > 0 && p < 1) {
            const rise = Math.sin(p * Math.PI) * 60;
            at(
              pen,
              x + 40,
              y + 62 - rise,
              1.25,
              () => {
                pen.fillStyle = body;
                pen.beginPath();
                pen.moveTo(-5, 40);
                pen.quadraticCurveTo(-4, 12, -5, 6);
                pen.quadraticCurveTo(-24, 6, -36, -10);
                pen.quadraticCurveTo(-16, -13, 0, -1);
                pen.quadraticCurveTo(16, -13, 36, -10);
                pen.quadraticCurveTo(24, 6, 5, 6);
                pen.quadraticCurveTo(4, 12, 5, 40);
                pen.fill();
              },
              -0.14 + p * 0.26,
            );
          }
        }
        pen.restore();
        for (const s of [0.6, 1.6, 7.6, 11]) ring(pen, e, x + (s > 7 ? 40 : 0), y + 2, (e.t - s) * 0.6, 3);
      },
    },
    boat: {
      ...mover(48, 70),
      draw(pen, e) {
        const x = cross(e, 70);
        const y = 394 + Math.sin(e.t * 1.3) * 1.6;
        const tip = Math.sin(e.t * 1.1) * 0.035;
        const ship = () => {
          pen.fillStyle = e.tint('#fffaf0', 0.14);
          pen.beginPath();
          pen.moveTo(2, -92);
          pen.quadraticCurveTo(34, -52, 40, -18);
          pen.lineTo(2, -18);
          pen.fill();
          pen.fillStyle = e.tint('#e8a35f', 0.16);
          pen.beginPath();
          pen.moveTo(-3, -80);
          pen.quadraticCurveTo(-26, -46, -30, -18);
          pen.lineTo(-3, -18);
          pen.fill();
          limb(
            pen,
            [
              [0, -96],
              [0, -10],
            ],
            2.6,
            e.tint('#6d4c3a', 0.16),
          );
          pen.fillStyle = e.tint('#33475f', 0.16);
          pen.beginPath();
          pen.moveTo(-42, -13);
          pen.lineTo(50, -13);
          pen.quadraticCurveTo(40, 4, 26, 5);
          pen.lineTo(-28, 5);
          pen.quadraticCurveTo(-40, 2, -42, -13);
          pen.fill();
          pen.fillStyle = e.tint('#fffaf0', 0.14);
          pen.fillRect(-41, -13, 90, 3);
        };
        mirror(
          pen,
          e,
          y + 3,
          () =>
            at(pen, x, y + 6, 1, () => {
              pen.scale(1, -0.9);
              ship();
            }),
          8,
        );
        at(pen, x, y, 1, ship, tip);
        pen.globalAlpha = e.show * 0.8;
        limb(
          pen,
          [
            [x - 58, y + 6],
            [x - 30, y + 5],
            [x + 34, y + 5],
          ],
          2.6,
          e.foam,
        );
        pen.globalAlpha = e.show;
      },
    },
    birds: {
      ...mover(74, 160, 0.42),
      draw(pen, e) {
        const x = cross(e, 160);
        [
          [0, 0],
          [-34, -17],
          [-36, 16],
          [-70, -32],
          [-74, 33],
          [-108, -46],
        ].forEach(([dx, dy], i) => {
          const f = Math.sin(e.t * 5.4 + i * 0.9) * (Math.sin(e.t * 0.7 + i) > -0.5 ? 1 : 0.15);
          const bx = x + dx * 1.2;
          const by = SKY - 8 + dy + Math.sin(e.t * 0.8 + i) * 4;
          pen.fillStyle = e.tint('#fdfbf4', 0.08);
          pen.beginPath();
          pen.moveTo(bx + 12, by);
          pen.quadraticCurveTo(bx, by - 5, bx - 14, by - 1);
          pen.quadraticCurveTo(bx, by + 5, bx + 12, by);
          pen.fill();
          pen.beginPath();
          pen.moveTo(bx + 5, by - 1);
          pen.quadraticCurveTo(bx - 1, by - 13 * f - 4, bx - 13, by - 19 * f - 2);
          pen.quadraticCurveTo(bx - 9, by - 6 * f, bx - 5, by);
          pen.fill();
          pen.fillStyle = e.tint('#8f9aa3', 0.14);
          pen.beginPath();
          pen.moveTo(bx - 13, by - 19 * f - 2);
          pen.lineTo(bx - 9, by - 13 * f - 3);
          pen.lineTo(bx - 10, by - 9 * f - 1);
          pen.fill();
        });
      },
    },
    balloon: {
      long: () => 20,
      still: 0.5,
      draw(pen, e) {
        at(pen, 930 + Math.sin(e.t * 0.3) * 16, 330 - e.t * 9.5, 1, () => {
          const colors = ['#c65b47', '#f3e5c8', '#4c7ca5', '#f3e5c8', '#c65b47'];
          pen.save();
          pen.beginPath();
          pen.moveTo(0, -62);
          pen.bezierCurveTo(48, -62, 50, -8, 12, 22);
          pen.lineTo(-12, 22);
          pen.bezierCurveTo(-50, -8, -48, -62, 0, -62);
          pen.clip();
          colors.forEach((c, i) => {
            pen.fillStyle = e.tint(c, 0.2);
            pen.fillRect(-42 + i * 17, -64, 17.5, 90);
          });
          pen.restore();
          limb(
            pen,
            [
              [-9, 22],
              [-7, 36],
            ],
            1.3,
            e.tint('#6d4c3a', 0.2),
          );
          limb(
            pen,
            [
              [9, 22],
              [7, 36],
            ],
            1.3,
            e.tint('#6d4c3a', 0.2),
          );
          pen.fillStyle = e.tint('#9a6b48', 0.2);
          pen.fillRect(-9, 35, 18, 13);
        });
      },
    },
    kite: {
      long: () => 14,
      still: 0.5,
      draw(pen, e) {
        const x = 930 + Math.sin(e.t * 0.9) * 40;
        const y = SKY - 14 + Math.sin(e.t * 1.6) * 16;
        const turn = Math.sin(e.t * 1.1) * 0.22;
        pen.strokeStyle = e.tint('#6b6b6b', 0.3);
        pen.lineWidth = 1.1;
        pen.beginPath();
        pen.moveTo(x, y);
        pen.quadraticCurveTo(x - 60, y + 110, 846, 450);
        pen.stroke();
        at(
          pen,
          x,
          y,
          1,
          () => {
            [
              ['#c65b47', 'M0 -44L30 -8L0 -8Z'],
              ['#e9bd45', 'M0 -44L-30 -8L0 -8Z'],
              ['#4c9f99', 'M30 -8L0 40L0 -8Z'],
              ['#4c7ca5', 'M-30 -8L0 40L0 -8Z'],
            ].forEach(([c, d]) => {
              pen.fillStyle = e.tint(c, 0.2);
              pen.fill(new Path2D(d));
            });
            const tail = [];
            for (let i = 0; i < 12; i++) tail.push([Math.sin(e.t * 3 - i * 0.6) * i * 1.1, 40 + i * 5]);
            limb(pen, tail, 2.4, e.tint('#c65b47', 0.2));
          },
          0.35 + turn,
        );
      },
    },
    rainbow: {
      long: () => 13,
      still: 0.5,
      draw(pen, e, from = 0) {
        const t = e.t - from;
        const grow = 1 - (1 - Math.max(0, Math.min(1, t / 3.2))) ** 2;
        pen.save();
        pen.beginPath();
        pen.rect(e.left, 0, e.right - e.left, SEA + 2);
        pen.clip();
        pen.globalAlpha = e.show * 0.55;
        pen.lineWidth = 9.5;
        pen.lineCap = 'butt';
        ['#d9695a', '#e8a35f', '#f0d27a', '#86b47e', '#6fa3c7', '#8a80b5'].forEach((c, i) => {
          pen.strokeStyle = e.tint(c, 0.16);
          pen.beginPath();
          pen.arc(790, 470, 300 - i * 9.2, Math.PI, Math.PI + Math.PI * grow);
          pen.stroke();
        });
        pen.restore();
      },
    },
    rain: {
      long: () => 15,
      still: 0.3,
      draw(pen, e) {
        const some = Math.min(1, e.t / 1.5) * Math.max(0, Math.min(1, (8 - e.t) / 2)); // it rains, then it clears
        if (some > 0) {
          pen.fillStyle = e.tint('#6f8593', 0.4);
          pen.globalAlpha = e.show * some * 0.22;
          pen.fillRect(e.left, 0, e.right - e.left, 600);
          pen.globalAlpha = e.show * some * 0.6;
          pen.strokeStyle = e.tint('#f2fbff', 0.05);
          pen.lineWidth = 1.5;
          pen.beginPath();
          for (let i = 0; i < 90; i++) {
            const x = e.left + ((i * 137.5) % (e.right - e.left + 60));
            const y = 90 + ((i * 71 + e.t * 420) % 480);
            pen.moveTo(x - y * 0.1, y);
            pen.lineTo(x - y * 0.1 - 2.2, y + 19);
          }
          pen.stroke();
          pen.globalAlpha = e.show;
        }
        if (e.t > 6.5) ACTS.rainbow.draw(pen, e, 6.5);
      },
    },
    snow: {
      long: () => 13,
      still: 0.5,
      draw(pen, e) {
        pen.fillStyle = e.tint('#ffffff', 0.03);
        pen.globalAlpha = e.show * 0.9;
        pen.beginPath();
        for (let i = 0; i < 80; i++) {
          const r = 1.5 + (i % 4) * 0.8;
          const x = e.left + ((i * 137.5 + Math.sin(e.t * 0.8 + i) * 16) % (e.right - e.left));
          const y = 80 + ((i * 53 + e.t * (24 + r * 7)) % 440);
          pen.moveTo(x + r, y);
          pen.arc(x, y, r, 0, TAU);
        }
        pen.fill();
        pen.globalAlpha = e.show;
      },
    },
    comet: {
      long: () => 5,
      still: 0.34,
      draw(pen, e) {
        for (const [start, x, y] of [
          [0.6, 1000, 158],
          [2.5, 800, 166],
        ]) {
          const t = (e.t - start) / 1.5;
          if (t < 0 || t > 1) continue;
          const [px, py] = [x - t * 260, y + t * 96];
          const tail = 130 * Math.sin(t * Math.PI);
          const g = pen.createLinearGradient(px, py, px + tail, py - tail * 0.37);
          g.addColorStop(0, 'rgba(255,250,225,.95)');
          g.addColorStop(1, 'rgba(255,250,225,0)');
          pen.strokeStyle = g;
          pen.lineWidth = 3.4;
          pen.lineCap = 'round';
          pen.beginPath();
          pen.moveTo(px, py);
          pen.lineTo(px + tail, py - tail * 0.37);
          pen.stroke();
          pen.fillStyle = '#fffbe6';
          pen.globalAlpha = e.show * Math.sin(t * Math.PI);
          oval(pen, px, py, 3.6);
          pen.globalAlpha = e.show;
        }
      },
    },
    rocket: {
      long: () => 10,
      still: 0.42,
      draw(pen, e) {
        const t = Math.max(0, e.t - 0.6);
        const up = t * t * 5.2;
        const x = 930 + up * 0.12;
        const y = 372 - up;
        pen.fillStyle = e.cloud;
        for (let i = 0; i < 16; i++) {
          const h = (i / 16) * Math.min(up, 330);
          const r =
            (5 + Math.min(9, t * 2) * (0.6 + 0.4 * Math.sin(i * 2.3))) * Math.max(0, 1 - Math.max(0, e.t - 5.5) / 4);
          if (up > 4) oval(pen, 930 + h * 0.12 + Math.sin(i * 1.9) * 2.5, 372 - h, r);
        }
        at(
          pen,
          x,
          y,
          0.8,
          () => {
            pen.fillStyle = e.tint('#f0b04a', 0.06);
            pen.beginPath();
            pen.moveTo(-6, 20);
            pen.lineTo(0, 36 + Math.sin(e.t * 30) * 4);
            pen.lineTo(6, 20);
            pen.fill();
            pen.fillStyle = e.tint('#c4553c', 0.16);
            pen.beginPath();
            pen.moveTo(-9, 4);
            pen.lineTo(-18, 22);
            pen.lineTo(18, 22);
            pen.lineTo(9, 4);
            pen.fill();
            pen.fillStyle = e.tint('#fffaf0', 0.14);
            pen.beginPath();
            pen.moveTo(0, -34);
            pen.quadraticCurveTo(15, -14, 10, 20);
            pen.lineTo(-10, 20);
            pen.quadraticCurveTo(-15, -14, 0, -34);
            pen.fill();
            pen.fillStyle = e.tint('#4c7ca5', 0.16);
            oval(pen, 0, -8, 4.6);
          },
          0.12,
        );
      },
    },
    fireworks: {
      long: () => 11,
      still: 0.2,
      draw(pen, e) {
        [
          [0.3, 930, 210, '#e9bd45'],
          [2, 780, 230, '#d9695a'],
          [3.8, 1010, 190, '#8fc3c0'],
          [5.6, 860, 196, '#f3e5c8'],
          [7.4, 960, 226, '#d98592'],
        ].forEach(([start, x, y, c], n) => {
          const t = e.t - start;
          if (t < 0 || t > 3) return;
          if (t < 0.7) {
            pen.globalAlpha = e.show * 0.8;
            limb(
              pen,
              [
                [x, SEA - (SEA - y) * (t / 0.7)],
                [x, Math.min(SEA, SEA - (SEA - y) * (t / 0.7) + 16)],
              ],
              2,
              c,
            );
            pen.globalAlpha = e.show;
            return;
          }
          const a = t - 0.7;
          const r = 62 * (1 - Math.exp(-a * 2.6));
          pen.globalAlpha = e.show * Math.max(0, 1 - a / 2.2);
          pen.fillStyle = c;
          for (let i = 0; i < 26; i++) {
            const g = (i / 13) * Math.PI + n;
            const k = i % 2 ? 1 : 0.62;
            oval(pen, x + Math.cos(g) * r * k, y + Math.sin(g) * r * k + a * a * 7, 2.5);
          }
          pen.globalAlpha = e.show;
        });
      },
    },
    smile: { long: () => 12, still: 0.5, draw() {} }, // home.js puts the face on the sun
    light: { long: () => 3, still: 0.5, draw() {} }, // home.js moves the sun
  };
  function dog(pen, e, x, phase) {
    const fur = e.tint('#a8703f', 0.18);
    for (const [dx, p] of [
      [-9, 0],
      [-7, Math.PI],
      [9, Math.PI],
      [11, 0],
    ])
      limb(
        pen,
        [
          [x + dx, -13],
          [x + dx + Math.sin(phase + p) * 4, 0],
        ],
        2.8,
        fur,
      );
    limb(
      pen,
      [
        [x - 9, -15],
        [x + 9, -15],
      ],
      8.5,
      fur,
    );
    limb(
      pen,
      [
        [x - 12, -17],
        [x - 19, -24 + Math.sin(phase * 1.5) * 2],
      ],
      2.6,
      fur,
    );
    limb(
      pen,
      [
        [x + 11, -17],
        [x + 15, -24],
      ],
      5,
      fur,
    );
    pen.fillStyle = fur;
    oval(pen, x + 17, -25, 5.2, 4.4);
    oval(pen, x + 22, -23.5, 3.6, 2.5);
    pen.fillStyle = e.tint('#5e3b22', 0.18);
    oval(pen, x + 14, -24, 2.1, 4.5, 0.2);
  }
  const paths = new Map();
  function shape(pen, e, parts, k) {
    for (const [color, d, width] of parts) {
      if (!paths.has(d)) paths.set(d, new Path2D(d));
      if (width) {
        pen.strokeStyle = e.tint(color, k);
        pen.lineWidth = width;
        pen.lineCap = 'round';
        pen.lineJoin = 'round';
        pen.stroke(paths.get(d));
      } else {
        pen.fillStyle = e.tint(color, k);
        pen.fill(paths.get(d));
      }
    }
  }

  // ---- words. The first line that has the word wins, so actions come before things, and things before feelings. ----
  const WORDS = [
    ['walk stroll wander hike dog puppy hound', 'walker', 'Someone is out for a walk with a dog.'],
    ['bike bicycle cycle cyclist pedal ride rider commute', 'rider', 'Someone rides a bike across the water.'],
    ['surf surfer wave', 'surfer', 'A surfer catches a long, low wave.'],
    ['swim swimmer dive', 'swimmer', 'A swimmer goes by at an easy pace.'],
    ['paddle row kayak canoe calm quiet relax breathe slow patience', 'paddler', 'Someone paddles past, in no hurry.'],
    ['jump hop leap dance play game dolphin splash porpoise', 'dolphins', 'Dolphins are playing out there.'],
    ['rocket launch moonshot space blast liftoff astronaut', 'rocket', 'A small rocket goes up, far away.'],
    ['whale', 'whale', 'A whale comes up to say hello.'],
    ['sail sailing boat ship shipping yacht ferry captain voyage explore', 'boat', 'A sailboat crosses the bay.'],
    ['bird fly flying flight gull seagull wing free freedom peace dove', 'birds', 'A few white birds fly over.'],
    ['balloon float lift rise grow', 'balloon', 'A hot air balloon drifts up.'],
    ['kite wind windy breeze', 'kite', 'The wind picks up, and someone has a kite.'],
    ['rainbow hope color colour', 'rainbow', 'A rainbow, for a moment.'],
    ['rain rainy raining storm cry sad blue tired angry', 'rain', 'A little rain. Wait for it.'],
    ['snow snowy winter cold ice skiing christmas', 'snow', 'It never snows here. Today it does.'],
    ['wish shooting comet dream magic', 'comet', 'Look up. A shooting star.'],
    [
      'firework celebrate celebration congratulation congrat party cheer hooray hurray yay wow birthday',
      'fireworks',
      'Someone is celebrating across the bay.',
    ],
    [
      'run runner running ran jog jogging sprint race marathon hurry fast quick speed exercise workout',
      'runner',
      'A runner goes by, straight across the water.',
    ],
    ['sunrise dawn morning', 'light', 'The sun comes up.', { hour: 7.1 }],
    ['noon lunch midday', 'light', 'It is the middle of the day.', { hour: 12 }],
    ['sunset dusk evening', 'light', 'The sun goes down.', { hour: 17.8 }],
    ['night midnight sleep sleepy bed moon', 'light', 'Good night. The moon is up.', { hour: 21.5 }],
    ['apple', 'apple'],
    ['pear', 'pear'],
    ['pineapple fruit', 'pineapple'],
    ['cherry', 'cherry'],
    ['lemon lemonade', 'lemon'],
    ['heart love loving valentine', 'heart'],
    ['star', 'star'],
    ['flower hibiscus bloom blossom garden spring', 'flower'],
    ['tree forest wood oak', 'tree'],
    ['leaf plant green nature', 'leaf'],
    ['house home roof', 'house'],
    ['car drive road truck', 'car'],
    ['book read reading learn learning study story write writing lesson', 'book'],
    ['coffee tea cup mug cocoa latte espresso', 'cup'],
    ['cat kitten kitty', 'cat'],
    ['fish fishing', 'fish'],
    ['butterfly', 'butterfly'],
    ['turtle tortoise', 'turtle'],
    ['idea think thinking bulb insight eureka solve invent', 'bulb'],
    ['robot bot agent ai machine model', 'robot'],
    ['bug debug ladybug', 'ladybug'],
    ['music song sing singing note ukulele', 'note'],
    ['key unlock secret password', 'key'],
    ['camera photo picture', 'camera'],
    ['gift present surprise', 'gift'],
    ['crown king queen boss', 'crown'],
    ['umbrella', 'umbrella'],
    ['ball beach soccer', 'ball'],
    ['pizza hungry', 'pizza'],
    ['cake dessert', 'cake'],
    ['pencil draw drawing sketch design', 'pencil'],
    ['win winner winning won trophy champion success', 'trophy'],
    [
      'happy happiness smile smiling smiley joy joyful glad fun laugh laughing sun sunny sunshine good great grateful thanks thank',
      'smile',
      'The sun is smiling.',
    ],
  ].map(([list, what, say, more]) => ({
    list: new Set(list.split(' ')),
    ...(PICTURES[what] ? { act: 'picture', picture: what } : { act: what }),
    say,
    ...more,
  }));
  const AN = /^[aeiou]/;
  /** The plain forms a word may have: "running" is also "runn", "run" and "runne". */
  const forms = (word) => {
    const out = [word];
    const cut = (end, ...add) => {
      if (word.length > end.length + 2 && word.endsWith(end)) {
        const stem = word.slice(0, -end.length);
        out.push(stem, ...add.map((a) => stem + a));
        if (/(.)\1$/.test(stem)) out.push(stem.slice(0, -1));
      }
    };
    cut('s');
    cut('es');
    cut('ies', 'y');
    cut('ves', 'f');
    cut('ing', 'e');
    cut('ed', 'e');
    cut('er', 'e');
    return out;
  };
  /** What happens outside for a word: { act, say, picture, hour }. */
  function read(text) {
    const clean = String(text == null ? '' : text)
      .toLowerCase()
      .replace(/[’']/g, '');
    const words = (clean.match(/\p{L}+/gu) || []).map(forms);
    if (/\blift ?off\b/.test(clean)) words.push(['liftoff']);
    for (const line of WORDS) {
      if (!words.some((list) => list.some((w) => line.list.has(w)))) continue;
      const name =
        { bulb: 'light bulb', cup: 'warm cup', note: 'bit of music', ball: 'beach ball', robot: 'friendly robot' }[
          line.picture
        ] || line.picture;
      return {
        act: line.act,
        picture: line.picture,
        hour: line.hour,
        say: line.say || `${AN.test(name) ? 'An' : 'A'} ${name} shows up in the clouds.`,
      };
    }
    return { act: 'plane', say: `A small plane flies by with “${String(text).trim()}”.` };
  }

  // ---- one thing at a time. When a new one starts, the old one fades. ----
  let now = null;
  let old = null;
  let first = 0;
  const life = (one, env) => ACTS[one.act].long({ ...env, text: one.text });
  function show(one, pen, env, seconds) {
    const long = life(one, env);
    const t = env.calm ? long * ACTS[one.act].still : seconds - one.from;
    const moves =
      'still' in ACTS[one.act] && /runner|walker|rider|swimmer|surfer|paddler|boat|birds|plane/.test(one.act);
    let see = env.calm || moves ? 1 : Math.min(1, t / 1.2, (long - t) / 1.6);
    if (one.gone && !env.calm) see *= Math.max(0, 1 - (seconds - one.gone) / 0.7);
    if (t > long || (see <= 0 && t > 0.1) || (one.gone && env.calm)) return false;
    see = Math.max(0, see);
    pen.save();
    pen.globalAlpha = see;
    ACTS[one.act].draw(pen, { ...env, t, go: t / long, show: see, text: one.text, what: one });
    pen.restore();
    return true;
  }
  const Scenery = {
    WORDS,
    PICTURES,
    ACTS,
    read,
    /** Start what the word asks for. Answers with what it is, so the page can say it. */
    begin(text) {
      const one = { ...read(text), text: String(text).trim(), from: null };
      if (now) {
        old = now;
        old.gone = null;
      }
      now = one;
      return one;
    },
    draw(pen, seconds, env) {
      first = seconds;
      for (const one of [now, old]) if (one && one.from === null) one.from = seconds;
      if (old && old.gone === null) old.gone = seconds;
      if (old && !show(old, pen, env, seconds)) old = null;
      if (now && !show(now, pen, env, seconds)) now = null;
    },
    /** How much the sun smiles, 0 to 1. */
    smile(seconds = first, calm = false) {
      if (!now || now.act !== 'smile') return 0;
      if (calm || now.from === null) return calm ? 1 : 0;
      const t = seconds - now.from;
      return Math.max(0, Math.min(1, t / 1.4, (12 - t) / 1.6));
    },
    get busy() {
      return !!(now || old);
    },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Scenery;
  else root.Scenery = Scenery;
})(typeof globalThis !== 'undefined' ? globalThis : this);
