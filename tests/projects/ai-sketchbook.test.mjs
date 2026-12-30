import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import course from '../../projects/ai-sketchbook/course.mjs';
import { lessons, plan } from '../../projects/ai-sketchbook/pages.mjs';
import { INK, NIGHT } from '../../projects/ai-sketchbook/kit.mjs';
import { contrast } from '../../scripts/lib/colors.mjs';
const here = fileURLToPath(new URL('../../projects/ai-sketchbook/', import.meta.url));
const sums = createRequire(import.meta.url)('../../projects/ai-sketchbook/sums.js');
const near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);

test('every lesson file is in the course once, and none is still in the plan', () => {
  const files = readdirSync(`${here}lessons`)
    .map((f) => f.replace('.mjs', ''))
    .sort();
  assert.deepEqual(course.flatMap((part) => part.lessons).sort(), files);
  for (const p of plan) {
    assert.ok(!files.includes(p.slug), `${p.slug} is written: take it out of plan.json`);
    assert.ok(
      course.some((part) => part.name === p.part),
      `${p.slug} names a part that does not exist`,
    );
    assert.ok(p.title && p.idea);
  }
  assert.equal(new Set(plan.map((p) => p.slug)).size, plan.length);
});

test('every lesson has all its parts', () => {
  const log = readFileSync(`${here}../../CHANGELOG.md`, 'utf8');
  for (const l of lessons) {
    for (const key of ['title', 'short', 'thumb', 'label', 'mistake']) assert.ok(l[key], `${l.slug} needs ${key}`);
    assert.ok(l.steps.length >= 3 && l.steps.length <= 5, `${l.slug} has ${l.steps.length} steps`);
    for (const step of l.steps) assert.ok(step.split(' ').length <= 36, `${l.slug}: a step is too long`);
    assert.ok(l.short.split(' ').length <= 34, `${l.slug}: the definition is too long`);
    assert.ok(l.why.length && l.do.length >= 3 && Object.keys(l.words).length >= 3 && l.check.length === 2, l.slug);
    assert.ok(
      l.sources.length && l.sources.every(([name, url]) => name && url.startsWith('https://')),
      `${l.slug} needs a source`,
    );
    assert.ok(log.includes(`## ${l.added}`), `${l.slug} was added on ${l.added}, which is not in the changelog`);
  }
});

test('sketches draw with sound numbers and known colors', () => {
  for (const l of lessons) {
    const svg = l.art.svg(l.label);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, l.slug);
    for (const [, name] of svg.matchAll(/var\(--sk-(\w+)\)/g))
      assert.ok(INK[name] && NIGHT[name], `${l.slug}: no color ${name}`);
    for (const file of [`sketches/${l.slug}.svg`, `share/${l.slug}.svg`])
      assert.doesNotMatch(readFileSync(here + file, 'utf8'), /data-|undefined|NaN/, file);
  }
  assert.ok(existsSync(`${here}share/ai-sketchbook.png`));
});

test('words in the sketches can be read by day and by night', () => {
  for (const colors of [INK, NIGHT]) {
    for (const back of ['paper', 'white', 'stone']) assert.ok(contrast(colors.pen, colors[back]) >= 4.5, back);
    for (const back of ['sun', 'coral', 'sea', 'leaf']) assert.ok(contrast(colors.word, colors[back]) >= 4.5, back);
    for (const name of ['soft', 'red']) assert.ok(contrast(colors[name], colors.paper) >= 4, name);
  }
});

test('the sums are right', () => {
  assert.deepEqual(sums.tokens({ sent: 6000, back: 400, sentPrice: 3, backPrice: 15, calls: 1000 }), {
    sent: 18,
    back: 6,
  });
  const loop = sums.loop({ turns: 4, start: 1000, more: 1000 });
  assert.equal(loop.total, 10000);
  assert.equal(loop.last, 4000);
  near(loop.saved, 4 * 1250 + 6000 * 0.1);
  const c = sums.caching({ shared: 20000, question: 300, calls: 100, price: 3 });
  near(c.none, 6.09);
  near(c.top, 7.59);
  near(c.end, 0.075 + 99 * 0.006 + 0.09);
  assert.equal(sums.saving({}), 72);
  near(
    sums.saving({ less: true, reuse: true, shorter: true, wait: true, small: true }),
    ((900 + 3000) * 3 + 400 * 15) / 1000 / 10,
  );
  near(sums.routing({ requests: 100, easy: 50, strong: 0.1, small: 0.01, failed: 10 }).routed, 50 * 0.02 + 5);
  const [low, high] = sums.range(16, 20);
  near(low, 0.584, 0.001);
  near(high, 0.919, 0.001);
  near(sums.finished({ price: 0.02, finish: 60, fix: 4 }), 1.62);
  near(sums.finished({ price: 0.1, finish: 95, fix: 4 }), 0.3);
});

test('cutting a sentence into pieces loses nothing', () => {
  for (const text of [
    'How does a pelican decide what to eat for breakfast?',
    'Prices: $1,234.50!',
    '  café crème ',
    '12345678',
    'extraordinarily',
  ])
    assert.equal(sums.pieces(text).join(''), text.trimEnd());
  assert.deepEqual(sums.pieces(''), []);
});
