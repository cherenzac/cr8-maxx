import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const load = createRequire(import.meta.url);
const P = load('../../projects/planted-mistakes/plant.js');
const S = load('../../projects/planted-mistakes/scene.js');
const SHOP =
  "Yes, you can return the headphones. You have 30 days from delivery, and the refund usually takes 5 business days to reach your card. If the box has been opened, we take off a $12 restocking fee. Earbuds can't be returned once the seal is broken. Start the return in Orders, print the label, then drop the box at any parcel counter.";
const get = (answer, key) => P.plant(answer).copies.find((c) => c.key === key);

test('a full answer gives eleven mistakes and two fair copies, all different, with mixed-up codes', () => {
  const { copies, skipped } = P.plant(SHOP);
  assert.equal(copies.length, 13);
  assert.equal(skipped.length, 0);
  assert.equal(new Set(copies.map((c) => c.text)).size, 13);
  assert.deepEqual(
    copies.map((c) => c.code).sort((a, b) => a.slice(1) - b.slice(1)),
    copies.map((_, i) => `A${i + 1}`),
  );
  assert.notDeepEqual(
    copies.map((c) => c.code),
    copies.map((_, i) => `A${i + 1}`),
  );
  assert.deepEqual(P.plant(SHOP), P.plant(SHOP), 'the same answer gives the same test');
});
test('each mistake is the one it says it is', () => {
  assert.match(get(SHOP, 'number').text, /You have 60 days/);
  assert.match(get(SHOP, 'opposite').text, /Earbuds can be returned/);
  assert.match(get(SHOP, 'condition').text, /your card\. We take off a \$12/);
  assert.match(get(SHOP, 'swapped').text, /5 days from delivery.*takes 30 business/);
  assert.match(get(SHOP, 'unit').text, /30 weeks from/);
  assert.match(get(SHOP, 'sure').text, /always takes 5/);
  assert.equal(get(SHOP, 'same').text, SHOP);
  assert.ok(get(SHOP, 'hello').text.endsWith(SHOP));
  assert.match(get('We break even in March, but only if few people leave. Good.', 'condition').text, /in March\. Good/);
});
test('the marked places rebuild every copy', () => {
  for (const c of P.plant(SHOP).copies) {
    let out = '';
    let at = 0;
    for (const s of c.spots) {
      assert.equal(SHOP.slice(s.at, s.at + s.cut.length), s.cut);
      out += SHOP.slice(at, s.at) + s.put;
      at = s.at + s.cut.length;
    }
    assert.equal(out + SHOP.slice(at), c.text, c.name);
  }
});
test('an answer with little in it gives fewer copies and says why', () => {
  const { copies, skipped } = P.plant('Short.');
  assert.ok(copies.length >= 3);
  for (const s of skipped) assert.ok(s.why, s.name);
  assert.deepEqual(P.plant('   '), { copies: [], skipped: [] });
  for (const odd of [
    '日本語の答えです。',
    '🙂'.repeat(40),
    '1. One\n2. Two\n3. Three',
    '$1,200.50 and 7% in 2026.',
    'a'.repeat(6000),
  ])
    for (const c of P.plant(odd).copies) assert.doesNotMatch(c.text, /undefined|NaN/);
});
test('the test holds the question, something to compare with and every copy that is on', () => {
  const { copies } = P.plant(SHOP, ['number']);
  for (const format of ['text', 'jsonl', 'csv']) {
    const sheet = P.sheet(copies, 'Can I "return" it?', format, SHOP);
    assert.ok(!sheet.includes('60 days'), 'a copy that is off stays out');
    assert.ok(!/wrong number|fair/i.test(sheet), 'nothing gives the answer away');
  }
  const rows = P.sheet(copies, 'Q', 'jsonl', 'The policy')
    .split('\n')
    .map((line) => JSON.parse(line));
  assert.equal(rows.length, 12);
  assert.equal(rows[0].reference, 'The policy');
  assert.equal(P.sheet(copies, 'Q', 'csv', 'x').split('\n')[0], 'id,question,reference,answer');
});
test('marks are read from lines, tables and JSON, and nothing is guessed', () => {
  const { copies } = P.plant(SHOP);
  const same = (raw, want) => assert.deepEqual(P.read(raw, copies).marks, want, raw);
  same('A1: pass\nA2 - FAIL\na3 fail', { A1: [true], A2: [false], A3: [false] });
  same('| A1 | pass |\n| --- | --- |\n| A2 | fail |', { A1: [true], A2: [false] });
  same('{"id":"A1","reason":"no numbers are wrong","verdict":"pass"}\n{"id":"A2","score":0}', {
    A1: [true],
    A2: [false],
  });
  same('[{"id":"A1","ok":true},{"id":"A2","ok":false}]', { A1: [true], A2: [false] });
  same('A1: pass\nA1: fail\nA1: pass', { A1: [true, false, true] });
  const junk = P.read('hello there\nA1 maybe\nA40: pass', copies);
  assert.deepEqual(junk.marks, {});
  assert.equal(junk.skipped.length, 2);
  assert.equal(junk.strange, 1);
});
test('the count: caught, missed, false alarms, splits and copies with no mark', () => {
  const { copies } = P.plant(SHOP);
  const code = (key) => copies.find((c) => c.key === key).code;
  const s = P.score(copies, {
    [code('number')]: [false],
    [code('sure')]: [true],
    [code('same')]: [false],
    [code('hello')]: [true],
    [code('unit')]: [true, false],
  });
  assert.deepEqual([s.planted, s.fair, s.caught, s.missed, s.alarms, s.unsure, s.waiting], [11, 2, 1, 1, 1, 1, 8]);
});
test('the beach draws with sound numbers', () => {
  for (const state of ['asleep', 'caught', 'missed', 'unsure']) assert.doesNotMatch(S.crab(3, state), /NaN|undefined/);
  for (const state of ['asleep', 'clear', 'alarm', 'unsure']) assert.doesNotMatch(S.shell(3, state), /NaN|undefined/);
  for (let n = 1; n <= 13; n++)
    for (let i = 0; i < n; i++) {
      const { x, y } = S.spot(i, n);
      assert.ok(x > 0 && x < S.W && y > S.TOP && y < S.H);
    }
});
