export default {
  title: 'Small models and fine-tuning',
  short:
    'A small model is cheap and quick at narrow jobs. Fine-tuning trains it further on your own examples, so it does one job your way.',
  thumb: 'When a small model is enough, and how to train it.',
  added: '2026-12-28',
  label:
    'A small bird sorts letters. It studies a stack of examples and gets a cap. A card marked facts that change gets a cross.',
  steps: [
    'Many small models can run on a laptop or your own server. Others you rent, like the big ones. They know less, but many jobs do not need much knowing.',
    'Take one narrow job, done thousands of times: sorting messages into five piles. A small model can often do it.',
    'If it almost gets there, show it hundreds of good examples and train it a little more. That is fine-tuning.',
    'Fine-tuning teaches a habit: a format, a tone, a way of sorting. It is a poor way to teach facts that change. Use retrieval for those.',
  ],
  sketch(s) {
    s.ground();
    s.add(s.sandpiper(90, 470, 1.5) + s.pelican(380, 470, 1.3, { full: 0.4 }), { until: 1 });
    s.add(s.text('small', 170, 300, 34) + s.text('large', 480, 150, 34), { until: 1 });
    const cap = (x, y) =>
      s.fill(`M${x} ${y}C${x + 2} ${y - 34} ${x + 54} ${y - 36} ${x + 60} ${y - 6}Z`, 'coral') +
      s.stroke(`M${x} ${y}C${x + 2} ${y - 34} ${x + 54} ${y - 36} ${x + 60} ${y - 6}Z`) +
      s.line(
        [
          [x + 56, y - 6],
          [x + 88, y - 8],
        ],
        'pen',
        7,
      );
    s.add(s.sandpiper(60, 470, 1.5), { from: 2 });
    ['billing', 'refund', 'bug', 'thanks', 'other'].forEach((w, i) =>
      s.add(
        s.box(330 + i * 88, 392, 80, 74, ['sun', 'coral', 'sea', 'leaf', 'stone'][i], { r: 4, width: 4 }) +
          s.text(w, 370 + i * 88, 436, 21),
        { from: 2, until: 2 },
      ),
    );
    s.add(
      [
        [350, 300, -8],
        [450, 250, 6],
        [560, 300, -4],
        [660, 240, 9],
      ]
        .map(
          ([x, y, a]) =>
            `<g transform="rotate(${a} ${x} ${y})">${s.box(x, y, 76, 50, 'white', { r: 3, width: 4 })}${s.line(
              [
                [x + 2, y + 4],
                [x + 38, y + 30],
                [x + 74, y + 4],
              ],
              'pen',
              4,
            )}</g>`,
        )
        .join('') + s.arrow([400, 366], [400, 384], 0),
      { from: 2, until: 2 },
    );
    s.add(s.text('thousands a day', 550, 180, 32), { from: 2, until: 2 });
    s.add(
      [0, 1, 2, 3, 4, 5]
        .map((i) =>
          s.box(430 + (i % 2) * 8, 420 - i * 34, 220, 32, ['white', 'sun', 'white', 'sea', 'white', 'leaf'][i], {
            r: 4,
            width: 4,
          }),
        )
        .join('') +
        s.text('good examples', 545, 200, 32) +
        s.arrow([410, 330], [290, 356], 0.1),
      { from: 3, until: 3 },
    );
    s.add(cap(158, 352), { from: 3 });
    s.add(s.card('habits', 330, 90, 'leaf', { size: 36 }) + s.tick(520, 122, 36), { from: 4 });
    s.add(s.text('format, tone, sorting', 330, 190, 28, { anchor: 'start' }), { from: 4 });
    s.add(s.card('facts that change', 330, 250, 'coral', { size: 36 }) + s.cross(710, 280, 36), { from: 4 });
    s.add(s.text('prices, news, stock', 330, 350, 28, { anchor: 'start' }), { from: 4 });
  },
  why: [
    'NVIDIA researchers argue that small models are enough for much of what agents do, because agents repeat a few narrow tasks. They put serving a small model at 10 to 30 times cheaper than a large one.',
    'A small model you run yourself also keeps data in your own building, and nobody can change it under you.',
  ],
  do: [
    'Try in this order: a better prompt, retrieval, a different model, and only then fine-tuning.',
    'Write your test questions before you train, and keep them out of the training examples.',
    'Clean the examples. A few hundred good ones beat thousands with mistakes in them.',
    'Count the upkeep: a trained model needs new examples and new tests when the job changes.',
  ],
  mistake:
    'Fine-tuning to teach a model your price list. The prices change next month, and the model will still quote the old ones.',
  words: {
    'Small model':
      'A model light enough for everyday computers. In 2025, that was roughly under 10 billion parameters.',
    Parameters: 'The numbers inside a model that training sets. More of them usually means more ability and more cost.',
    'Fine-tuning': 'Training an existing model a little more on examples of one job.',
    'Open-weight model': 'A model you can download and run yourself.',
    Overfitting: 'Learning the examples by heart and failing on new ones.',
  },
  check: [
    'You want every reply to use the same five-line format. Prompt, retrieval or fine-tuning?',
    'Start with the prompt and two good examples in it. If a small model still slips after that, and you send it thousands a day, fine-tuning fits.',
  ],
  sources: [
    ['NVIDIA: small language models are the future of agentic AI', 'https://arxiv.org/html/2506.02153v2'],
    ['OpenAI: when to fine-tune', 'https://developers.openai.com/api/docs/guides/model-optimization'],
  ],
};
