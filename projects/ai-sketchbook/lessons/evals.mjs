export default {
  title: 'Evals: tests for answers',
  short: 'An eval is a set of real questions with a way to mark the answers, run each time you change something.',
  thumb: 'Mark the same questions after every change.',
  added: '2026-12-28',
  label: 'A mark sheet with ticks and crosses, then three kinds of marker: code, a model and a person.',
  steps: [
    'Collect real questions, above all the ones that went wrong. Twenty to fifty is enough to start.',
    'Decide what a good answer is, and mark every one. Now you have a number instead of a feeling.',
    'There are three ways to mark. Code checks facts and format. A model judges the wording. A person checks the hard ones, and checks the model.',
    'Change one thing, run the same questions, and compare. Ship it if the gain is too big to be luck and nothing important got worse.',
  ],
  sketch(s) {
    const sheet = (x, marks, at, name) => {
      s.add(
        s.box(x, 60, 250, 390, 'white', { r: 6 }) +
          s.text(name, x + 125, 106, 30) +
          s.line(
            [
              [x + 20, 122],
              [x + 230, 122],
            ],
            'pen',
            3,
          ) +
          Array.from({ length: 6 }, (_, i) =>
            s.line(
              [
                [x + 24, 160 + i * 50],
                [x + [150, 120, 166, 138, 156, 110][i], 160 + i * 50],
              ],
              'soft',
              4,
            ),
          ).join(''),
        at,
      );
      if (marks)
        s.add(
          [...marks]
            .map((m, i) => (m === '1' ? s.tick(x + 206, 158 + i * 50, 28) : s.cross(x + 206, 158 + i * 50, 28)))
            .join(''),
          marks.from ? marks.from : at,
        );
    };
    s.ground(480);
    sheet(40, '', { until: 1 }, 'questions');
    s.add(s.pelican(400, 480, 1.1, { full: 0.2 }), { until: 1 });
    sheet(40, '101100', { from: 2, until: 2 }, 'version 1');
    s.add(s.pelican(400, 480, 1.1, { full: 0.2, eye: 'worried' }) + s.text('3 of 6', 560, 160, 56), {
      from: 2,
      until: 2,
    });
    s.add(
      s.box(50, 120, 200, 210, 'sea') +
        s.text('code', 150, 104, 34) +
        s.text('= 42 ?', 150, 214, 40) +
        s.tick(150, 276, 40),
      { from: 3, until: 3 },
    );
    s.add(
      s.pelican(292, 478, 0.82, { eye: 'shut' }) +
        s.text('a model', 410, 104, 34) +
        s.card('clear? polite?', 310, 140, 'sun', { size: 26 }),
      { from: 3, until: 3 },
    );
    s.add(
      s.person(660, 478, 1.35, { arm: 'up', shirt: 'leaf' }) +
        s.text('a person', 660, 104, 34) +
        s.card('is it right?', 584, 140, 'coral', { size: 26 }),
      { from: 3, until: 3 },
    );
    s.add(s.text('quick and exact', 150, 370, 24, { fill: 'soft' }), { from: 3, until: 3 });
    sheet(40, '101100', { from: 4 }, 'version 1');
    sheet(340, '111101', { from: 4 }, 'version 2');
    s.add(
      s.arrow([296, 90], [336, 90], 0) +
        s.text('3', 690, 200, 56) +
        s.arrow([690, 222], [690, 280], 0) +
        s.text('5', 690, 340, 56) +
        s.text('luck?', 690, 410, 30, { fill: 'soft' }),
      { from: 4 },
    );
  },
  why: [
    'AI fails quietly. Ordinary software stops with an error, but a model hands you a smooth, wrong answer. Without a test you hear about it from a customer.',
    'Evals are also what let you move fast. You can try the new model, the smaller model or the shorter prompt on the day you think of it, and know by lunch.',
  ],
  tryit: 'evals',
  do: [
    'Take the questions from real use, and keep every failure as a new question.',
    'Run each question several times. The same question can pass once and fail the next time.',
    'Check the model that marks against marks from a person before you trust it.',
    'Read the answers, not only the score. The reason for a failure is in the text.',
  ],
  mistake: 'Celebrating a jump from 80% to 85% on 20 questions. That is one question, and it could be luck.',
  words: {
    Eval: 'A repeatable test of how well a model or an app does a job.',
    'Golden set': 'Questions with agreed good answers, checked by people.',
    Grader: 'Whatever marks the answer: code, a model or a person.',
    'Model as judge': "Using a model to mark another model's answers.",
    Regression: 'Something that used to work and now does not.',
  },
  check: [
    'An agent gets a job right 75% of the time. How often does it get three in a row?',
    'About 42% of the time: 0.75 times itself three times. People who come back every day feel that number, not the 75%.',
  ],
  sources: [
    [
      'Anthropic: evals for agents, step by step',
      'https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents',
    ],
  ],
};
