import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { stories, waysHtml } from '../../projects/word-of-mouth/ways.mjs';
const { crowd, spread, brings, puzzle, close, share, squares, TRIES } = createRequire(import.meta.url)(
  '../../projects/word-of-mouth/crowd.js',
);
const people = crowd('town');
const seeds = Array.from({ length: 40 }, (_, i) => `s${i}`);
const mean = (options) =>
  seeds.reduce((sum, seed) => sum + spread(people, { ...options, seed }).total, 0) / seeds.length;

test('the same settings tell the same story', () => {
  assert.equal(people.length, 400);
  assert.deepEqual(
    spread(people, { tells: 4, joins: 5, seed: 'a' }),
    spread(crowd('town'), { tells: 4, joins: 5, seed: 'a' }),
  );
});

test('nobody joins twice, and everyone who joined heard it from someone who had it', () => {
  const s = spread(people, { tells: 6, joins: 5, seed: 'b' });
  assert.equal(new Set(s.rounds.flat()).size, s.total);
  s.from.forEach((i, j) => {
    if (i >= 0) assert.equal(s.when[i], s.when[j] - 1);
  });
});

test('the lesson is true: below one it stops, above one it reaches most people', () => {
  assert.ok(brings(4, 2) < 1 && brings(4, 5) > 1);
  assert.ok(mean({ tells: 4, joins: 2 }) < 20);
  assert.ok(mean({ tells: 4, joins: 2, first: 40 }) < 160);
  assert.ok(mean({ tells: 4, joins: 5 }) > 250);
  // The words on the page describe these exact runs.
  assert.equal(spread(people, { tells: 4, joins: 5, seed: 'a', limit: 1 }).total, 4);
  assert.ok(spread(people, { tells: 4, joins: 5, seed: 'c' }).total > 300);
  assert.ok(spread(people, { tells: 8, joins: 6, seed: 'q' }).total > 380);
});

test('every day for a year has a puzzle that can be solved', () => {
  for (let d = 0; d < 365; d += 9) {
    const iso = new Date(Date.UTC(2027, 0, 1 + d)).toISOString().slice(0, 10);
    const { target, first } = puzzle(iso, people);
    assert.deepEqual(puzzle(iso, people).target, target);
    let ways = 0;
    for (let tells = 1; tells <= 10; tells++)
      for (let joins = 1; joins <= 9; joins++)
        if (close(spread(people, { tells, joins, first, seed: iso }).total, target, 400)) ways++;
    assert.ok(ways > 0, iso);
  }
});

test('the shared result shows how it went and not the settings', () => {
  const text = share(
    '2026-12-29',
    [
      { tells: 4, joins: 5, total: 300 },
      { tells: 3, joins: 4, total: 181 },
    ],
    183,
    400,
    'https://example.com/',
  );
  assert.match(text, /^Word of Mouth, Dec 29: 2 of 4 tries\n/);
  assert.doesNotMatch(text, /183|300|181/);
  assert.equal([...squares(183, 183, 400)].length, 10);
  assert.equal(TRIES, 4);
});

test('all twelve stories link a source', () => {
  assert.equal(stories.length, 12);
  for (const [name, text, from] of stories) {
    assert.ok(text.length > 60 && from.length, name);
    for (const [, url] of from) assert.match(url, /^https:\/\//);
  }
  assert.doesNotMatch(waysHtml(), /NaN|undefined/);
});
