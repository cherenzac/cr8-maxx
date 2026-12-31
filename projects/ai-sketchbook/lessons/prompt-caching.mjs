export default {
  title: 'Prompt caching',
  short:
    'If many requests start with the same text, the service can keep the work it did on that text and charge you far less to read it again.',
  thumb: 'Keep the start the same and pay less for it.',
  added: '2026-12-28',
  label:
    'Two requests as rows of blocks. The tools, rules and long guide at the start match. The clock and the question come after them.',
  steps: [
    'A real request is mostly the same every time: the tools, the rules and a long guide. Only the question at the end is new.',
    'On the second request the start matches, letter for letter, so it is read from the cache. Reading it back often costs a tenth of the full price, or less.',
    'Now put the time at the very top. The first piece is different, so nothing after it matches, and you pay full price for all of it.',
    'Move the clock to the end. The start matches again. Same words, new order, much smaller bill.',
  ],
  sketch(s) {
    const parts = [
      ['tools', 'sea', 110],
      ['rules', 'leaf', 110],
      ['long guide', 'sun', 220],
    ];
    const row = (y, x0, at, saved, dead) => {
      let x = x0;
      parts.forEach(([w, f, width]) => {
        s.add(
          s.box(x, y, width, 74, saved ? f : dead ? 'white' : f, { r: 6, width: 4 }) +
            s.text(w, x + width / 2, y + 47, 30),
          at,
        );
        x += width + 8;
      });
      return x;
    };
    const clock = (x, y, at) =>
      s.add(
        s.box(x, y, 74, 74, 'coral', { r: 6, width: 4 }) +
          s.round(x + 37, y + 37, 22, 'white', { width: 4, off: 0 }) +
          s.line(
            [
              [x + 37, y + 24],
              [x + 37, y + 38],
              [x + 47, y + 42],
            ],
            'pen',
            4,
          ),
        at,
      );
    const ask = (x, y, w, at) =>
      s.add(s.box(x, y, 160, 74, 'white', { r: 6, width: 4 }) + s.text(w, x + 80, y + 47, 30), at);
    const first = { from: 1, until: 2 };
    s.add(s.text('request 1', 40, 66, 28, { anchor: 'start', fill: 'soft' }));
    ask(row(84, 40, first), 84, 'question', first);
    s.add(
      s.line([
        [42, 180],
        [42, 196],
        [488, 196],
        [488, 180],
      ]) +
        s.text('the same every time', 268, 240, 32) +
        s.text('new', 578, 200, 32),
      { until: 1 },
    );
    s.add(s.pelican(500, 500, 0.85, { full: 0.3 }), { until: 1 });
    s.add(s.text('request 2', 40, 256, 28, { anchor: 'start', fill: 'soft' }), { from: 2 });
    ask(row(274, 40, { from: 2, until: 2 }), 274, 'new one', { from: 2, until: 2 });
    s.add(
      s.line([
        [42, 372],
        [42, 388],
        [488, 388],
        [488, 372],
      ]) + s.text('about a tenth of the price', 268, 434, 32),
      { from: 2, until: 2 },
    );
    s.add(s.text('full price', 578, 390, 26, { fill: 'soft' }), { from: 2, until: 2 });
    s.add(s.pelican(640, 510, 0.5, { eye: 'happy' }), { from: 2, until: 2 });
    for (const [y, q] of [
      [84, 'question'],
      [274, 'new one'],
    ]) {
      clock(40, y, { from: 3, until: 3 });
      ask(row(y, 122, { from: 3, until: 3 }, false, y > 100), y, q, { from: 3, until: 3 });
      const end = row(y, 40, { from: 4 });
      clock(end, y, { from: 4 });
      ask(end + 82, y, q, { from: 4 });
    }
    s.add(
      s.cross(206, 246, 30) +
        s.text('9:41 is not 9:42,', 42, 404, 32, { anchor: 'start', fill: 'red' }) +
        s.text('so nothing after it matches', 42, 446, 32, { anchor: 'start', fill: 'red' }),
      { from: 3, until: 3 },
    );
    s.add(s.pelican(640, 510, 0.5, { eye: 'worried' }), { from: 3, until: 3 });
    s.add(
      s.line([
        [42, 372],
        [42, 388],
        [488, 388],
        [488, 372],
      ]) +
        s.text('matches again', 268, 432, 32) +
        s.tick(410, 422, 34),
      { from: 4 },
    );
    s.add(s.pelican(640, 510, 0.5, { eye: 'happy' }), { from: 4 });
  },
  why: [
    'This is often the biggest saving for the least work. An agent sends the same start on every turn, so a cache that works can take most of the bill away.',
    'It also breaks without any error. The answers look the same, and only the bill and the waiting time change. One date, one user name or one reordered tool near the top is enough.',
  ],
  tryit: 'caching',
  do: [
    'Order every request the same way: tools, rules, long documents, then the chat, then the new question.',
    'Move anything that changes, like the time or a user name, to the end.',
    'Track the share of tokens read from the cache, and set an alert for when it drops.',
    'Check the terms of your provider. Some charge a little more to save the text the first time, it expires after minutes or hours, and a start that is too short is not saved at all.',
  ],
  mistake:
    'Editing the tool list halfway through a chat. Tools sit at the very front, so the whole saved start is lost.',
  words: {
    'Prompt caching':
      'Keeping the work done on the start of a request, so the next request with the same start is cheaper and faster.',
    Prefix: 'The start of a request, up to the first thing that changes. Only an exact match counts.',
    'Cache hit': 'The start matched and was read from the cache. A miss means it was read again at full price.',
    'Time to live': 'How long the saved work is kept before it is thrown away. Often written TTL.',
  },
  check: [
    'Your cache worked yesterday. Today someone put each user\'s own name, like "Hello, Sam!", in the first line of the rules. What happens?',
    'Every user now has a different first line, so requests from different people no longer share a start. Put the name in the last message instead.',
  ],
  sources: [
    ['Anthropic: prompt caching', 'https://platform.claude.com/docs/en/build-with-claude/prompt-caching'],
    ['OpenAI: prompt caching', 'https://developers.openai.com/api/docs/guides/prompt-caching'],
  ],
};
