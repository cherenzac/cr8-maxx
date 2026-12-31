import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { json, read } from '../../scripts/lib/files.mjs';
import { conceptGroups, concepts, groups, ideas, nextTools, projects } from '../../scripts/lib/site.mjs';
const root = fileURLToPath(new URL('../..', import.meta.url));
const { next } = json('data/concepts.json');
const planned = json('projects/ai-sketchbook/plan.json').map((lesson) => lesson.title);

test('there are 100 ideas, and no idea or tool is in the list twice', () => {
  assert.equal(concepts.length, 100);
  assert.equal(new Set(concepts.map((c) => c.id)).size, 100);
  assert.equal(new Set(concepts.map((c) => c.tool.name)).size, 100);
  for (const c of concepts) assert.ok(!conceptGroups.some((g) => g.key === c.id), `${c.id} is also a group`);
});
test('every idea says what it is, who it is for and what its tool does', () => {
  const keys = groups.map((g) => g.key);
  for (const c of concepts) {
    assert.ok(c.plain && c.tool.does, c.name);
    assert.ok(c.for.length && c.for.length <= 2 && c.for.every((key) => keys.includes(key)), c.name);
    assert.match(c.tool.kind, /^(tool|try)$/, c.name);
    if (c.lesson)
      assert.ok(c.lesson.live || planned.includes(c.lesson.name), `${c.name}: no lesson called ${c.lesson.name}`);
    if (c.live) assert.deepEqual(c.for, c.live.for, `${c.name} and its tool have different tags`);
  }
});
test('the build list holds tools from the 100, once each, and there is always something to build next', () => {
  assert.equal(new Set(next).size, next.length);
  for (const name of next)
    assert.ok(
      concepts.some((c) => c.tool.name === name),
      `${name} is not in the 100`,
    );
  assert.ok(nextTools.length >= 5, 'add more tools to "next" in data/concepts.json');
});
test('the ideas for AI tools are in the 100, in the same order', () => {
  const mine = ideas.filter((i) => i.room === 'engineers').map((i) => i.name);
  for (const name of mine)
    assert.ok(
      concepts.some((c) => c.tool.name === name),
      name,
    );
  const order = nextTools.map((c) => c.tool.name);
  const both = mine.filter((name) => order.includes(name));
  assert.deepEqual(
    both,
    order.filter((name) => mine.includes(name)),
  );
});
test('the page works without scripts, and shows each idea once', () => {
  const html = read('concepts/index.html');
  for (const c of concepts) assert.equal(html.split(`id="${c.id}"`).length, 2, c.name);
  assert.equal(html.match(/data-ready/g).length, concepts.filter((c) => c.live).length);
});
test('a tool people can take home is one file that loads by itself and explains itself', () => {
  for (const p of projects.filter((x) => x.script)) {
    const [file] = p.script.split(' ');
    const code = readFileSync(`${root}${p.path}${file}`, 'utf8');
    assert.doesNotMatch(code, /require\((?!'node:)|^import /m, `${file} needs something else`);
    for (const word of ['--help', '--json', 'module.exports']) assert.ok(code.includes(word), `${file} has no ${word}`);
    assert.ok(
      read(`${p.path}README.md`).includes(
        `curl -O https://raw.githubusercontent.com/cherenzac/cr8-maxx/main/${p.path}${file}`,
      ),
    );
    assert.ok(existsSync(`${root}${p.path}share.png`), `${p.name} has no share.png`);
  }
});
