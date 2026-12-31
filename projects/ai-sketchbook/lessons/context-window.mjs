export default {
  title: 'The context window',
  short:
    'The context window is everything a model can look at when it answers. Beyond what it learned in training, it knows nothing else.',
  thumb: 'What happens when the text no longer fits.',
  added: '2026-12-28',
  label: 'Cards marked rules, files, chat and question go into the beak of a pelican. Too many cards make it spill.',
  steps: [
    'Think of the context window as the beak. The model answers only from what it carries there, plus what it learned in training.',
    'Your rules, files, the chat so far and the new question all share that one space.',
    'Put in too much and it stops fitting. Well before that, the model starts to miss things, most often in the middle.',
    'A small, well chosen load gives better answers than a full beak.',
  ],
  sketch(s) {
    s.ground();
    s.add(s.pelican(60, 470, 1.55, { full: 0.3 }), { until: 1 });
    s.add(s.text('context window', 600, 330, 38) + s.arrow([560, 292], [500, 232], 0.2), { until: 1 });
    s.add(s.pelican(60, 470, 1.55, { full: 1.2 }), { from: 2, until: 2 });
    const load = [
      ['rules', 'sea', 322, 222],
      ['files', 'leaf', 402, 226],
      ['chat', 'coral', 354, 264],
      ['question', 'white', 330, 302],
    ];
    s.add(load.map(([w, f, x, y]) => s.card(w, x, y, f, { size: 23 })).join(''), { from: 2, until: 2 });
    s.add(s.text('all in one space', 640, 420, 32, { fill: 'soft' }), { from: 2, until: 2 });
    s.add(s.pelican(60, 470, 1.55, { full: 1.95, eye: 'worried' }), { from: 3, until: 3 });
    s.add(
      [
        ['rules', 'sea', 320, 222],
        ['file 1', 'leaf', 402, 226],
        ['file 2', 'leaf', 316, 264],
        ['file 3', 'leaf', 404, 268],
        ['chat', 'coral', 352, 308],
        ['more chat', 'coral', 326, 350],
      ]
        .map(([w, f, x, y]) => s.card(w, x, y, f, { size: 23 }))
        .join(''),
      { from: 3, until: 3 },
    );
    s.add(
      `<g transform="rotate(18 600 250)">${s.card('question', 560, 230, 'white', { size: 26 })}</g>` +
        `<g transform="rotate(-14 680 360)">${s.card('file 4', 620, 350, 'leaf', { size: 26 })}</g>`,
      { from: 3, until: 3, cls: 'drop' },
    );
    s.add(s.text('too much', 640, 90, 38, { fill: 'red' }), { from: 3, until: 3 });
    s.add(s.pelican(60, 470, 1.55, { full: 0.95, eye: 'happy' }), { from: 4 });
    s.add(
      [
        ['rules', 'sea', 320, 220],
        ['1 page', 'leaf', 400, 224],
        ['question', 'white', 334, 264],
      ]
        .map(([w, f, x, y]) => s.card(w, x, y, f, { size: 23 }))
        .join(''),
      { from: 4 },
    );
    s.add(s.text('just enough', 640, 90, 38) + s.tick(640, 140, 40), { from: 4 });
  },
  why: [
    'A model has no memory of your last chat. What feels like memory is the app putting the old messages back into the window each time.',
    'So the most useful question when an answer is wrong is not "is the model bad?" but "what was in the window?"',
  ],
  do: [
    'Print the exact text the model saw when an answer is wrong. Read it as if you knew nothing else.',
    'Put the most important things at the start and the end, not in the middle.',
    'Leave room for the answer. It uses the same window.',
  ],
  mistake:
    'Filling a bigger window because it is there. A test of 18 models found they all got less reliable as the input grew.',
  words: {
    'Context window': 'The most tokens a model can take in and write in one go.',
    Prompt: 'The text you send to the model: instructions, information and the question.',
    'Context rot': 'Answers getting worse as the window fills up, even before it is full.',
    Training: 'How the model learned, before you ever met it. It does not learn from your chat while you talk.',
  },
  check: [
    'A chatbot forgets your name after a very long chat. What most likely happened?',
    'The start of the chat no longer fits, or was cut to save space. Your name left the window, so the model has no way to know it.',
  ],
  sources: [
    ['Lost in the Middle: how models use long inputs', 'https://arxiv.org/abs/2307.03172'],
    ['Chroma: the context rot report', 'https://www.trychroma.com/research/context-rot'],
  ],
};
