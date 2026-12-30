import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const R = createRequire(import.meta.url)('../../projects/run-it-again/rerun.js');

test('the same scores give the same runs, and the shares match the scores', () => {
  const s = { n: 50, a: 41, b: 43 };
  assert.deepEqual(R.runs(s, 50, 2), R.runs(s, 50, 2));
  const list = R.runs(s, 4000, 5);
  const mean = (k) => list.reduce((t, run) => t + run[k], 0) / list.length;
  assert.ok(Math.abs(mean(0) - 41) < 0.2 && Math.abs(mean(1) - 43) < 0.2);
  const c = R.count(list);
  assert.equal(c.first + c.second + c.tie, 4000);
});
test('the counts always add up, whatever people type', () => {
  for (const raw of [
    {},
    { n: 'x' },
    { n: 5, a: 9, b: -3 },
    { n: 10, a: 10, b: 10 },
    { n: 50, a: 41, b: 43, m: 3 },
    { n: 50, a: 0, b: 50 },
    { n: 7, a: 3, b: 6, m: 99 },
    { n: 1e9, a: 5, b: 6 },
  ]) {
    const s = R.clean(raw);
    const { onlyA, onlyB } = R.split(s);
    const both = s.a - onlyA;
    for (const v of [onlyA, onlyB, both, s.n - s.b - onlyA])
      assert.ok(Number.isInteger(v) && v >= 0, `${JSON.stringify(raw)} gives ${v}`);
    assert.equal(both + onlyB, s.b);
  }
});
test('the sign test matches sums done by hand', () => {
  assert.equal(R.luck({ n: 50, a: 40, b: 40 }), 1);
  assert.ok(Math.abs(R.luck({ n: 50, a: 40, b: 46, m: 6 }) - 2 / 64) < 1e-9); // six heads in six
  assert.ok(Math.abs(R.luck({ n: 50, a: 40, b: 46, m: 8 }) - (2 * 9) / 256) < 1e-9); // seven in eight
  assert.ok(R.luck({ n: 5000, a: 2000, b: 3000 }) < 1e-9);
});
test('the number of cases it asks for finds the gap about 8 times in 10', () => {
  const small = { n: 100, a: 60, b: 75 };
  const n = R.needed(small);
  const big = { n, a: Math.round(n * 0.6), b: Math.round(n * 0.75) };
  const s = R.clean(big);
  const { onlyA, onlyB } = R.split(s);
  // each run gets its own split of the cases that differ, and its own test
  let seed = 9;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  let found = 0;
  for (let i = 0; i < 600; i++) {
    let [x, y] = [0, 0];
    for (let k = 0; k < n; k++) {
      const u = next() * n;
      if (u < onlyA) x++;
      else if (u < onlyA + onlyB) y++;
    }
    const p = R.luck({ n: 5000, a: 2000 + x, b: 2000 + y, m: x + y });
    if (p < 0.05 && y > x) found++;
  }
  assert.ok(found / 600 > 0.7 && found / 600 < 0.88, `found ${found} of 600 with ${n} cases`);
});
test('it reads pasted results, and says which lines it skipped', () => {
  const got = R.parse('case,old,new\n1,1,0\nq2,pass,pass\nq3\tfail\tpass\n\nno marks here\nyes yes');
  assert.deepEqual([got.n, got.a, got.b, got.m, got.skipped], [4, 3, 3, 2, [1, 6]]);
  assert.deepEqual(
    got.differ.map((c) => c.line),
    [2, 4],
  );
});
test('a link brings back the same settings, and leaves a guess as a guess', () => {
  const s = R.clean({ n: 80, a: 50, b: 60, m: 14, first: 'v1 & co', second: 'v2' });
  assert.deepEqual(R.fromHash(R.toHash(s)), s);
  assert.equal(R.fromHash(R.toHash({ n: 80, a: 50, b: 60 })).known, false);
});
