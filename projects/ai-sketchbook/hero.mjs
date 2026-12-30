// The drawing at the top of the first page.
export default {
  label:
    'A pelican labeled the model. Its beak is the context window. Small word cards, marked tokens, fly in. A small green bird stands beside it.',
  sketch(s) {
    s.ground(474);
    s.add(s.pelican(120, 474, 1.5, { full: 0.75 }));
    [
      ['How', 'sun', 470, 44, -8],
      ['does', 'sea', 590, 74, 6],
      ['AI', 'coral', 520, 128, -5],
      ['work', 'leaf', 640, 146, 8],
      ['?', 'sun', 560, 206, -10],
    ].forEach(([w, f, x, y, a]) =>
      s.add(`<g transform="rotate(${a} ${x} ${y})">${s.card(w, x, y, f, { size: 34 })}</g>`, { cls: 'fly' }),
    );
    s.add(s.text('tokens', 700, 50, 28, { fill: 'soft' }));
    s.add(s.text('the model', 100, 200, 34) + s.arrow([120, 214], [196, 288], 0.2));
    s.add(s.text('context window', 640, 366, 34) + s.arrow([600, 328], [474, 286], 0.1));
    s.add(s.sandpiper(560, 474, 0.9, { eye: 'happy' }));
  },
};
