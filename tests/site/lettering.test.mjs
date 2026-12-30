import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from '../../scripts/lib/files.mjs';
const { drawable, measure, missing, write } = load('assets/lettering/lettering.js');

test('characters without an outline are named once and left out of the drawing', () => {
  assert.deepEqual(missing('日 Big 日 Sur'), ['日']);
  assert.equal(drawable('日Big Sur'), 'Big Sur');
  assert.equal(drawable(null), '');
});
test('a line is as wide as its letters', () => {
  assert.equal(measure('Big Sur'), measure('Big') + measure(' ') + measure('Sur'));
  assert.deepEqual(['a', 'a'].map(measure), [measure('a'), measure('a')], 'measure takes the text and nothing else');
});
test('a line draws with sound numbers', () => {
  assert.doesNotMatch(write('Low tide', 10.123, 20, 48), /NaN|undefined/);
});
