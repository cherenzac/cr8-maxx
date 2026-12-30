import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { contrast } from '../../scripts/lib/colors.mjs';
const require = createRequire(import.meta.url);
const zine = require('../../projects/pocket-zine/zine.js');
const press = require('../../projects/night-press/press.js');

test('every paper, look, pattern and ink pair draws, with sound numbers', () => {
  for (const paper of Object.keys(zine.PAPERS))
    for (const look of Object.keys(zine.LOOKS))
      for (const [pattern, inks] of [
        ...Object.keys(press.PATTERNS).map((p) => [p, 'coral']),
        ...Object.keys(press.INKS).map((i) => ['tides', i]),
      ]) {
        const s = { pages: zine.START, paper, look, pattern, inks };
        assert.doesNotMatch(
          zine.sheet(s) +
            zine
              .spreads(s)
              .map((x) => x.svg)
              .join(''),
          /NaN|undefined|Infinity/,
        );
      }
});

test('folded, every leaf has the right page on its back', () => {
  const { top, bottom } = zine.ORDER;
  // The two center columns fold into leaves along each row. The outer columns fold over the long middle line.
  const leaves = [
    [bottom[1], bottom[2]],
    [top[1], top[2]],
    [bottom[0], top[0]],
    [bottom[3], top[3]],
  ].map((pair) => pair.sort((a, b) => a - b).join(' '));
  assert.deepEqual(leaves.sort(), ['1 2', '3 4', '5 6', '7 8']);
  // Pages that face each other share an edge the paper folds on.
  const ring = [...bottom, ...[...top].reverse()];
  for (const [a, b] of zine.SPREADS.filter((pages) => pages.length === 2))
    assert.equal((ring.indexOf(b) - ring.indexOf(a) + 8) % 8, 1);
});

test('text stays inside its box and keeps every word', () => {
  for (const text of ['Hi', 'one two three '.repeat(13).trim(), 'Incomprehensibilities', 'First line\n\nThird line']) {
    const { size, lines } = zine.fit(text, 220, 300, 30);
    assert.equal(lines.join(' ').replace(/\s+/g, ' '), text.replace(/\s+/g, ' '));
    assert.ok(size > 4 && size <= 30);
    assert.ok(((lines.length - 1) * 1.24 + 0.95) * size <= 300.5, text);
  }
});

test('a link carries all eight pages, empty ones too', () => {
  const s = zine.clean({
    pages: ['A & B', '', 'Two\nlines', '50% #1', '', '', 'x=y', ''],
    paper: 'a4',
    look: 'light',
    pattern: 'dots',
    inks: 'plum',
  });
  assert.deepEqual(zine.fromHash(zine.toHash(s)), s);
  assert.equal(s.pages[2], 'Two\nlines');
});

test('odd input still makes a sheet', () => {
  for (const odd of [
    null,
    {},
    { pages: 'text', paper: '__proto__' },
    { pages: [null, 7, '<script>x</script>', '日本'] },
  ])
    assert.doesNotMatch(zine.sheet(odd), /NaN|undefined|<script/);
  assert.deepEqual(zine.missing('a 日\nb'), ['日']);
});

test('words can be read on both inks', () => {
  for (const [key, ink] of Object.entries(press.INKS)) {
    assert.ok(contrast('#ffffff', ink.a) >= 4, `white on ${key} is ${contrast('#ffffff', ink.a).toFixed(2)}`);
    assert.ok(contrast('#1d1f26', ink.b) >= 4.5, `dark on ${key} is ${contrast('#1d1f26', ink.b).toFixed(2)}`);
  }
});
