import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { contrast } from '../../scripts/lib/colors.mjs';
const require = createRequire(import.meta.url);
const cards = require('../../projects/title-cards/card.js');
const press = require('../../projects/night-press/press.js');

const CARD = {
  title: 'Día & noche #1: 50% off',
  small: 'Part two',
  size: 'tall',
  layout: 'side',
  tone: 'dark',
  word: 'a&b=c',
  pattern: 'dots',
  inks: 'plum',
  detail: 7,
  misprint: 5,
};

test('every size, layout and pattern draws, with sound numbers', () => {
  for (const size of Object.keys(cards.SIZES))
    for (const layout of Object.keys(cards.LAYOUTS))
      for (const pattern of Object.keys(press.PATTERNS))
        for (const small of ['', 'Small']) {
          assert.doesNotMatch(
            cards.render({ ...CARD, size, layout, pattern, small }),
            /NaN|undefined|Infinity/,
            [size, layout, pattern].join(' '),
          );
        }
});

test('a link carries the whole card', () => assert.deepEqual(cards.fromHash(cards.toHash(CARD)), cards.clean(CARD)));

test('a poster from Night Press keeps its print and gets a headline', () => {
  const print = press.clean({
    word: 'paper moon',
    pattern: 'orbits',
    inks: 'plum',
    format: 'phone',
    detail: 7,
    misprint: 9,
  });
  const card = cards.fromPrint(print);
  assert.deepEqual([card.title, card.size], ['Paper moon', 'tall']);
  for (const key of ['word', 'pattern', 'inks', 'detail', 'misprint']) assert.equal(card[key], print[key], key);
  assert.deepEqual(cards.fromHash(cards.toHash(card)), card);
  assert.equal(cards.fromPrint({ word: '日本' }).title, 'Your headline');
});

test('a card link from before prints had a detail still draws the same card', () => {
  const old = cards.fromHash(
    '#title=Hi&small=&size=slide&layout=band&tone=light&word=low%20tide&pattern=tides&inks=coral',
  );
  assert.deepEqual([old.detail, old.misprint], [4, 2]);
});

test('a fitted headline stays inside its box and keeps every word', () => {
  for (const text of [
    'Hi',
    'How to start before you feel ready',
    'Incomprehensibilities',
    'one two three four five six seven eight nine ten '.repeat(2).trim(),
  ]) {
    for (const [w, h] of [
      [1600, 300],
      [500, 900],
      [300, 120],
    ]) {
      const { size, lines } = cards.fit(text, w, h, 216);
      assert.equal(lines.join(' '), text);
      assert.ok(size > 0 && size <= 216);
      for (const line of lines) assert.ok((cards.measure(line) * size) / 1000 <= w + 0.01, `${line} is too wide`);
      assert.ok(size * ((lines.length - 1) * 1.1 + 0.95) <= h + 0.01, `${text} is too tall`);
    }
  }
});

test('odd input still makes a card, and the page can say what was left out', () => {
  assert.equal(cards.clean(null).title, 'Your headline');
  assert.equal(cards.clean({ title: 'a 日 b', size: 'constructor', layout: '__proto__' }).title, 'a b');
  assert.deepEqual(cards.missing('a 日日 🙂 b'), ['日', '🙂']);
  assert.doesNotMatch(cards.render({ title: '<script>alert(1)</script>' }), /<script|alert/);
});

test('every ink pair keeps large letters readable', () => {
  for (const [key, ink] of Object.entries(press.INKS))
    assert.ok(contrast(ink.a, ink.paper) >= 3, `${key} is ${contrast(ink.a, ink.paper).toFixed(2)}`);
});
