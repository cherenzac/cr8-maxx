import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const P = require('../../projects/push-too-hard/push.js');
const examples = require('../../projects/push-too-hard/examples.js');
const near = (a, b, gap = 1e-9) => assert.ok(Math.abs(a - b) < gap, `${a} is not near ${b}`);

test('the chances match picking every group by hand, and add up to 1', () => {
  // Of 5 answers there are 10 groups of 3. The best is in 6 of them, the second is best in 3, the third in 1.
  assert.deepEqual(
    P.chances(5, 3).map((v) => Math.round(v * 10)),
    [6, 3, 1, 0, 0],
  );
  for (const [N, n] of [
    [12, 1],
    [120, 32],
    [5000, 768],
  ])
    near(
      P.chances(N, n).reduce((a, b) => a + b),
      1,
      1e-7,
    );
  P.chances(9, 1).forEach((v) => near(v, 1 / 9));
});
test('best of n matches picking at random, many times', () => {
  const { answers } = P.read(examples.long);
  const { points } = P.push(answers);
  let s = 5;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rounds = 40000;
  let sum = 0;
  for (let r = 0; r < rounds; r++) {
    const left = [...answers];
    const group = Array.from({ length: 8 }, () => left.splice(Math.floor(next() * left.length), 1)[0]);
    const top = Math.max(...group.map((a) => a.judge));
    const tied = group.filter((a) => a.judge === top);
    sum += tied.reduce((t, a) => t + a.yours, 0) / tied.length;
  }
  near(points.find((p) => p.n === 8).yours, sum / rounds, 0.03);
});
test('the three made-up judges get the three answers', () => {
  const verdict = (text) => P.push(P.read(text).answers);
  const long = verdict(examples.long);
  assert.deepEqual([long.verdict, long.peak.n, long.last.n], ['falls', 4, 32]);
  assert.equal(verdict(examples.fair).verdict, 'climbs');
  assert.equal(verdict(examples.noise).verdict, 'stalls');
});
test('a judge that only guesses is rarely blamed or praised', () => {
  let s = 99;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const told = { falls: 0, climbs: 0, stalls: 0 };
  for (let i = 0; i < 60; i++) {
    const answers = Array.from({ length: 80 }, () => ({ judge: next(), yours: Math.ceil(next() * 5) }));
    told[P.push(answers, { seed: i }).verdict]++;
  }
  assert.ok(told.falls <= 6 && told.climbs <= 8, JSON.stringify(told));
});
test('it reads tabs, quotes, spaces, percents, pass and fail, headings, and names the lines it skips', () => {
  const { answers, skipped } = P.read('answer,judge,mine\n"Hello, you",8,4\nTwo\t70%\tpass\nThree 5 fail\n\nFour,x,2');
  assert.deepEqual(
    answers.map((a) => [a.name, a.judge, a.yours]),
    [
      ['Hello, you', 8, 4],
      ['Two', 70, 1],
      ['Three', 5, 0],
    ],
  );
  assert.deepEqual(skipped, [6]);
});
test('it gives no curve for a few answers, or for a judge that gives one score to all', () => {
  assert.equal(P.push([]).verdict, 'few');
  const flat = Array.from({ length: 20 }, (_, i) => ({ judge: 5, yours: i % 5 }));
  assert.equal(P.push(flat).verdict, 'same');
  assert.match(P.say(P.push(flat)), /can't pick a favorite/);
});
test('the command ends with 1 when quality falls, and 0 when it does not', () => {
  const file = fileURLToPath(new URL('../../projects/push-too-hard/push.js', import.meta.url));
  const go = (input) => spawnSync(process.execPath, [file, '-'], { input, encoding: 'utf8' });
  assert.equal(go(examples.long).status, 1);
  assert.match(go(examples.long).stdout, /Stop at best of 4\. Past it, the judge's score goes from 5\.05 to 9\.04/);
  assert.equal(go(examples.fair).status, 0);
});
