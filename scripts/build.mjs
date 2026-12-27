// Fills the marked parts of index.html from data/projects.json, CHANGELOG.md and BACKLOG.md.
//   node scripts/build.mjs           write index.html
//   node scripts/build.mjs --check   fail if index.html is out of date
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(root + path, 'utf8');
const press = createRequire(import.meta.url)(root + 'projects/night-press/press.js');

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const day = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
const items = (text) => [...text.matchAll(/^- (.+)$/gm)].map((m) => m[1]);

const [, latest, latestBody] = read('CHANGELOG.md').match(/^## (\d{4}-\d{2}-\d{2})\n([\s\S]*?)(?=^## |$(?![\s\S]))/m);
const projects = JSON.parse(read('data/projects.json'));
const next = items(read('BACKLOG.md')).slice(0, 3);
const today = press.forDate(latest);
const label = `${press.PATTERNS[today.pattern].name} in ${press.INKS[today.inks].name.toLowerCase()}`;
const studio = 'projects/night-press/';

const parts = {
  today: `<div class="print" id="today-print" role="img" aria-label="${escape(label)}">${press.render(today)}</div>
    <div class="say">
      <h1 id="today-title">The print for <span id="today-date">${day(latest)}</span></h1>
      <p><span id="today-what">${escape(label)}.</span> The date draws it, so it changes at midnight.</p>
      <a class="button" id="today-open" href="${escape(studio + press.toHash(today))}">Make your own from it</a>
    </div>`,
  patterns: `<ul class="patterns">\n${Object.entries(press.PATTERNS).map(([key, pattern], i) => {
    const inks = Object.keys(press.INKS);
    const settings = { word: 'low tide', pattern: key, inks: inks[(i * 5 + 2) % inks.length], detail: 3, misprint: 3 };
    return `      <li><a href="${escape(studio + press.toHash(settings))}"><div class="print" aria-hidden="true">${press.render(settings)}</div><span>${escape(pattern.name)}</span></a></li>`;
  }).join('\n')}\n    </ul>`,
  projects: `<ul class="projects">\n${projects.map((p) => `      <li><h3><a href="${escape(p.path)}">${escape(p.name)}</a></h3><p>${escape(p.what)}</p><span class="soft">Added ${day(p.added)}</span></li>`).join('\n')}\n    </ul>`,
  changes: `<h2>Changed on ${day(latest)}</h2>
      <ul>${items(latestBody).map((item) => `<li>${escape(item)}</li>`).join('')}</ul>
      <p><a href="https://github.com/cherenzac/cr8-maxx/blob/main/CHANGELOG.md">Every change so far</a></p>`,
  next: `<h2>Coming next</h2>
      <ul>${next.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`,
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
