import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../..', import.meta.url));

test('every page matches the data files', () => {
  execFileSync(process.execPath, [join(root, 'scripts/build.mjs'), '--check']);
});

const pages = [
  'index.html',
  'engineers/index.html',
  'learn/index.html',
  'make/index.html',
  'daily/index.html',
  'behind/index.html',
  'ideas/index.html',
  'path/index.html',
  'evals/index.html',
  'concepts/index.html',
  'insights/index.html',
  'patterns/index.html',
  'timeline/index.html',
  'style/index.html',
  'style/starter/index.html',
  ...readdirSync(join(root, 'projects')).map((name) => `projects/${name}/index.html`),
  ...readdirSync(join(root, 'projects/ai-sketchbook/lessons')).map(
    (file) => `projects/ai-sketchbook/${file.replace('.mjs', '')}/index.html`,
  ),
];
for (const page of pages) {
  test(`${page}: local links point at files, and nothing loads from another site`, () => {
    const html = readFileSync(join(root, page), 'utf8');
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https:|#)/.test(url)) continue;
      const path = url.split('#')[0];
      const file = join(root, dirname(page), path);
      assert.ok(
        existsSync(file) && (!path.endsWith('/') || !path.includes('/') || existsSync(join(file, 'index.html'))),
        `${url} is missing`,
      );
    }
    assert.doesNotMatch(html, /<(script|img|link|iframe)[^>]+(src|href)="(https?:)?\/\//);
    assert.match(
      html,
      /<style>@view-transition\{navigation:auto\}<\/style>/,
      'the wave from page to page needs this rule in the head',
    );
    assert.match(html, /Content-Security-Policy/);
    assert.match(html, /<title>[^<]+<\/title>/);
  });
}

test('every project folder is listed and has a README', () => {
  const listed = JSON.parse(readFileSync(join(root, 'data/projects.json'), 'utf8')).map((p) => p.path);
  for (const name of readdirSync(join(root, 'projects'))) {
    assert.ok(listed.includes(`projects/${name}/`), `${name} is not in data/projects.json`);
    assert.ok(existsSync(join(root, 'projects', name, 'README.md')), `${name} has no README`);
    assert.ok(existsSync(join(root, 'projects', name, 'cover.svg')), `${name} has no cover.svg`);
  }
});

test('an idea is not also a project', () => {
  const built = JSON.parse(readFileSync(join(root, 'data/projects.json'), 'utf8')).map((p) => p.name);
  for (const idea of JSON.parse(readFileSync(join(root, 'data/ideas.json'), 'utf8'))) {
    assert.ok(!built.includes(idea.name), `${idea.name} is built: remove it from data/ideas.json`);
    assert.match(idea.state, /^(next|idea)$/);
  }
});

test('the office draws with sound numbers in every hour', async () => {
  const { office } = await import('../../scripts/drawings/scene.mjs');
  assert.doesNotMatch(office(), /NaN|undefined|Infinity/);
  const css = readFileSync(join(root, 'assets/home/office.css'), 'utf8');
  const named = new Set([...css.matchAll(/(--[a-z-]+):/g)].map((m) => m[1]));
  for (const [, name] of office().matchAll(/var\((--[a-z-]+)\)/g)) assert.ok(named.has(name), `${name} has no color`);
  for (const hour of ['morning', 'day', 'night']) assert.ok(css.includes(`[data-hour=${hour}]`));
});

test('every asset is a real file with a picture and a changelog date', () => {
  const log = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
  const all = [
    ...JSON.parse(readFileSync(join(root, 'data/assets.json'), 'utf8')),
    ...JSON.parse(readFileSync(join(root, 'data/projects.json'), 'utf8')),
  ];
  for (const item of all) {
    for (const path of [item.path, item.cover, ...(item.files || []).map((f) => f[1])].filter(Boolean))
      assert.ok(existsSync(join(root, path)), `${path} is missing`);
    assert.ok(item.alt, `${item.name} needs alt text`);
    assert.ok(
      log.includes(`## ${item.added}`),
      `${item.name} was added on ${item.added}, which is not in the changelog`,
    );
  }
});

test('text can be read in light and dark', async () => {
  const { contrast, tokens } = await import('../../scripts/lib/colors.mjs');
  const { light, dark } = tokens(readFileSync(join(root, 'assets/shared/site.css'), 'utf8'));
  const pairs = [
    ['--ink', '--ground'],
    ['--ink', '--surface'],
    ['--soft', '--ground'],
    ['--soft', '--surface'],
    ['--act', '--ground'],
    ['--on-act', '--act'],
    ['--on-roof', '--roof'],
    ['--on-sea', '--sea'],
    ['--on-sea-soft', '--sea'],
    ['--on-mark', '--mark'],
  ];
  for (const [mode, colors] of Object.entries({ light, dark })) {
    for (const [a, b] of pairs)
      assert.ok(
        contrast(colors[a], colors[b]) >= 4.5,
        `${a} on ${b} in ${mode} is ${contrast(colors[a], colors[b]).toFixed(2)}`,
      );
    for (const back of ['--ground', '--surface'])
      assert.ok(contrast(colors['--edge'], colors[back]) >= 3, `--edge on ${back} in ${mode}`);
  }
});

test('every insight has a lasting link, a source and few words', () => {
  const log = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
  const notes = JSON.parse(readFileSync(join(root, 'data/insights.json'), 'utf8'));
  assert.equal(new Set(notes.map((n) => n.id)).size, notes.length, 'two insights share an id');
  for (const note of notes) {
    assert.match(note.id, /^[a-z0-9-]+$/);
    assert.ok(note.short.length <= 110, `${note.id}: the short line is too long`);
    assert.ok(note.text.join(' ').split(/\s+/).length <= 120, `${note.id} is over 120 words`);
    assert.ok(note.seen.length, `${note.id} needs a page it came from`);
    for (const path of note.seen) assert.ok(existsSync(join(root, path, 'index.html')), `${note.id} points at ${path}`);
    assert.ok(log.includes(`## ${note.added}`), `${note.id} was added on ${note.added}, which is not in the changelog`);
  }
});

test('nothing people read has a long dash', () => {
  for (const file of [
    ...pages,
    'data/insights.json',
    'data/ideas.json',
    'data/projects.json',
    'data/rooms.json',
    'data/questions.json',
    'data/groups.json',
    'data/evals.json',
    'data/concepts.json',
    'LOOKBACK.md',
    'BACKLOG.md',
    'CONTRIBUTING.md',
    'README.md',
    'CHANGELOG.md',
  ]) {
    assert.doesNotMatch(readFileSync(join(root, file), 'utf8'), /[\u2013\u2014]/, `${file} has a long dash`);
  }
});

test('every tool keeps its result and main button before its settings', () => {
  for (const page of pages) {
    const html = readFileSync(join(root, page), 'utf8');
    if (!html.includes('wrap bench')) continue;
    const at = ['class="intro"', 'class="result"', 'class="button"', '<form'].map((part) => html.indexOf(part));
    assert.ok(
      at.every((place, i) => place > 0 && (i === 0 || place > at[i - 1])),
      `${page} is out of order`,
    );
  }
});

test('every project has a kind, and its play draws with sound numbers and loads nothing', () => {
  for (const p of JSON.parse(readFileSync(join(root, 'data/projects.json'), 'utf8'))) {
    assert.match(p.kind, /^(engineer|learn|picture|print|daily)$/, `${p.name} needs a kind`);
    const file = join(root, p.path, 'play.svg');
    if (!existsSync(file)) continue;
    const svg = readFileSync(file, 'utf8');
    assert.doesNotMatch(svg, /NaN|undefined|Infinity|<script/, p.name);
    assert.doesNotMatch(svg, /(href|src)="https?:|url\(["']?https?:/, `${p.name} loads something`);
    assert.ok(svg.length < 200_000, `${p.name}'s play is over 200 KB`);
  }
});

test('every tool that opens with an example says so and can be cleared', () => {
  for (const { path, name } of JSON.parse(readFileSync(join(root, 'data/projects.json'), 'utf8'))) {
    const html = readFileSync(join(root, path, 'index.html'), 'utf8');
    if (!html.includes('id="controls"')) continue;
    assert.ok(
      /<form id="controls"[^>]* data-example="[^"]*example/.test(html) ||
        /<legend>[^<]*(example|made-up)/.test(html) ||
        path.includes('card-stack'),
      `${name} opens with an example and does not say so`,
    );
  }
});

test('corners come in two sizes: --round for things people press, --frame for pictures and panels', () => {
  const sheets = readdirSync(root, { recursive: true }).filter((file) => /^(?!\.git|node_modules).*\.css$/.test(file));
  assert.ok(sheets.length > 20);
  for (const file of sheets)
    for (const [, corner] of readFileSync(join(root, file), 'utf8').matchAll(/border-radius:([^;}]+)/g))
      assert.doesNotMatch(
        corner,
        /^(?:9|[1-8]\d)px$|^999px$/,
        `${file}: use var(--round) or var(--frame), not ${corner}`,
      );
});

test('headings and links use plain names', () => {
  // The style guide shows an old name as an example, and these two pages quote the changelog.
  const quoting = ['style/index.html', 'timeline/index.html', 'behind/index.html'];
  for (const page of pages.filter((name) => !quoting.includes(name))) {
    const html = readFileSync(join(root, page), 'utf8');
    for (const vague of ['Still at sea', 'on the bench', 'Behind it', 'Take it with you'])
      assert.ok(!html.includes(vague), `${page} says "${vague}"`);
  }
});
