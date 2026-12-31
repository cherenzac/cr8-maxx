export default {
  title: 'Agents and the growing bill',
  short:
    'An agent is a model that uses tools in a loop until the job is done. Each turn sends the whole story again, so long jobs get expensive fast.',
  thumb: 'Why every extra step costs more than the last.',
  added: '2026-12-28',
  label:
    'A pelican in the middle of a loop marked think, use a tool, read the result. Beside it, a stack that grows each turn.',
  steps: [
    'A chatbot answers once. An agent goes round a loop: it thinks, uses a tool such as search, reads the result, and thinks again.',
    'On turn one the bill is small: your request and the rules.',
    'The model forgets between turns, so each one sends everything so far again. Turn four pays for turns one, two and three once more.',
    'A good loop has ways out: the job is done, a limit is reached, or it stops to ask a person.',
  ],
  sketch(s) {
    s.ground(480);
    s.add(s.pelican(92, 350, 0.72, { full: 0.3 }));
    s.add(s.card('think', 170, 48, 'sun', { size: 30 }));
    s.add(s.arrow([290, 80], [382, 190], -0.3));
    s.add(s.card('use a tool', 324, 210, 'sea', { size: 30 }));
    s.add(s.arrow([396, 276], [300, 388], -0.3));
    s.add(s.card('read the result', 92, 392, 'leaf', { size: 30 }));
    s.add(s.arrow([84, 390], [150, 84], -0.34));
    const turn = (n, from) => {
      const x = 500 + (n - 1) * 72;
      const fills = ['coral', 'sea', 'leaf', 'sun'];
      s.add(
        Array.from({ length: n }, (_, k) => s.box(x, 420 - k * 52, 56, 46, fills[k], { r: 5, width: 4 })).join('') +
          s.text(String(n), x + 28, 512, 28),
        { from },
      );
    };
    turn(1, 2);
    turn(2, 3);
    turn(3, 3);
    turn(4, 3);
    s.add(s.text('tokens in, by turn', 636, 218, 26, { fill: 'soft' }), { from: 2, until: 3 });
    s.add(
      s.card('done', 500, 60, 'leaf', { size: 26 }) +
        s.card('limit', 594, 60, 'coral', { size: 26 }) +
        s.card('ask', 690, 60, 'sun', { size: 26 }),
      { from: 4 },
    );
    s.add(s.text('ways out', 640, 150, 30), { from: 4 });
  },
  why: [
    'Agents can do real work because they see what happened and try again. The same loop makes them hard to price: twice as many turns can cost about four times as much, because every turn carries the ones before it.',
    'This is an easy way to get a surprise bill. It is also why the next lessons are about reusing work and sending less.',
  ],
  tryit: 'loop',
  do: [
    'Start with one good model call. Use fixed steps next. Pick an agent only when the steps cannot be known in advance.',
    'Set a limit on turns and on money for every job.',
    'Trim tool results before they go back in. A whole web page stays on the bill for every turn after it.',
  ],
  mistake: 'Building five agents that talk to each other when one model call and a search would do.',
  words: {
    Agent: 'A model that chooses its own next step, uses tools, and repeats until the job is done.',
    Tool: 'Something a model can ask your code to do, like search, read a file or send a message.',
    Workflow: 'Fixed steps written by a person, with a model doing some of them. Easier to test than an agent.',
    Turn: 'One trip round the loop.',
  },
  check: [
    'An agent reads a 10,000 token page on turn 2 and works until turn 20. How many times do you send that page?',
    'Eighteen times, on turns 3 to 20: about 180,000 tokens in, for one page. Trimming the page makes every repeat smaller, and a later lesson shows how to pay less for them.',
  ],
  sources: [
    ['Anthropic: building effective agents', 'https://www.anthropic.com/engineering/building-effective-agents'],
  ],
};
