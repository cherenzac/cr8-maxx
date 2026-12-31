export default {
  title: 'Five ways to spend less on tokens',
  short:
    'Send less, reuse the start, ask for less back, wait when you can, and give small jobs to small models. Do them in that order.',
  thumb: 'Five changes, in the order to try them.',
  added: '2026-12-28',
  label: 'A tall bill that gets shorter in five steps: send less, reuse, shorter answers, wait, smaller model.',
  steps: [
    'Send less. Cut old chat, whole files and tools that this job does not need. Done with care, it can also make the answer better.',
    'Reuse the start. Keep the part that never changes at the front, so the cache can read it cheaply.',
    'Ask for less back. Each token out costs more than one you send, so ask for the number, the line or the change, not an essay.',
    'Wait when you can. Work that is fine tomorrow can go in a batch, which is half price at the three big providers.',
    'Use a smaller model for the easy part, and check that it still gets the job done.',
  ],
  sketch(s) {
    s.ground(470);
    const heights = [380, 290, 205, 150, 100, 62];
    const fills = ['coral', 'sun', 'sun', 'leaf', 'leaf'];
    heights.slice(0, 5).forEach((h, i) => {
      const at = { from: i + 1, until: i + 1 };
      const next = heights[i + 1];
      s.add(
        s.box(70, 468 - h, 170, h, 'stone', { r: 6 }) + s.box(70, 468 - next, 170, next, fills[i], { r: 6 }),
        i === 4 ? { from: 5 } : at,
      );
      s.add(s.text('the bill', 155, 468 - h - 16, 30), i === 4 ? { from: 5 } : at);
    });
    const names = [
      ['1. send less', 'coral'],
      ['2. reuse the start', 'sun'],
      ['3. shorter answers', 'sun'],
      ['4. wait for a batch', 'leaf'],
      ['5. a smaller model', 'leaf'],
    ];
    names.forEach(([w, f], i) => s.add(s.card(w, 330, 40 + i * 62, f, { size: 32, h: 50 }), { from: i + 1 }));
    const art = [
      () => s.pelican(600, 470, 0.62, { full: 0.1 }),
      () => s.pelican(600, 470, 0.62, { full: 0.3, eye: 'happy' }),
      () => s.pelican(600, 470, 0.62, { full: 0.05, eye: 'shut' }),
      () => s.pelican(600, 470, 0.62, { full: 0.2, eye: 'shut' }) + s.text('z z', 716, 312, 30),
    ];
    art.forEach((draw, i) => s.add(draw(), { from: i + 1, until: i + 1 }));
    s.add(s.sandpiper(640, 470, 0.95, { eye: 'happy' }), { from: 5 });
  },
  why: [
    'People often start at the end, by switching to a cheaper model. That is the step most likely to make answers worse, so it goes last.',
    'The first four steps keep the same model. You can do them this week, and most of them make the answer arrive sooner too.',
  ],
  tryit: 'saving',
  do: [
    'Write down what one job costs today, before you change anything.',
    'Change one thing at a time, and run your test questions after each.',
    'Send only the tools this job can use. Every tool description is read on every call.',
  ],
  mistake: 'Squeezing the wording of a prompt to save 50 tokens while a 20,000 token file goes along with every call.',
  words: {
    Batch: 'Many requests handed over together and answered within hours, for a lower price.',
    Trimming: 'Dropping old or useless text before sending.',
    'Thinking tokens': 'Text some models write to themselves before they answer. It is billed as tokens out.',
  },
  check: [
    'You sort 40,000 old support tickets by topic. Nobody is waiting. Which steps fit best?',
    'Batch it, ask for one word back, and try a small model. Caching helps too if the instructions are long, because they are the same for all 40,000.',
  ],
  sources: [
    ['Anthropic: prices, caching and batches', 'https://platform.claude.com/docs/en/about-claude/pricing'],
    ['OpenAI: prices and batches', 'https://developers.openai.com/api/docs/pricing'],
    ['Google: prices and batches', 'https://ai.google.dev/gemini-api/docs/pricing'],
  ],
};
