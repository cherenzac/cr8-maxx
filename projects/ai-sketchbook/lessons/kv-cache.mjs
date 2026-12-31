export default {
  title: 'The KV cache',
  short:
    'While a model writes, it keeps notes on every token it has already read, so it never works them out twice. Those notes are the KV cache.',
  thumb: 'Why a long text costs memory, not only time.',
  added: '2026-12-28',
  label:
    'Tokens along the top, each with a K note and a V note on a shelf below. Only the newest token needs new notes.',
  steps: [
    'For each token it reads, the model works out two notes. K is the key: how to find this token. V is the value: what it adds.',
    'To write the next word, it looks back at every earlier token. With no shelf, it would work out all those notes again for each new word.',
    'With the shelf it works on the newest token only, and reads the rest. That is the KV cache.',
    "The catch is space. A longer text needs a longer shelf, and it usually sits in the graphics chip's own memory, which is fast, costly and limited.",
  ],
  sketch(s) {
    const words = [
      ['The', 'sun'],
      ['pelican', 'sea'],
      ['dived', 'leaf'],
    ];
    const xs = [54, 180, 372];
    const ws = [96, 162, 122];
    const note = (x, w, from, at = {}) =>
      s.add(
        s.box(x + w / 2 - 44, 168, 40, 52, 'white', { r: 4, width: 4 }) +
          s.text('K', x + w / 2 - 24, 205, 30) +
          s.box(x + w / 2 + 6, 168, 40, 52, 'white', { r: 4, width: 4 }) +
          s.text('V', x + w / 2 + 26, 205, 30),
        { from, ...at },
      );
    words.forEach(([word, fill], i) => s.add(s.card(word, xs[i], 60, fill, { size: 36, w: ws[i] })));
    s.add(
      s.line(
        [
          [40, 226],
          [760, 228],
        ],
        'pen',
        7,
      ) +
        s.line([
          [70, 228],
          [70, 256],
        ]) +
        s.line([
          [730, 228],
          [730, 256],
        ]),
    );
    words.forEach((_, i) => note(xs[i], ws[i], 1));
    s.ground(486);
    s.add(s.pelican(40, 486, 0.95, { full: 0.2 }), { until: 1 });
    s.add(s.text('K: how to find it', 560, 340, 32) + s.text('V: what it adds', 548, 392, 32), { until: 1 });
    s.add(s.pelican(40, 486, 0.95, { full: 0.2, eye: 'worried' }), { from: 2, until: 2 });
    s.add(s.card('into', 540, 60, 'coral', { size: 36, w: 96 }), { from: 2 });
    s.add(xs.map((x, i) => s.box(x + ws[i] / 2 - 54, 156, 110, 76, '', { r: 16, width: 5, pen: 'red' })).join(''), {
      from: 2,
      until: 2,
    });
    s.add(s.text('work it all out again?', 560, 372, 34, { fill: 'red' }), { from: 2, until: 2 });
    s.add(s.pelican(40, 486, 0.95, { full: 0.2, eye: 'happy' }), { from: 3, until: 3 });
    note(540, 96, 3);
    s.add(
      s.text('new', 588, 292, 32) +
        s.arrow([588, 262], [588, 236], 0) +
        s.text('the rest is on the shelf', 556, 372, 32),
      { from: 3, until: 3 },
    );
    s.add(s.pelican(40, 486, 0.95, { full: 0.2, eye: 'worried' }), { from: 4 });
    s.add(s.card('the', 652, 60, 'sun', { size: 36, w: 90 }), { from: 4 });
    note(652, 90, 4);
    s.add(s.arrow([420, 300], [752, 300], 0) + s.text('longer text, more memory', 566, 360, 32), { from: 4 });
  },
  why: [
    'This is why the first word of an answer takes a moment and the rest flows. Reading your prompt fills the shelf. After that, each new word needs only a little work.',
    'It also explains a lot about price and speed. Long chats are heavy because the shelf is long, and the next lesson, prompt caching, is the same shelf kept for your next question.',
  ],
  do: [
    'Measure two things: the wait for the first word, and the speed after it.',
    'If you run your own model, plan memory for the KV cache as well as for the model. Long texts and many users fill it.',
    'If you call a model over the internet, the KV cache is handled for you. You control how long the text is.',
  ],
  mistake:
    "Thinking it stores answers. It stores the model's working notes on the text, so the same question can still get a different answer.",
  words: {
    'KV cache': 'The saved key and value notes for every token read so far, kept while the model writes.',
    Attention: 'How a model decides which earlier tokens matter for the next one. It uses the keys and values.',
    'Time to first token': 'How long you wait before the answer starts.',
    Inference: 'Running a trained model to get an answer. Training teaches it, inference uses it.',
  },
  check: [
    'Why does a long document make the start of an answer slower, but not every word after it by the same amount?',
    'The model has to read the document once and fill the shelf. After that it reuses the notes, so each word costs only a little more.',
  ],
  sources: [['Hugging Face: how the cache works', 'https://huggingface.co/docs/transformers/cache_explanation']],
};
