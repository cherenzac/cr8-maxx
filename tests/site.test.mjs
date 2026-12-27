import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));

test('index.html matches the data files', () => {
  execFileSync(process.execPath, [join(root, 'scripts/build.mjs'), '--check']);
});

const pages = ['index.html', ...readdirSync(join(root, 'projects')).map((name) => `projects/${name}/index.html`)];
for (const page of pages) {
  test(`${page}: local links point at files, and nothing loads from another site`, () => {
    const html = readFileSync(join(root, page), 'utf8');
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https:|#)/.test(url)) continue;
      const path = url.split('#')[0];
      assert.ok(existsSync(join(root, dirname(page), path)), `${url} is missing`);
    }
    assert.doesNotMatch(html, /<(script|img|link|iframe)[^>]+(src|href)="(https?:)?\/\//);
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
  const { office } = await import('../scripts/scene.mjs');
  assert.doesNotMatch(office(), /NaN|undefined|Infinity/);
  const css = readFileSync(join(root, 'assets/office.css'), 'utf8');
  const named = new Set([...css.matchAll(/(--[a-z-]+):/g)].map((m) => m[1]));
  for (const [, name] of office().matchAll(/var\((--[a-z-]+)\)/g)) assert.ok(named.has(name), `${name} has no color`);
  for (const hour of ['morning', 'day', 'night']) assert.ok(css.includes(`[data-hour=${hour}]`));
});
