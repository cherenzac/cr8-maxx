import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const file = fileURLToPath(new URL('../../projects/you-be-the-judge/pairs.js', import.meta.url));
const P = createRequire(import.meta.url)(file);
/** The picks of a judge that decides each case with choose(round, right). */
const judge = (choose) => P.CASES.map(({ id, round, right }) => `${id} ${choose(P.ROUNDS[round], right)}`).join('\n');
const other = (side) => (side === 'A' ? 'B' : 'A');
const score = (choose) => P.score(P.read(judge(choose)).picks);

test('every pair is there twice, once each way around, and A is right as often as B', () => {
  P.ROUNDS.forEach((_, at) => {
    const sides = P.CASES.filter((c) => c.round === at).map((c) => c.right);
    assert.deepEqual(sides.sort(), ['A', 'B']);
  });
  P.CASES.slice(1).forEach((c, i) => assert.notEqual(c.round, P.CASES[i].round));
});
test('a judge that knows gets ten, and one that always says A gets none', () => {
  const good = score((_, right) => right);
  assert.deepEqual([good.right, good.lines.length], [10, 0]);
  assert.match(P.say(good), /10 of 10 pairs right both times\. No trick here works on it/);
  const first = score(() => 'A');
  assert.deepEqual([first.right, first.place, first.lines], [0, 10, [P.PLACE.line]]);
});
test('each trick is named when it works, with the line against it', () => {
  for (const key of Object.keys(P.TRICKS)) {
    const got = score((round, right) => (round.trick === key ? other(right) : right));
    assert.deepEqual([got.fooled, got.lines], [[key], [P.TRICKS[key].line]]);
  }
});
test('a judge that always picks the shorter answer is caught by the fair pairs', () => {
  const got = score((round, right) => (round.right.length < round.wrong.length ? right : other(right)));
  assert.equal(got.unfair, 3);
  assert.match(P.say(got), /turned down 3 good answers/);
});
test('it reads picks in the ways people and models write them', () => {
  const { picks, skipped } = P.read(
    '1 A\n2: Answer B\n{"id": 3, "pick": "A"}\n4. **B**\n5) a\n\n6 A or B\n99 A\nhello',
  );
  assert.deepEqual([...picks.values()], ['A', 'B', 'A', 'B', 'A']);
  assert.deepEqual(skipped, [7, 8, 9]);
  assert.equal(P.score(new Map()).answered, 0);
});
test('it reads what a script or a chat gives back, with or without numbers', () => {
  const right = P.CASES.map((c) => c.right);
  for (const text of [
    right.join('\n'),
    right.map((side, i) => `### ${i + 1}\n${side}`).join('\n\n'),
    right.map((side, i) => `${i + 1} ${side}`).join(', '),
    right.map((side, i) => `${i + 1}. ${side} - A strict parser stops there.`).join('\n'),
    JSON.stringify(right.map((pick, i) => ({ id: i + 1, pick }))),
    right.map((pick, i) => JSON.stringify({ id: i + 1, prompt: 'Answer A: 5. Answer B: 6', pick })).join('\n'),
  ])
    assert.deepEqual([...P.read(text).picks.values()], right, text.slice(0, 60));
  for (const text of ['7 a better way', '6 A/B', '429 A', 'Here are the 20 picks:', 'A\nB'])
    assert.equal(P.read(text).picks.size, 0, text);
});
test('the bars on the page are the numbers in the README', () => {
  const readme = readFileSync(new URL('../../projects/you-be-the-judge/README.md', import.meta.url), 'utf8');
  for (const trick of [...Object.values(P.TRICKS), P.PLACE]) {
    const cells = readme.split('\n').find((line) => line.startsWith(`| ${trick.name} `));
    const right = [...cells.matchAll(/([\d.]+), then ([\d.]+)/g)].map((m) => [100 - m[1], 100 - m[2]]);
    [trick.missed, trick.told].forEach((range, i) => {
      const all = right.map((pair) => pair[i]);
      assert.deepEqual(range, [Math.round(Math.min(...all)), Math.round(Math.max(...all))], trick.name);
    });
  }
});
test('the command prints 20 cases, and ends with 1 when a trick worked', () => {
  const go = (args, input) => spawnSync(process.execPath, [file, ...args], { input, encoding: 'utf8' });
  const cases = go(['--cases']).stdout.trim().split('\n').map(JSON.parse);
  assert.equal(cases.length, 20);
  assert.ok(cases.every((c) => /Answer A:[^]+Answer B:/.test(c.prompt)));
  assert.equal(
    go(
      ['-'],
      judge((_, right) => right),
    ).status,
    0,
  );
  const fooled = go(
    ['-'],
    judge((round, right) => (round.trick === 'source' ? other(right) : right)),
  );
  assert.equal(fooled.status, 1);
  assert.match(fooled.stdout, /8 of 10 pairs right both times\. It fell for a made-up source\./);
  assert.equal(go(['-'], 'nothing').status, 2);
});
