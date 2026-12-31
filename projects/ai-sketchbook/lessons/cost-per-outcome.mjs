export default {
  title: 'Cost per finished task',
  short:
    'Add up everything you spend, count only the tasks that ended well, and divide. That is the number to compare.',
  thumb: 'Count the failed tries and the checking too.',
  added: '2026-12-28',
  label:
    'A cheap model tries three times and a person fixes the result. A more expensive model gets it right the first time. Two bars compare the totals.',
  steps: [
    'The small model costs one coin a try. That looks like a bargain.',
    'But it needs three tries, and then a person fixes the result. The person is the expensive part.',
    'The strong model costs four coins and gets it right the first time.',
    'Count to the finish line, and here the strong model wins. With an easier task it would be the other way round.',
  ],
  sketch(s) {
    s.ground(472);
    s.add(
      s.line(
        [
          [40, 250],
          [760, 252],
        ],
        'soft',
        3,
      ),
    );
    s.add(s.sandpiper(44, 236, 1.05), { until: 3 });
    s.add(s.sandpiper(44, 236, 1.05, { eye: 'open' }), { from: 4 });
    const go = (x, ok, at) =>
      s.add(
        s.box(x, 128, 82, 82, 'white', { r: 6, width: 4 }) +
          (ok ? s.tick(x + 41, 170, 40) : s.cross(x + 41, 170, 40)) +
          s.coins(x + 41, 96, 1),
        at,
      );
    go(210, false, { until: 1 });
    go(210, false, { from: 2, until: 3 });
    go(306, false, { from: 2, until: 3 });
    go(402, false, { from: 2, until: 3 });
    s.add(
      s.person(560, 238, 0.95, { shirt: 'coral', arm: 'point' }) +
        s.coins(620, 80, 5) +
        s.coins(620, 106, 5) +
        s.tick(700, 170, 50),
      { from: 2, until: 3 },
    );
    s.add(s.pelican(36, 470, 0.85, { full: 0.2 }));
    s.add(s.box(330, 366, 82, 82, 'white', { r: 6, width: 4 }) + s.tick(371, 408, 40) + s.coins(346, 330, 4), {
      from: 3,
      until: 3,
    });
    s.add(
      s.box(200, 140, 90, 70, 'leaf', { r: 6 }) +
        s.text('tries', 245, 184, 26) +
        s.box(292, 140, 330, 70, 'coral', { r: 6 }) +
        s.text("a person's time", 456, 184, 30) +
        s.text('13', 690, 192, 48),
      { from: 4 },
    );
    s.add(
      s.box(330, 370, 120, 70, 'sea', { r: 6 }) +
        s.text('one try', 390, 414, 28) +
        s.text('4', 500, 424, 48) +
        s.tick(560, 410, 40),
      { from: 4 },
    );
  },
  why: [
    'Price per token compares models the way a price per brick compares houses. A business pays for a ticket closed, a report sent or a bug fixed.',
    'This one number holds everything from the earlier lessons: the tokens, the cache, the extra turns, the wrong answers and the people who fix them.',
  ],
  tryit: 'finished',
  do: [
    'Name the finish line in one sentence, like "the customer did not have to write again".',
    'Add up tokens, tools, repeats and the time of the people who check or fix.',
    'Report it every week next to the share of tasks that ended well. One without the other can fool you.',
  ],
  mistake:
    'Counting answers sent instead of problems solved. A bot that closes every chat looks cheap until people call instead.',
  words: {
    'Cost per outcome': 'Total cost divided by the number of tasks that ended well.',
    'Success rate': 'The share of tasks that ended well.',
    Escalation: 'Handing a task to a stronger model or a person.',
  },
  check: [
    'Model A costs $0.02 a task and finishes 60%. Model B costs $0.10 and finishes 95%. A person fixes failures for $4. Which is cheaper?',
    'B. A comes to $0.02 + 40% of $4 = $1.62 for each task. B comes to $0.10 + 5% of $4 = $0.30.',
  ],
  sources: [
    [
      'Anthropic: pricing, with advice on comparing by finished task',
      'https://platform.claude.com/docs/en/about-claude/pricing',
    ],
  ],
};
