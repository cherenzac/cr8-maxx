import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const cards = createRequire(import.meta.url)('../../projects/place-cards/cards.js');

const CARD = { place: 'Café & desk', quiet: 5, steps: ['Fill a glass, slowly', '50% done? Stop #1', 'Lights off'] };

test('a link carries the whole card, and says whether to start it', () => {
  assert.deepEqual(cards.fromHash(cards.toHash(CARD, true)), { start: true, card: CARD });
  assert.deepEqual(cards.fromHash(cards.toHash(CARD)), { start: false, card: CARD });
});

test('steps come from lines, without bullets, numbers or blanks', () => {
  assert.deepEqual(cards.clean({ steps: '- One\n\n2. Two\n  3) Three  \n25 minutes of work' }).steps, [
    'One',
    'Two',
    'Three',
    '25 minutes of work',
  ]);
});

test('odd input becomes a safe card', () => {
  assert.deepEqual(cards.clean(null), { place: '', quiet: 0, steps: [] });
  assert.equal(cards.clean({ quiet: 7 }).quiet, 0);
  assert.equal(cards.clean({ steps: Array(40).fill('x') }).steps.length, cards.MOST);
  assert.equal(cards.clean({ steps: ['y'.repeat(500)] }).steps[0].length, cards.LONGEST);
});

test('progress runs from 0 to 1 and counts the quiet minutes once', () => {
  assert.equal(cards.progress(CARD, {}), 0);
  assert.equal(cards.progress(CARD, { quietDone: 1 }), 0.25);
  assert.equal(cards.progress(CARD, { quietDone: 1, stepsDone: 3 }), 1);
  assert.equal(cards.progress({ quiet: 0, steps: [] }, {}), 0);
});

test('the clock reads as minutes and seconds', () => assert.equal(cards.clock(65), '1:05'));
