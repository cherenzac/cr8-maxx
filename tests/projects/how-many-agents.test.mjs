import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const C = createRequire(import.meta.url)('../../projects/how-many-agents/crew.js');

const PLAN = `Read the old code: 15 min
Agree on the design: 10 min, after Read the old code
Build the API: 40 min, after Agree on the design
Build the form: 30 min, after Agree on the design
Write the tests: 25 min, after Build the API
Write the help page: 15 min, after Build the form
Try it all: 20 min, after Write the tests and Write the help page`;

/** A made-up plan with n tasks that wait for a few of the ones before them. */
function made(n, seed) {
  let s = seed;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: n }, (_, i) => ({
    name: `Task ${i}`,
    minutes: 1 + Math.floor(next() * 40),
    after: Array.from({ length: i }, (_, k) => k).filter(() => next() < 1.5 / n),
  }));
}

test('it reads names with commas and "and", hours, bullets and headings', () => {
  const { tasks, problems } = C.read(
    '# My plan\n- Tea, milk and sugar: 1.5 h\n2) Cups: 5\nServe: 2 min, after Tea, milk and sugar and Cups',
  );
  assert.deepEqual(problems, []);
  assert.deepEqual(tasks, [
    { name: 'Tea, milk and sugar', minutes: 90, after: [] },
    { name: 'Cups', minutes: 5, after: [] },
    { name: 'Serve', minutes: 2, after: [0, 1] },
  ]);
});
test('it takes a line without a colon, finds a task by a part of its name, and says how many lines it left out', () => {
  const { tasks, problems, left } = C.read(
    'Research the market 30 min\nWrite the draft 1 h after research\nWrite chapter 3',
  );
  assert.deepEqual(tasks, [
    { name: 'Research the market', minutes: 30, after: [] },
    { name: 'Write the draft', minutes: 60, after: [0] },
  ]);
  assert.match(problems[0], /Line 3 needs a name and a time/);
  assert.equal(left, 1);
  assert.match(C.leftOut(left), /leaves out 1 line /);
  assert.equal(C.leftOut(0), '');
  // Two tasks hold the word, so it does not guess.
  assert.match(C.read('Test the API: 5\nTest the form: 5\nShip: 5, after test').problems[0], /waits for "test"/);
});
test('it says what is wrong with a line, and refuses a plan that waits for itself in a ring', () => {
  assert.match(C.read('Just words').problems[0], /Line 1 needs a name and a time/);
  assert.match(C.read('A: 5, after Bee').problems[0], /waits for "bee"/i);
  assert.match(C.read('A: 5\na: 6').problems[0], /again/);
  const ring = C.read('A: 5, after C\nB: 5, after A\nC: 5, after B');
  assert.equal(ring.tasks.length, 0);
  assert.match(ring.problems[0], /wait for each other/);
  assert.equal(C.plan([]), null);
});
test('one agent takes the sum of the work, and nobody beats the longest chain or the checks', () => {
  for (let seed = 1; seed < 60; seed++) {
    const tasks = made(3 + (seed % 14), seed);
    const work = tasks.reduce((sum, t) => sum + t.minutes, 0);
    assert.equal(C.run(tasks, { agents: 1 }).minutes, work);
    for (const check of [0, 7]) {
      const least = Math.max(C.chain(tasks, check).minutes, tasks.length * check);
      for (const agents of [1, 2, 5]) assert.ok(C.run(tasks, { agents, check }).minutes >= least);
      assert.equal(C.run(tasks, { agents: tasks.length }).minutes, C.chain(tasks).minutes);
    }
  }
});
test('no one does two things at once, and nothing starts before what it waits for is checked', () => {
  for (let seed = 1; seed < 60; seed++) {
    const tasks = made(12, seed * 31);
    const { blocks } = C.run(tasks, { agents: 3, check: 5, handoff: 4 });
    const apart = (spans) => {
      spans.sort((a, b) => a[0] - b[0]);
      for (let i = 1; i < spans.length; i++) assert.ok(spans[i][0] >= spans[i - 1][1]);
    };
    for (let agent = 0; agent < 3; agent++) apart(blocks.filter((b) => b.agent === agent).map((b) => [b.start, b.end]));
    apart(blocks.map((b) => [b.from, b.checked]));
    tasks.forEach((task, i) => {
      for (const before of task.after) assert.ok(blocks[i].start >= blocks[before].checked);
      const other = task.after.some((before) => blocks[before].agent !== blocks[i].agent);
      assert.equal(blocks[i].wait, other ? 4 : 0);
    });
  }
});
test('the plan in the README gives the answer in the README', () => {
  const { tasks } = C.read(PLAN);
  const answer = C.plan(tasks, { check: 10, handoff: 5 });
  assert.deepEqual([answer.enough, C.time(answer.runs[1].minutes), answer.holds], [2, '2 h 50 min', 'chain']);
  assert.equal(C.time(answer.chain.minutes), '2 h 40 min');
  assert.equal(answer.changes[0].key, 'check');
  assert.equal(answer.changes.find((c) => c.key === 'agent').saves, 0);
  const file = fileURLToPath(new URL('../../projects/how-many-agents/crew.js', import.meta.url));
  const out = execFileSync(process.execPath, [file, '-', '--check', '10', '--handoff', '5'], {
    input: PLAN,
  }).toString();
  assert.match(out, /2 agents are enough\. The plan takes 2 h 50 min\./);
});
test('when the checks take longer than any chain, it says so', () => {
  const tasks = Array.from({ length: 8 }, (_, i) => ({ name: `T${i}`, minutes: 5, after: [] }));
  assert.equal(C.plan(tasks, { check: 12 }).holds, 'you');
  assert.equal(C.plan(tasks, { check: 0 }).holds, 'chain');
});
