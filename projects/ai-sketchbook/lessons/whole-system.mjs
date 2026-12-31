export default {
  title: 'Draw the whole system',
  short:
    'An AI product is a few boxes and arrows. If you can draw them and say why each one is there, you understand it.',
  thumb: 'Name each part and say why it is there.',
  added: '2026-12-28',
  label:
    'A map of an AI product: question, router, context, model, tools, check and answer, with evals and a cost meter below.',
  steps: [
    'Start with the smallest thing that works: a question, a model, an answer.',
    'Choose what it sees. The steady part goes first, where the cache can reuse it, and search adds the right pages.',
    'Let it act. Give it a few tools in a loop, with a limit. Put a router in front once the mix of questions is clear.',
    'Check before you send, and ask a person where a mistake would hurt.',
    'Watch it. Evals tell you if it is good, and the meter tells you what a finished task costs.',
  ],
  sketch(s) {
    // Each part has a name, so a tap on the list below the picture can point at it.
    const part = (id) => ({ cls: `part p-${id}` });
    const box = (id, w, x, y, bw, f, at) =>
      s.add(s.box(x, y, bw, 66, f, { r: 8 }) + s.text(w, x + bw / 2, y + 43, 28), { ...at, ...part(id) });
    box('question', 'question', 24, 190, 130, 'white');
    s.add(s.pelican(312, 268, 0.6, { full: 0.25 }) + s.text('model', 392, 306, 28), part('model'));
    box('answer', 'answer', 666, 190, 112, 'white');
    s.add(s.arrow([160, 224], [310, 224], 0), { until: 2 });
    s.add(s.arrow([500, 224], [656, 224], 0), { until: 3 });
    box('context', 'context', 320, 24, 160, 'sun', { from: 2 });
    s.add(s.arrow([400, 98], [396, 134], 0), { from: 2 });
    box('search', 'search', 560, 24, 130, 'leaf', { from: 2 });
    s.add(s.arrow([550, 58], [492, 58], 0), { from: 2 });
    s.add(s.text('steady part first', 126, 66, 26, { fill: 'soft' }) + s.arrow([244, 58], [312, 58], 0), {
      from: 2,
      ...part('cache'),
    });
    box('router', 'router', 186, 190, 104, 'coral', { from: 3 });
    s.add(s.arrow([158, 224], [182, 224], 0) + s.arrow([294, 224], [318, 224], 0), { from: 3 });
    s.add(s.sandpiper(196, 404, 0.7) + s.arrow([238, 264], [238, 330], 0), { from: 3, ...part('router') });
    box('tools', 'tools', 330, 344, 124, 'sea', { from: 3 });
    s.add(s.arrow([356, 314], [356, 338], 0) + s.arrow([428, 338], [428, 314], 0), { from: 3 });
    box('check', 'check', 534, 190, 100, 'leaf', { from: 4 });
    s.add(s.arrow([498, 224], [528, 224], 0) + s.arrow([638, 224], [662, 224], 0), { from: 4 });
    s.add(
      s.person(728, 404, 0.72, { shirt: 'coral', arm: 'up' }) +
        s.arrow([610, 266], [674, 330], 0.12) +
        s.text('not sure?', 566, 316, 26),
      { from: 4, ...part('person') },
    );
    s.add(
      s.line(
        [
          [30, 424],
          [770, 426],
        ],
        'soft',
        3,
      ),
      { from: 5 },
    );
    box('evals', 'evals', 40, 440, 330, 'sun', { from: 5 });
    box('cost', 'cost per finished task', 400, 440, 366, 'sea', { from: 5 });
  },
  why: [
    'Any one of these ideas is easy to look up. The skill is putting them together, and being able to say why this box and not another.',
    'Good systems look a little boring. Each box is there because something went wrong without it, and nobody added one just in case.',
  ],
  tryit: 'system',
  do: [
    'Draw your own product like this in ten minutes. Mark the box you know least about.',
    'For each box, finish the sentence "without this, ...". If you cannot, take the box out.',
    'Follow one real question through the drawing and write the tokens, the time and the cost beside each box.',
  ],
  mistake: 'Drawing the whole thing on day one. Start with three boxes and add the next when a test shows you need it.',
  words: {
    Architecture: 'The parts of a system and how they connect.',
    Guardrail: 'A check that stops a bad question or a bad answer.',
    Observability: 'Records of what each part did, so you can find out why an answer was wrong.',
    'Trade-off': 'What you give up to get something else, like a slower answer for a better one.',
  },
  check: [
    'Someone asks why you did not use an agent. What is a good answer?',
    'A true one, with a number. "The steps are the same every time, so fixed steps gave the same score for a third of the cost" is far better than "agents are risky".',
  ],
  sources: [
    [
      'Anthropic: start simple, add parts when they help',
      'https://www.anthropic.com/engineering/building-effective-agents',
    ],
  ],
};
