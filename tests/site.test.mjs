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
  }
});
