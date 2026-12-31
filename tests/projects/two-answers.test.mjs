import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const T = createRequire(import.meta.url)('../../projects/two-answers/two.js');
const sure = (a, b) =>
  T.look([
    { name: 'a.md', text: a },
    { name: 'b.md', text: b },
  ]).groups.filter((g) => g.sure);

test('it finds two answers to one question', () => {
  for (const [a, b] of [
    ['Refunds take 10 days.', 'Refunds take 3 days.'],
    ['The store is open on Sundays.', 'The store is closed on Sundays.'],
    ['Orders over $50 ship free.', 'Orders over $35 ship free.'],
    ['Gift cards can be returned.', 'Gift cards cannot be returned.'],
    ['The limit is 5,000 requests a minute.', 'The limit is 2k requests a minute.'],
    ['Returns are free.', 'Returns are not free.'],
    ['We ship to Canada.', 'We do not ship to Canada.'],
    ['We offer refunds.', "We don't offer any refunds."],
    ['You can cancel online.', 'You cannot cancel online.'],
    ['Two-factor sign-in is required for admins.', 'Two-factor sign-in is optional for admins.'],
    ['The fee is 2.5% of the order.', 'The fee is 3 percent of the order.'],
  ])
    assert.equal(sure(a, b).length, 1, `${a} / ${b}`);
});
test('it stays quiet when both can be true', () => {
  for (const [a, b] of [
    ['Send an item back within two weeks.', 'Send an item back within 14 days.'],
    ['Refunds take 3 to 5 days.', 'Refunds take 4 days.'],
    ['Delivery takes 90 minutes.', 'Delivery takes 1.5 hours.'],
    ['The Basic plan costs $10 a month.', 'The Pro plan costs $25 a month.'],
    ['Lesson 1 of 14', 'Lesson 2 of 14'],
    ['Last updated March 3, 2026', 'Last updated May 9, 2026'],
    ["If you don't pay, the account is closed.", 'If you pay late, the account is closed.'],
    ['If you plan to publish, a name is required.', "If you don't plan to publish, a name is optional."],
    ['We ship to Canada.', 'We do not ship plants to Canada.'],
    ['See step 2 of the setup guide.', 'See step 5 of the setup guide.'],
    ['Refunds take 10 days.', 'Our office has 3 floors.'],
    ['# Basic plan\nIt costs $10 a month.', '# Pro plan\nIt costs $25 a month.'],
  ])
    assert.equal(sure(a, b).length, 0, `${a} / ${b}`);
});
test('three pages about one thing are one finding, with every answer', () => {
  const { groups } = T.look(['3', '5', '10'].map((n) => ({ name: `${n}.md`, text: `Refunds take ${n} days.` })));
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].answers, ['3 days', '5 days', '10 days']);
});
test('it gives the right line, and leaves out code', () => {
  const page =
    '# Help\n\nHello there, and welcome.\nMore words here.\nRefunds take 10 days.\n\n```\nRefunds take 99 days.\n```\n';
  const [found] = sure(page, 'Refunds take 3 days.');
  assert.equal(found.places[0].line, 5);
  assert.deepEqual(found.answers, ['10 days', '3 days']);
});
test('empty pages and odd text do no harm', () => {
  assert.deepEqual(T.look([]), { statements: 0, groups: [] });
  assert.equal(T.look([{ name: 'x', text: '$ % 1.2.3 :: | --- | "" 🙂 1,0,0' }]).groups.length, 0);
});
test('the command reads a folder and ends with 1 when it finds something', () => {
  const file = fileURLToPath(new URL('../../projects/two-answers/two.js', import.meta.url));
  const folder = mkdtempSync(join(tmpdir(), 'two-'));
  writeFileSync(join(folder, 'a.md'), 'Refunds take 10 days.');
  const go = (...args) => spawnSync(process.execPath, [file, ...args], { encoding: 'utf8' });
  assert.equal(go(folder).status, 0);
  writeFileSync(join(folder, 'b.md'), 'Refunds take 3 days.');
  assert.equal(go(folder).status, 1);
  assert.match(go(folder).stdout, /Disagree: 10 days or 3 days/);
  assert.equal(JSON.parse(go(folder, '--json').stdout).groups.length, 1);
  assert.equal(go(join(folder, 'missing')).status, 2);
});
