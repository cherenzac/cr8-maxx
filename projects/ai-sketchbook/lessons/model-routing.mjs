export default {
  title: 'Choosing a model, and routing',
  short:
    'Routing sends each request to the cheapest model that can do it well, and keeps the strong model for the hard ones.',
  thumb: 'Send easy work to a cheaper model.',
  added: '2026-12-28',
  label:
    'Questions reach a sorting desk. Easy ones go to a small bird, hard ones to a pelican, and a check sends failures up.',
  steps: [
    'One strong model for everything works, and it is the right way to start. You pay its price even for "what are your hours?"',
    'Most products get a mix. Put a sorter in front, often a simple rule or a small model, that asks: is this easy or hard?',
    'Easy requests go to a small, quick, cheap model. Hard ones go to the strong one.',
    "Check the small model's answer. If it fails, send the question up to the strong model. That safety net is what makes routing safe.",
  ],
  sketch(s) {
    s.ground();
    const mail = (x, y, w, f, at) => s.add(s.card(w, x, y, f, { size: 28 }), at);
    mail(40, 60, 'opening hours?', 'white', { until: 1 });
    mail(40, 130, 'reset my password', 'white', { until: 1 });
    mail(40, 200, 'plan my taxes', 'coral', { until: 1 });
    s.add(s.pelican(430, 470, 1.15, { full: 0.7 }) + s.arrow([330, 160], [560, 230], -0.2), { until: 1 });
    s.add(s.coins(120, 420, 9), { until: 1 });
    s.add(
      s.box(50, 262, 160, 110, 'sun', { r: 8 }) +
        s.text('sorter', 130, 312, 32) +
        s.text('easy? hard?', 130, 350, 24) +
        s.line([
          [80, 374],
          [80, 468],
        ]) +
        s.line([
          [180, 374],
          [180, 468],
        ]),
      { from: 2 },
    );
    mail(40, 60, 'opening hours?', 'white', { from: 2, until: 2 });
    mail(40, 130, 'reset my password', 'white', { from: 2, until: 2 });
    mail(300, 60, 'plan my taxes', 'coral', { from: 2, until: 2 });
    s.add(s.arrow([130, 184], [130, 250], 0) + s.arrow([410, 114], [220, 296], -0.28), { from: 2, until: 2 });
    s.add(s.arrow([222, 330], [440, 400], 0.12) + s.arrow([222, 290], [530, 150], -0.2), { from: 3 });
    s.add(s.sandpiper(470, 470, 1.15, { eye: 'happy' }), { from: 2 });
    s.add(s.coins(640, 446, 1), { from: 3 });
    s.add(s.pelican(546, 226, 0.78, { full: 0.4 }), { from: 2 });
    s.add(
      s.line([
        [530, 228],
        [780, 230],
      ]),
      { from: 2 },
    );
    s.add(s.coins(546, 256, 9), { from: 3 });
    s.add(s.text('easy', 300, 410, 30) + s.text('hard', 300, 176, 30), { from: 3 });
    s.add(
      s.arrow([712, 440], [748, 248], 0.16, 'red') +
        s.text('failed?', 690, 326, 28, { anchor: 'end', fill: 'red' }) +
        s.text('send it up', 690, 358, 28, { anchor: 'end', fill: 'red' }),
      { from: 4 },
    );
  },
  why: [
    'Strong models can cost many times more than small ones, and most questions do not need them. One research router more than halved the cost on some tests with the same quality. Your own mix decides what you save.',
    'Choosing well is also about time. A person waiting for an answer notices speed before they notice a slightly better sentence.',
  ],
  tryit: 'routing',
  do: [
    'Get the job working with a strong model first. Then try smaller ones against the same test questions.',
    'Choose on four things: is it good enough, how fast, how much, and may this data go there?',
    'Start with plain rules, like "short question, no file attached". Add a clever router only if rules are not enough.',
    'Keep the model name in one setting, so you can change it the day a better one comes out.',
  ],
  mistake: "Choosing from a public leaderboard. It ranks models on other people's questions, and yours are different.",
  words: {
    Routing: 'Sending each request to the model that suits it.',
    Cascade: 'Trying the small model first, and moving up only if a check fails.',
    Fallback: 'A second model or provider to use when the first one is down.',
    Latency: 'How long someone waits.',
    Benchmark: 'A public test used to compare models.',
  },
  check: [
    'Your router sends 90% of questions to a small model, but people now ask again far more often. Is it saving money?',
    'Maybe not. Each repeat costs tokens and patience. Count the cost of a finished answer, not of one call.',
  ],
  sources: [
    [
      'Anthropic: building effective agents, on routing',
      'https://www.anthropic.com/engineering/building-effective-agents',
    ],
    ['RouteLLM: learning to route', 'https://arxiv.org/abs/2406.18665'],
  ],
};
