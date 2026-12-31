import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const N = createRequire(import.meta.url)('../../projects/before-anyone-notices/notice.js');
const near = (a, b, part) => assert.ok(Math.abs(a - b) <= Math.abs(b) * part, `${a} is not near ${b}`);

test('it matches breaking the AI 20,000 times', () => {
  const s = { actions: 2400, wrong: 5, check: 2, spot: 80, wait: 10, stop: 2, cost: 1 };
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const harm = Array.from({ length: 20000 }, () => {
    let bad = 1;
    while (!(next() < 0.02 && next() < 0.8)) bad++; // checked, and spotted
    return bad + ((2400 * 0.05) / 24) * 12;
  }).sort((a, b) => a - b);
  const { harm: said } = N.once(s);
  near(harm.reduce((a, b) => a + b) / harm.length, said.average, 0.02);
  near(harm[10000], said.usual, 0.03);
  near(harm[19000], said.bad, 0.03);
});
test('the best share to check is the cheapest of all shares', () => {
  for (const s of [{}, { cost: 900, actions: 120, look: 6 }, { cost: 5, actions: 10000, often: 12 }]) {
    const best = N.best(s);
    const total = (check) => N.year({ ...s, check }).total;
    for (const other of [best * 0.5, best * 0.9, best * 1.1, best * 2]) assert.ok(total(best) <= total(other) + 1e-6);
  }
  near(N.best({ cost: 400 }), N.best({ cost: 100 }) * 2, 1e-9);
});
test('checking everything catches the first one, and checking nothing never does', () => {
  assert.equal(N.once({ check: 100, spot: 100 }).before.average, 1);
  assert.equal(N.once({ check: 0 }).harm.usual, Infinity);
  assert.deepEqual(N.changes({ check: 0 }), []);
  assert.equal(N.best({ often: 0 }), 0);
  assert.equal(N.best({ look: 0 }), 100);
});
test('how fast the AI works changes what comes after the first catch, not before', () => {
  const [slow, fast] = [N.once({ actions: 100 }), N.once({ actions: 10000 })];
  assert.deepEqual(slow.before, fast.before);
  near(fast.after, slow.after * 100, 1e-9);
});
test('odd settings go to the nearest one that works, and a link brings them back', () => {
  const s = N.clean({ actions: -5, wrong: 'x', check: 900, cost: '' });
  assert.deepEqual([s.actions, s.wrong, s.check, s.cost], [1, 5, 100, 40]);
  assert.deepEqual(N.fromHash(N.toHash(s)), s);
  assert.equal(N.fromHash('#other=1'), null);
});
