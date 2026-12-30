import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const J = createRequire(import.meta.url)('../../projects/second-judge/judge.js');
const near = (a, b, by = 0.0006) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);

test('agreement, luck and kappa match worked examples from elsewhere', () => {
  // University of York, 94 children: agreement 0.915, luck 0.572, kappa 0.801, range 0.67 to 0.93
  const york = { both: 61, away: 2, through: 6, caught: 25 };
  const s = J.sums(york);
  near(s.agree, 0.915);
  near(s.luck, 0.572);
  near(s.beyond, 0.801);
  const [lo, hi] = J.range(york, { many: 4000 });
  near(lo, 0.67, 0.03);
  near(hi, 0.93, 0.03);
  // Wikipedia, 50 grants: agreement 0.7, luck 0.5, kappa 0.4
  near(J.sums({ both: 20, away: 5, through: 10, caught: 15 }).beyond, 0.4, 1e-9);
});
test('the three examples agree 90 times in 100 and are nothing alike', () => {
  const [soft, yes, keen] = [
    { both: 88, through: 8, away: 2, caught: 2 },
    { both: 90, through: 10 },
    { both: 45, through: 5, away: 5, caught: 45 },
  ].map(J.sums);
  for (const s of [soft, yes, keen]) {
    assert.equal(s.agree, 0.9);
    assert.equal(s.n, 100);
  }
  near(soft.beyond, 0.2424);
  near(yes.beyond, 0, 1e-9);
  near(keen.beyond, 0.8, 1e-9);
  assert.deepEqual([soft, yes, keen].map(J.verdict), ['unsure', 'constant', 'beyond']);
});
test('marks that cannot answer the question say so, and no sum breaks', () => {
  const cases = [
    [{}, 'empty'],
    [{ both: 9 }, 'same'],
    [{ caught: 9 }, 'same'],
    [{ both: 5, away: 4 }, 'one-sided'],
    [{ through: 5, caught: 4 }, 'one-sided'],
    [{ through: 9 }, 'one-sided'],
    [{ away: 9 }, 'one-sided'],
    [{ both: 5, through: 4 }, 'constant'],
    [{ away: 5, caught: 4 }, 'constant'],
    [{ both: 5, caught: 4 }, 'perfect'],
    [{ through: 5, away: 5 }, 'none'],
    [{ both: 1, through: 1, away: 1, caught: 1 }, 'none'],
    [{ both: 5000, through: 5000, away: 5000, caught: 5000 }, 'none'],
    [{ both: 'x', through: -4, away: null, caught: 1e9 }, 'same'],
  ];
  for (const [raw, word] of cases) {
    assert.equal(J.verdict(raw), word, JSON.stringify(raw));
    const s = J.sums(raw);
    for (const [k, v] of Object.entries(s))
      assert.ok(
        k === 'beyond' && v === null ? word === 'same' || word === 'empty' : Number.isFinite(v),
        `${JSON.stringify(raw)}: ${k} is ${v}`,
      );
    const r = J.range(raw, { many: 50 });
    if (r) assert.ok(r[0] <= r[1] && r[0] >= -1 && r[1] <= 1);
  }
});
test("the range for a share is Wilson's", () => {
  const [lo, hi] = J.share(8, 10);
  near(lo, 0.4902);
  near(hi, 0.9433);
  assert.equal(J.share(0, 0), null);
  assert.equal(J.share(0, 20)[0], 0);
  assert.equal(J.share(20, 20)[1], 1);
});
test('it reads columns from a sheet, with headings, blank rows and commas in the text', () => {
  const got = J.parse(
    'case\tyou\tjudge\r\nHi, there\tpass\tpass\r\n\r\n"Say ""no"""\tfail\tpass\n\t\t\nLast\t0\t1\t\n',
  );
  assert.deepEqual([got.n, got.head, got.both, got.through], [2, 1, 1, 1]);
  assert.deepEqual(
    got.cases.map((c) => c.text),
    ['Hi, there', 'Say "no"'],
  );
  const csv = J.parse('"Yes, we can",fail,PASS\nPlain,Yes,No\n,1,1\n,,\nq4;0;0');
  assert.deepEqual([csv.through, csv.away, csv.both, csv.caught, csv.skipped.length], [1, 1, 1, 1, 0]);
  assert.equal(csv.cases[0].text, 'Yes, we can');
});
test('a line with a mark missing is skipped and named, never guessed', () => {
  const got = J.parse('1,pass,pass\n0,fail\n1,pass,\n1,,fail\n2,fail,fail\n3,fail,maybe\nno thanks, pass');
  assert.deepEqual([got.n, got.both, got.caught, got.skipped], [2, 1, 1, [2, 3, 4, 6, 7]]);
  assert.deepEqual(J.parse('pass fail\npass\n1 0\nq7 yes no\nI think the answer is yes no').skipped, [2, 5]);
  assert.equal(J.parse('').n, 0);
  assert.equal(J.parse('\n \n').n, 0);
  assert.equal(J.parse('hello').n, 0);
});
test('every case lands in one pile, and turning the columns round moves only the mistakes', () => {
  const got = J.parse('a,pass,pass\nb,fail,pass\nc,pass,fail\nd,fail,pass\ne,fail,fail');
  assert.equal(
    J.KEYS.reduce((t, k) => t + got[k], 0),
    got.n,
  );
  assert.deepEqual(J.swap(got), { both: 1, through: 1, away: 2, caught: 1 });
  near(J.sums(got).beyond, J.sums(J.swap(got)).beyond, 1e-9);
});
test('a link brings back the same counts and nothing else', () => {
  const s = J.clean({ both: 12, through: 3, away: 1, caught: 9 });
  assert.deepEqual(J.fromHash(J.toHash(s)), s);
  assert.equal(J.fromHash(''), null);
  assert.equal(J.fromHash('#word=hi'), null);
  assert.deepEqual(J.fromHash('#both=<b>&caught=4'), { both: 0, through: 0, away: 0, caught: 4 });
});
