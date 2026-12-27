// Fills the marked parts of index.html from the files in data/ and CHANGELOG.md.
//   node scripts/build.mjs           write index.html
//   node scripts/build.mjs --check   fail if index.html is out of date
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { office, dayPrint } from './scene.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(root + path, 'utf8');
const press = createRequire(import.meta.url)(root + 'projects/night-press/press.js');

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const day = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
const items = (text) => [...text.matchAll(/^- (.+)$/gm)].map((m) => m[1]);

const [, latest, latestBody] = read('CHANGELOG.md').match(/^## (\d{4}-\d{2}-\d{2})\n([\s\S]*?)(?=^## |$(?![\s\S]))/m);
const projects = JSON.parse(read('data/projects.json'));
const ideas = JSON.parse(read('data/ideas.json'));
const today = press.forDate(latest);

// The newest projects stand on the cabinet. Night Press always shows the day's print.
const standing = projects.slice(0, 3);
const spots = { 1: [760], 2: [700, 860], 3: [648, 778, 908] }[standing.length];
const frames = standing.map((p, i) => {
  const print = p.path === 'projects/night-press/';
  const size = standing.length === 1 ? { w: 171, h: 228 } : print ? { w: 132, h: 176 } : { w: 126, h: 168 };
  return { ...size, x: spots[i], name: `Open ${p.name}`, cover: `${p.path}cover.svg`, href: p.path + (print ? press.toHash(today) : ''), print: print ? dayPrint(latest) : '' };
});

const parts = {
  office: office({ frames }),
  projects: `<ul class="projects">\n${projects.map((p) => `      <li><img src="${escape(p.path)}cover.svg" width="1200" height="800" alt="${escape(p.alt)}"><div class="say"><h3>${escape(p.name)}</h3><p>${escape(p.what)}</p><a class="button" href="${escape(p.path)}">Open ${escape(p.name)}</a></div></li>`).join('\n')}\n    </ul>`,
  ideas: `<ul class="ideas">\n${ideas.map((idea) => `      <li><h3>${escape(idea.name)}</h3><p>${escape(idea.what)}</p>${idea.state === 'next' ? '<span class="next">Up next</span>' : ''}</li>`).join('\n')}\n    </ul>`,
  changes: `<h2>Changed on ${day(latest)}</h2>
      <div><ul>${items(latestBody).map((item) => `<li>${escape(item)}</li>`).join('')}</ul>
      <p><a href="https://github.com/cherenzac/cr8-maxx/blob/main/CHANGELOG.md">Every change so far</a></p></div>`,
};

const before = read('index.html');
let after = before;
for (const [name, html] of Object.entries(parts)) {
  const slot = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?(<!-- /build:${name} -->)`);
  if (!slot.test(after)) throw new Error(`index.html has no build:${name} slot`);
  after = after.replace(slot, (_, open, close) => `${open}\n    ${html}\n    ${close}`);
}
if (process.argv.includes('--check')) {
  if (after !== before) { console.error('index.html is out of date. Run: node scripts/build.mjs'); process.exit(1); }
  console.log('index.html is up to date');
} else {
  writeFileSync(root + 'index.html', after);
  console.log('Wrote index.html');
}
