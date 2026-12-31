export default {
  title: 'Retrieval, also called RAG',
  short:
    'Retrieval looks up the right pages first and gives them to the model with the question, so it can answer from your facts.',
  thumb: 'Find the right page first, then answer from it.',
  poster: 3,
  added: '2026-12-28',
  label: 'A question goes to a shelf of books. Two pages come back, and the pelican answers with a page number.',
  steps: [
    'The model never read your handbook. Ask about it, and you may get a guess that sounds sure.',
    'So look it up first. A search over your own pages brings back the few that seem to match.',
    'Put those pages in the window with the question. The answer can now come from them, and it can name the page.',
    'If the search brings the wrong page, you can get a wrong answer that sounds just as sure. Check the search before you blame the model.',
  ],
  sketch(s) {
    s.ground();
    s.add(s.card('How many days off do I get?', 40, 40, 'sun', { size: 32 }));
    s.add(s.pelican(40, 470, 0.95, { full: 0.1 }), { until: 1 });
    s.add(s.card('20, probably!', 400, 250, 'white', { size: 34 }) + s.text('?', 560, 420, 90, { fill: 'red' }), {
      until: 1,
    });
    const shelf = (at) => {
      s.add(
        s.line(
          [
            [430, 250],
            [760, 252],
          ],
          'pen',
          7,
        ) +
          s.line(
            [
              [430, 400],
              [760, 402],
            ],
            'pen',
            7,
          ),
        at,
      );
      const book = (x, y, w, h, f) => s.box(x, y - h, w, h, f, { r: 3, width: 4 });
      s.add(
        [
          [440, 34, 104, 'sea'],
          [478, 28, 120, 'coral'],
          [510, 40, 96, 'leaf'],
          [556, 30, 116, 'white'],
          [592, 36, 104, 'sun'],
          [634, 28, 120, 'sea'],
          [668, 40, 98, 'coral'],
          [714, 30, 112, 'leaf'],
        ]
          .map(([x, w, h, f]) => book(x, 247, w, h, f))
          .join(''),
        at,
      );
      s.add(
        [
          [444, 40, 100, 'leaf'],
          [490, 28, 118, 'sun'],
          [524, 34, 104, 'white'],
          [564, 36, 118, 'sea'],
          [606, 28, 100, 'coral'],
          [640, 40, 112, 'leaf'],
          [686, 32, 98, 'sun'],
          [724, 26, 116, 'white'],
        ]
          .map(([x, w, h, f]) => book(x, 397, w, h, f))
          .join(''),
        at,
      );
    };
    shelf({ from: 2, until: 2 });
    s.add(s.pelican(40, 470, 0.95, { full: 0.1 }), { from: 2, until: 2 });
    s.add(s.arrow([300, 104], [420, 180], -0.2) + s.text('search', 326, 184, 30) + s.arrow([426, 330], [344, 330], 0), {
      from: 2,
      until: 2,
    });
    s.add(s.pelican(40, 470, 0.95, { full: 0.5, eye: 'happy' }), { from: 3, until: 3 });
    const page = (x, y, n, lines, fill) =>
      s.box(x, y, 130, 160, fill, { r: 4 }) +
      s.text(n, x + 65, y + 42, 27) +
      lines
        .map((w, i) =>
          s.line(
            [
              [x + 20, y + 66 + i * 22],
              [x + 20 + w, y + 66 + i * 22],
            ],
            'soft',
            3,
          ),
        )
        .join('');
    s.add(page(350, 130, 'page 12', [90, 74, 86, 50], 'sea'), { from: 3, until: 3 });
    s.add(page(500, 130, 'page 31', [82, 90, 60, 78], 'white'), { from: 3, until: 3 });
    s.add(s.arrow([390, 306], [330, 322], -0.2), { from: 3, until: 3 });
    s.add(s.card('25 days. See page 12.', 376, 380, 'leaf', { size: 34 }), { from: 3, until: 3 });
    s.add(s.pelican(40, 470, 0.95, { full: 0.5, eye: 'happy' }), { from: 4 });
    s.add(
      page(360, 130, 'page 7', [90, 74, 86, 50], 'coral') + s.text('rules from 2019', 640, 220, 28, { fill: 'red' }),
      { from: 4 },
    );
    s.add(s.card('18 days. See page 7.', 350, 380, 'white', { size: 34 }) + s.cross(745, 408, 44), { from: 4 });
  },
  why: [
    'Models learn from text up to a certain date, and never from your private files. Retrieval gives them the facts at the moment they are needed, and you can update a page without touching the model.',
    'It also makes answers checkable. If the answer names its page, a person can look.',
  ],
  do: [
    'Test the search on its own. For 20 real questions, is the right page among the results?',
    'Mix two kinds of search: by meaning, for questions in other words, and by exact word, for names and codes.',
    'Tell the model to say "I could not find it" when the pages do not hold the answer.',
    'Take old versions out of the pile. The model cannot tell which page is out of date unless you say so.',
  ],
  mistake: 'Sending 40 pages to be safe. The right one gets lost in the pile, and you pay for all 40 each time.',
  words: {
    Retrieval: 'Finding the few pieces of text that matter and handing them to the model.',
    RAG: 'Short for retrieval-augmented generation: look it up, then write the answer.',
    Embedding: 'A list of numbers that stands for the meaning of a text, so similar meanings can be found.',
    'Vector database': 'A store that finds the embeddings closest to your question.',
    Chunk: 'One piece of a longer document, cut to a size that is useful to find.',
    Hallucination: 'An answer that sounds right and is not true.',
  },
  check: [
    'The answer is wrong, and the right page was never found. Will a stronger model fix it?',
    'No. It still has not seen the page. Fix the search first, by how the pages are cut, named and matched.',
  ],
  sources: [['The paper that named RAG', 'https://arxiv.org/abs/2005.11401']],
};
