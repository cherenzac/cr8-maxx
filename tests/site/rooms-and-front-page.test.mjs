import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { doodle } from '../../scripts/drawings/doodles.mjs';
const root = fileURLToPath(new URL('../..', import.meta.url));
const json = (path) => JSON.parse(readFileSync(root + path, 'utf8'));
const { made, tidy, LONGEST } = createRequire(import.meta.url)('../../assets/home/made.js');
const rooms = json('data/rooms.json');

test('every project and every idea is in exactly one room', () => {
  for (const p of json('data/projects.json'))
    assert.equal(rooms.filter((r) => r.kinds.includes(p.kind)).length, 1, p.name);
  for (const i of json('data/ideas.json'))
    assert.ok(
      rooms.some((r) => r.key === i.room),
      `${i.name} needs a room`,
    );
});
test('an idea for AI tools says who it helps, why, and where that comes from', () => {
  for (const i of json('data/ideas.json').filter((x) => x.room === 'engineers')) {
    assert.ok(i.who && i.why, i.name);
    assert.match(i.source[1], /^https:\/\//, i.name);
  }
});
test('Find lists every project, lesson and room, and each entry opens a page that exists', () => {
  const list = JSON.parse(readFileSync(`${root}assets/shared/find-list.js`, 'utf8').match(/Cr8List = (.*);/s)[1]);
  for (const p of json('data/projects.json'))
    assert.ok(
      list.some((i) => i.p === p.path),
      p.name,
    );
  for (const r of rooms)
    assert.ok(
      list.some((i) => i.p === r.path),
      r.name,
    );
  for (const i of list) {
    assert.ok(existsSync(`${root}${i.p.split('#')[0]}index.html`), i.p);
    assert.ok(existsSync(root + i.i), i.i);
  }
});
test('each question from work leads to a page', () => {
  for (const q of json('data/questions.json')) assert.ok(existsSync(`${root}${q.to}index.html`), q.to);
});
test('any word makes four drawings with sound numbers and links that open', () => {
  for (const word of ['aloha', '', '   ', 'i', 'WWWWWWWWWWWWWW', '<b>&"', '日本', 'jalapeño!', 'a'.repeat(80)]) {
    assert.ok(tidy(word).length <= LONGEST);
    const four = made(word);
    assert.deepEqual(Object.keys(four), ['poster', 'postcard', 'title', 'sign']);
    for (const item of Object.values(four)) {
      assert.doesNotMatch(item.svg(), /NaN|undefined|Infinity|<b>/, `${word}: ${item.name}`);
      assert.ok(existsSync(`${root}${item.href.split('#')[0]}index.html`));
    }
  }
});
test('every drawing for an idea is sound', () => {
  for (const i of json('data/ideas.json')) assert.doesNotMatch(doodle(i.name), /NaN|undefined/, i.name);
});
test('each word does one thing outside, and any other word flies by behind a plane', () => {
  const { read, WORDS, ACTS, PICTURES } = createRequire(import.meta.url)('../../assets/home/scenery.js');
  const does = (word) => {
    const one = read(word);
    return one.picture || one.act;
  };
  for (const [word, what] of Object.entries({
    apple: 'apple',
    'Two apples': 'apple',
    'go run': 'runner',
    running: 'runner',
    happiness: 'smile',
    aloha: 'plane',
    'ship it': 'boat',
    cherries: 'cherry',
    'good dog': 'walker',
    leaves: 'leaf',
    日本: 'plane',
    constructor: 'plane',
  }))
    assert.equal(does(word), what, word);
  for (const line of WORDS) {
    assert.ok(ACTS[line.act], line.act);
    if (line.act === 'picture') assert.ok(PICTURES[line.picture], line.picture);
    for (const word of line.list) assert.ok(read(word).say, word);
  }
});
test('the front page shows the three newest AI tools before anything else to choose from', () => {
  const html = readFileSync(`${root}index.html`, 'utf8');
  const tools = json('data/projects.json').filter((p) => p.kind === 'engineer');
  const shown = [...html.matchAll(/data-thing><a class="cover" href="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(
    shown,
    tools.slice(0, 3).map((p) => p.path),
  );
  assert.ok(html.indexOf('id="projects"') < html.indexOf('id="path"'));
  assert.ok(html.includes(`See all ${tools.length}`));
});
