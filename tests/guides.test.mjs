import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { finder } from '../scripts/guides.mjs';
import { door } from '../scripts/doors.mjs';
import { lessons } from '../projects/ai-sketchbook/pages.mjs';
const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(root + path, 'utf8');
const json = (path) => JSON.parse(read(path));
const [projects, ideas, groups, evals] = ['projects', 'ideas', 'groups', 'evals'].map((name) =>
  json(`data/${name}.json`),
);
const find = finder({ projects, ideas, parts: [{ lessons }], hasPlay: () => false, groups });

const shown = (g) => g.skills.flatMap((k) => k.show);

test('every name on a path or in an eval job is a project, a lesson or an idea', () => {
  for (const name of [...groups.flatMap(shown), ...evals.flatMap((s) => s.show)]) assert.ok(find(name), name);
});
test('every project and idea says who it is for: one group, two groups, or everyone', () => {
  const keys = groups.map((g) => g.key);
  for (const x of [...projects, ...ideas]) {
    assert.ok(
      Array.isArray(x.for) && x.for.length,
      `${x.name} needs "for" in its data file: ${keys.join(', ')} or everyone`,
    );
    assert.ok(
      x.for.every((k) => keys.includes(k)) ? x.for.length <= 2 : x.for.length === 1 && x.for[0] === 'everyone',
      `${x.name}: one group, two groups, or everyone alone`,
    );
  }
});
test('a tag and a path agree: each thing is on its main path, and a path only shows things tagged for it', () => {
  for (const x of [...projects, ...ideas].filter((i) => i.for[0] !== 'everyone'))
    assert.ok(
      shown(groups.find((g) => g.key === x.for[0])).includes(x.name),
      `${x.name} is on no skill for ${x.for[0]} in data/groups.json`,
    );
  for (const g of groups)
    for (const name of shown(g))
      assert.ok(find(name).for.includes(g.key), `${name} is on the path for ${g.key}, so its "for" needs ${g.key}`);
});
test('the tag is on every project page, every card and every idea', () => {
  for (const p of projects)
    assert.match(read(`${p.path}index.html`), /<h1>[^<]+<\/h1>\s*<!-- build:for -->\s*<p class="who-for">/, p.name);
  assert.equal(
    read('index.html')
      .match(/data-thing>.*?<\/li>/gs)
      .filter((li) => li.includes('class="who-for"')).length,
    projects.length,
  );
  assert.equal(read('ideas/index.html').match(/class="who-for"/g).length, ideas.length);
});
test('each path has at least three skills that lead to something you can use now', () => {
  for (const g of groups) {
    assert.match(g.id, /^[a-z-]+$/);
    assert.ok(g.skills.filter((k) => k.show.some((name) => find(name).live)).length >= 3, g.name);
  }
});
test('one idea is up next, and it is first in the list', () => {
  assert.equal(ideas.filter((i) => i.state === 'next').length, 1);
  assert.equal(ideas[0].state, 'next');
});
test('the page works without scripts: every skill that can be used now has a link under it', () => {
  const html = read('path/index.html');
  for (const g of groups)
    for (const k of g.skills.filter((x) => x.show.some((name) => find(name).live))) {
      const at = html.indexOf(
        `<h3><b>${k.name}</b><span>${k.said.replace(/"/g, '&quot;')}</span></h3><ul class="match"><li class="best"><a class="cover" href="../projects/`,
      );
      assert.ok(at > 0, k.name);
    }
});
test('the doors draw with sound numbers', () => {
  for (const g of groups) assert.doesNotMatch(door(g.key), /NaN|undefined/, g.key);
});
