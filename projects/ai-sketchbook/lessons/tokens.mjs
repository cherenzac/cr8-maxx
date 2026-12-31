export default {
  title: 'Tokens in, tokens out',
  short: 'A model reads and writes in small pieces of text called tokens. You pay for every piece, in both directions.',
  thumb: 'How text is cut up, counted and charged for.',
  added: '2026-12-28',
  label: 'A question is cut into seven pieces. The pelican reads them, then writes an answer one piece at a time.',
  steps: [
    'You write a question. The model cannot read it yet.',
    'First it is cut into tokens: common words often stay whole, rarer ones are split. In English, 100 tokens is about 60 to 80 words.',
    'Everything you send is tokens in. The model reads them all together.',
    'The answer is tokens out. It is written one piece at a time, and each piece usually costs about five times as much as one you send.',
  ],
  sketch(s) {
    s.ground();
    s.add(s.pelican(40, 470, 1.05, { full: 0.12 }), { until: 2 });
    s.add(s.text('Where did the pelican go?', 400, 105, 46), { until: 1 });
    const cut = [
      ['Where', 'sun'],
      ['did', 'sea'],
      ['the', 'coral'],
      ['pel', 'leaf'],
      ['ican', 'sun'],
      ['go', 'sea'],
      ['?', 'coral'],
    ];
    let x = 78;
    cut.forEach(([word, fill], i) => {
      const w = s.constructor.wide(word, 38) + 26;
      s.add(s.card(word, x, 66, fill, { size: 38, w }), { from: 2 });
      x += w + 14;
    });
    s.add(s.text('7 tokens', 400, 190, 32, { fill: 'soft' }), { from: 2, until: 2 });
    s.add(s.pelican(40, 470, 1.05, { full: 0.62 }), { from: 3, until: 3 });
    s.add(s.arrow([400, 150], [300, 268], -0.25), { from: 3, until: 3 });
    s.add(s.text('tokens in', 480, 220, 38), { from: 3, until: 3 });
    s.add(s.coins(426, 262, 7), { from: 3, until: 3 });
    s.add(s.pelican(40, 470, 1.05, { full: 0.3, eye: 'happy' }), { from: 4 });
    s.add(s.coins(264, 165, 7) + s.text('in', 420, 176, 30), { from: 4 });
    [
      ['To', 'sea'],
      ['the', 'coral'],
      ['sea', 'leaf'],
      ['.', 'sun'],
    ].forEach(([word, fill], i) => {
      const at = [390, 484, 594, 704][i];
      s.add(s.card(word, at, 262, fill, { size: 38, w: [74, 90, 90, 48][i] }), { from: 4 });
      s.add(
        Array.from({ length: 5 }, (_, k) =>
          s.round(at + [37, 45, 45, 24][i], 442 - k * 20, 13, 'sun', { width: 4, off: 2 }),
        ).join(''),
        { from: 4 },
      );
    });
    s.add(s.text('out', 760, 252, 30), { from: 4 });
  },
  why: [
    'Tokens are the unit for almost everything here: price, speed, and how much a model can hold at once. Once you can see them, the rest of the ideas get much easier.',
    'Reading is cheap because the model takes in the whole question together. Writing costs more because the model has to run again for every new token.',
  ],
  tryit: 'tokens',
  do: [
    'Look at tokens in and tokens out as two separate numbers. Answers are often short, so most of the bill is what you send.',
    'Ask for the shape you need, like "one sentence" or "just the number".',
    'Set a limit on the length of an answer, so one bad reply cannot run on.',
  ],
  mistake: 'Counting words. Code, numbers and many languages other than English take more tokens for the same length.',
  words: {
    Call: 'One request to a model, and the answer that comes back.',
    Token: 'A small piece of text, often a short word or part of a longer one. Models read and write these.',
    'Tokens in':
      'Everything you send: instructions, files, the chat so far and the question. Also called input tokens.',
    'Tokens out': 'Everything the model writes, and any thinking it does first. Also called output tokens.',
  },
  check: [
    'You ask for a summary of a 50 page report in one line. Which side of the bill is bigger?',
    'Tokens in. The report is tens of thousands of tokens and the line is about 20, so sending less of the report saves far more than a shorter line.',
  ],
  sources: [
    ['Google: how tokens are counted', 'https://ai.google.dev/gemini-api/docs/tokens'],
    ['Anthropic: prices for tokens in and out', 'https://platform.claude.com/docs/en/about-claude/pricing'],
    ['OpenAI: prices for tokens in and out', 'https://developers.openai.com/api/docs/pricing'],
  ],
};
