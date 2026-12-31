export default {
  title: 'Context engineering',
  short:
    'Context engineering is choosing what goes in the window at each step, and what stays outside until it is needed.',
  thumb: 'What to put in each request, and what to leave out.',
  poster: 1,
  added: '2026-12-28',
  label: 'A pelican at a pile of paper. Four moves follow: write it down, pick, shrink and split.',
  steps: [
    'After an hour of work, everything has piled up: old results, dead ends, half a book. The model has to look at all of it.',
    'Write it down. Keep plans and facts in a file outside the window, and read them back when they matter.',
    'Pick. Keep a list of where things are, and open only the one page this step needs.',
    'Shrink. When the chat gets long, replace the old part with a short summary: decisions, open questions, next step.',
    'Split. Give a side question to a helper with a clean window. It reads a lot and brings back a few lines.',
  ],
  sketch(s) {
    s.ground();
    const bird = (eye, full, at) => s.add(s.pelican(40, 470, 0.95, { full, eye }), at);
    bird('worried', 1, { until: 1 });
    const heap = ['sea', 'leaf', 'white', 'coral', 'sun', 'white', 'sea', 'leaf', 'coral'];
    s.add(
      heap
        .map(
          (f, i) =>
            `<g transform="rotate(${[-6, 4, -3, 7, -5, 3, -8, 5, -2][i]} 560 ${440 - i * 36})">` +
            s.box(470 + (i % 3) * 12, 424 - i * 38, 190, 36, f, { r: 4, width: 4 }) +
            `</g>`,
        )
        .join(''),
      { until: 1 },
    );
    s.add(s.text('everything so far', 575, 66, 32), { until: 1 });
    const name = (n, w, f) =>
      s.add(s.card(w, 48, 44, f, { size: 44, h: 72 }), { from: n, until: n === 5 ? undefined : n });
    name(2, 'Write it down', 'sun');
    name(3, 'Pick', 'sea');
    name(4, 'Shrink', 'coral');
    name(5, 'Split', 'leaf');
    bird('open', 0.1, { from: 2, until: 2 });
    s.add(
      s.box(470, 170, 240, 290, 'white', { r: 6 }) +
        s.text('plan.md', 590, 222, 34) +
        s.line(
          [
            [500, 240],
            [680, 240],
          ],
          'pen',
          3,
        ) +
        s.text('done: search', 498, 290, 27, { anchor: 'start' }) +
        s.text('next: compare', 498, 336, 27, { anchor: 'start' }) +
        s.text('ask: budget?', 498, 382, 27, { anchor: 'start' }),
      { from: 2, until: 2 },
    );
    s.add(s.arrow([336, 330], [452, 300], -0.15), { from: 2, until: 2 });
    bird('happy', 0.3, { from: 3, until: 3 });
    s.add(
      [0, 1, 2]
        .map(
          (r) =>
            s.box(520, 110 + r * 118, 230, 110, 'stone', { r: 6 }) +
            s.line(
              [
                [610, 150 + r * 118],
                [660, 150 + r * 118],
              ],
              'pen',
              6,
            ),
        )
        .join(''),
      { from: 3, until: 3 },
    );
    s.add(s.card('page 12', 392, 176, 'sea', { size: 28 }) + s.arrow([410, 236], [330, 296], -0.15), {
      from: 3,
      until: 3,
    });
    bird('open', 0.2, { from: 4, until: 4 });
    s.add(
      s.box(400, 60, 150, 400, 'white', { r: 6 }) +
        s.line(
          [
            [424, 100],
            [524, 100],
          ],
          'soft',
          3,
        ) +
        Array.from({ length: 11 }, (_, i) =>
          s.line(
            [
              [424, 130 + i * 28],
              [[520, 500, 526][i % 3], 130 + i * 28],
            ],
            'soft',
            3,
          ),
        ).join(''),
      { from: 4, until: 4 },
    );
    s.add(
      s.arrow([566, 260], [622, 260], 0) +
        s.box(632, 206, 144, 108, 'coral', { r: 6 }) +
        s.text('summary', 704, 268, 28),
      { from: 4, until: 4 },
    );
    bird('happy', 0.25, { from: 5 });
    [120, 250, 380].forEach((y, i) =>
      s.add(
        s.sandpiper(600, y + 70, 0.8) +
          s.card(['prices', 'dates', 'rules'][i], 430, y - 6, ['sun', 'sea', 'coral'][i], { size: 26 }),
        { from: 5 },
      ),
    );
  },
  why: [
    'Prompt writing is about the words of one request. Context engineering is about everything the model sees across a long job, and it matters more as jobs get longer.',
    'The aim is the smallest set of useful tokens for this step. Less to read costs less, runs faster and leaves fewer ways to get lost.',
  ],
  do: [
    'Draw your context as a list of blocks with a size next to each. The biggest block is usually a surprise.',
    'Give the model paths and titles, and a tool to open them, instead of whole files.',
    'Keep the text that never changes at the front, so these moves do not break your cache.',
    'After shrinking, check that names, numbers and decisions survived.',
  ],
  mistake:
    'Shrinking on every turn. Each rewrite changes the chat, so the saved work on it is lost. Do it rarely and in big steps.',
  words: {
    'Context engineering': 'Deciding what the model sees at each step, and what waits outside.',
    Compaction: 'Replacing a long chat with a short summary, so work can go on.',
    Memory: 'Notes kept outside the window and read back when needed.',
    'Sub-agent': 'A helper with its own clean window that does one part and reports back.',
  },
  check: [
    'An agent fixing a bug has read 30 files and is getting confused. What would you try first?',
    'Have it write down what it knows and what it will try next, then start again with those notes and only the two or three files that matter.',
  ],
  sources: [
    [
      'Anthropic: effective context engineering for agents',
      'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents',
    ],
    ['Chroma: the context rot report', 'https://www.trychroma.com/research/context-rot'],
  ],
};
