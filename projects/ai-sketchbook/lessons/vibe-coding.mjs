export default {
  title: 'Vibe coding and AI engineering',
  short:
    'Vibe coding is asking AI for software and using it without reading the code. AI engineering is building with AI so that other people can rely on the result.',
  thumb: 'What makes a demo safe to give to customers.',
  added: '2026-12-28',
  label: 'A pelican rides a bicycle down a hill. In the last step the same bicycle has brakes, a map and a meter.',
  steps: [
    'You describe an app, and AI writes it in minutes. It works, and it feels like riding downhill.',
    'Then real people arrive. They type odd things, they all come at once, and they send you the bill.',
    'An AI engineer keeps the speed and adds what the road needs: tests to stop bad answers, the right information, and a meter for cost.',
  ],
  sketch(s) {
    const hill = [
      [30, 235],
      [150, 250],
      [330, 330],
      [520, 400],
      [770, 440],
    ];
    s.add(s.fill(`M30 235L150 250L330 330L520 400L770 440V500H30Z`, 'leaf') + s.line(hill), { still: true });
    const bike = (extra = '') =>
      s.round(-62, -34, 34, 'white') +
      s.round(76, -34, 34, 'white') +
      s.line([
        [-62, -34],
        [-20, -86],
        [52, -86],
        [10, -34],
        [-62, -34],
      ]) +
      s.line([
        [10, -34],
        [-26, -98],
      ]) +
      s.line(
        [
          [-42, -100],
          [-8, -100],
        ],
        'pen',
        8,
      ) +
      s.line([
        [76, -34],
        [48, -112],
        [74, -122],
      ]) +
      s.pelican(-104, -74, 0.62, { eye: 'happy', full: 0.15 }) +
      extra;
    s.add(`<g transform="translate(210 270) rotate(22)">${bike()}</g>`, { until: 1 });
    s.add(
      s.card('Make me an app', 400, 60, 'sun', { size: 38 }) +
        s.line([
          [396, 104],
          [372, 122],
        ]),
      { until: 1 },
    );
    s.add(
      s.line([
        [60, 150],
        [20, 146],
      ]) +
        s.line([
          [74, 186],
          [40, 178],
        ]),
      { until: 1, cls: 'dash' },
    );
    s.add(`<g transform="translate(330 325) rotate(22)">${bike()}</g>`, { from: 2, until: 2 });
    s.add(s.person(610, 420, 0.7, { arm: 'up', shirt: 'sea' }), { from: 2 });
    s.add(s.person(675, 430, 0.7, { arm: 'up', shirt: 'coral' }), { from: 2 });
    s.add(s.person(740, 437, 0.7, { arm: 'up', shirt: 'sun' }), { from: 2 });
    s.add(s.card('Why did it say that?', 455, 40, 'white', { size: 26 }), { from: 2, until: 2 });
    s.add(s.card('Is it down?', 610, 104, 'white', { size: 26 }), { from: 2, until: 2 });
    s.add(s.card('$$$', 520, 170, 'coral', { size: 30 }), { from: 2, until: 2 });
    s.add(`<g transform="translate(330 325) rotate(22)">${bike()}</g>`, { from: 3 });
    s.add(s.card('tests', 40, 380, 'coral', { size: 32 }) + s.arrow([150, 398], [262, 326], -0.15), { from: 3 });
    s.add(s.card('the right information', 60, 40, 'sun', { size: 32 }) + s.arrow([260, 98], [330, 150], 0.1), {
      from: 3,
    });
    s.add(s.card('cost meter', 530, 100, 'sea', { size: 32 }) + s.arrow([540, 160], [452, 240], -0.15), { from: 3 });
  },
  why: [
    'The two are different jobs, and both are useful. Vibe coding is great for a weekend idea, a demo or a tool only you use, because if it breaks, nobody is hurt.',
    'The moment other people depend on it, someone has to know what the system does, what it costs and how often it is wrong. The rest of this sketchbook is about how to know those things.',
  ],
  do: [
    'Ask what happens if the answer is wrong. If the cost is small, build fast.',
    'Read, run and understand any code that touches money, private data or other people.',
    'Write down 20 real examples of good and bad answers before changing anything.',
  ],
  mistake: 'Taking a demo that worked five times as proof that it will work five thousand times.',
  words: {
    'Vibe coding': 'Building software by describing it to an AI, without reviewing the code it writes.',
    'AI engineering':
      'Building products on top of AI models, and proving that they work, what they cost and when they fail.',
    Model: 'The program that turns your words into an answer. On these pages it is the pelican.',
  },
  check: [
    "You vibe code a page that adds up your own shopping list. A friend wants to use it for their shop's invoices. What changed?",
    'The code is the same, but a mistake now costs someone else money. That is when you read it, test it and measure it.',
  ],
  sources: [
    ['Simon Willison on what vibe coding is, and is not', 'https://simonwillison.net/2025/Mar/19/vibe-coding/'],
  ],
};
