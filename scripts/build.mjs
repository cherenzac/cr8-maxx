// Fills the marked parts of each page from the files in data/ and CHANGELOG.md, and saves the office pictures.
//   node scripts/build.mjs           write the files
//   node scripts/build.mjs --check   fail if any of them is out of date
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { office, officePicture, dayPrint } from './scene.mjs';
import { contrast, tokens } from './colors.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(root + path, 'utf8');
const json = (path) => JSON.parse(read(path));
const press = createRequire(import.meta.url)(root + 'projects/night-press/press.js');

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const day = (iso, year) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', ...(year ? { year: 'numeric' } : {}), timeZone: 'UTC' });
const list = (items) => `<ul>${items.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`;

const nights = [...read('CHANGELOG.md').matchAll(/^## (\d{4}-\d{2}-\d{2})\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)]
  .map(([, date, body]) => ({ date, changes: [...body.matchAll(/^- (.+)$/gm)].map((m) => m[1]) }));
const latest = nights[0].date;
const projects = json('data/projects.json');
const ideas = json('data/ideas.json');
const assets = json('data/assets.json');

// ---- the office: the day's print and the two newest other projects stand on the cabinet ----
const today = press.forDate(latest);
const PRESS = 'projects/night-press/';
const others = projects.filter((p) => p.path !== PRESS).slice(0, 2);
const printFrame = { w: 126, h: 168, x: 734, name: 'Open Night Press', href: PRESS + press.toHash(today), print: dayPrint(latest) };
const frames = [printFrame, ...others.map((p, i) => ({ w: 126, h: 84, x: [884, 1032][i], name: `Open ${p.name}`, href: p.path, cover: `${p.path}cover.svg` }))];

const home = {
  office: office({ frames }),
  projects: `<ul class="projects">\n${projects.map((p) => `      <li><a class="cover" href="${escape(p.path)}" tabindex="-1" aria-hidden="true"><img src="${escape(p.path)}cover.svg" width="1200" height="800" alt="${escape(p.alt)}"></a><div class="say"><h3>${escape(p.name)}</h3><p>${escape(p.what)}</p><a class="button" href="${escape(p.path)}">Open ${escape(p.name)}</a></div></li>`).join('\n')}\n    </ul>`,
  ideas: `<ul class="ideas">\n${ideas.map((idea) => `      <li><h3>${escape(idea.name)}</h3><p>${escape(idea.what)}</p>${idea.state === 'next' ? '<span class="next">Up next</span>' : ''}</li>`).join('\n')}\n    </ul>`,
  changes: `<h2>Changed on ${day(latest)}</h2>\n      <div>${list(nights[0].changes)}\n      <p><a href="timeline/">See the timeline</a></p></div>`,
};

// ---- the timeline: one entry for each date in the changelog ----
const added = (date) => [
  ...projects.filter((p) => p.added === date).map((p) => ({ ...p, kind: 'Project', cover: `${p.path}cover.svg` })),
  ...assets.filter((a) => a.added === date).map((a) => ({ cover: a.path, ...a })),
];
const thing = (t) => `<li><img src="../${escape(t.cover)}" width="1200" height="800" loading="lazy" alt="${escape(t.alt)}">
          <h3><a href="../${escape(t.path)}">${escape(t.name)}</a></h3><p>${escape(t.what)}</p>${t.files ? `<p class="files">${t.files.map(([name, path]) => `<a href="../${escape(path)}">${escape(name)}</a>`).join(' ')}</p>` : ''}</li>`;
const timeline = {
  nights: nights.map(({ date, changes }) => {
    const things = added(date);
    const groups = [['Projects', things.filter((t) => t.kind === 'Project')], ['Assets', things.filter((t) => t.kind !== 'Project')]].filter(([, g]) => g.length);
    return `<li class="night">
      <div class="when"><h2><time datetime="${date}">${day(date)}</time></h2>
        <a href="../${escape(PRESS + press.toHash(press.forDate(date)))}" class="print" data-date="${date}" aria-label="The Night Press print for ${day(date)}"></a></div>
      <div class="what">
        ${groups.map(([name, g]) => `<h3 class="group">${name}</h3><ul class="things">${g.map(thing).join('\n        ').replace(/<(\/?)h3>/g, '<$1h4>')}</ul>`).join('\n        ')}
        ${things.length ? `<details><summary>${changes.length} ${changes.length === 1 ? 'change' : 'changes'} that day</summary>${list(changes)}</details>` : `<div class="only">${list(changes)}</div>`}
      </div>
    </li>`;
  }).join('\n    '),
  next: ideas.filter((i) => i.state === 'next').map((i) => `<strong>${escape(i.name)}</strong> is up next. ${escape(i.what)}`).join(' '),
};

// ---- the style guide: colors and contrast read from site.css, so the page cannot disagree with it ----
const css = read('assets/site.css');
const { light, dark } = tokens(css);
const ROLES = [
  ['--ink', '--ground', 'Text on the page'], ['--soft', '--ground', 'Quieter text'], ['--act', '--ground', 'Links and main buttons, on the page'],
  ['--on-act', '--act', 'Words on a main button'], ['--on-roof', '--roof', 'Words on the roof'], ['--on-sea', '--sea', 'Words on the sea band'], ['--on-mark', '--mark', 'Words on a picked choice'],
];
const chip = (a, b) => `<span class="chip" style="color:${a};background:${b}">Aa</span> ${contrast(a, b).toFixed(1)}`;
const style = {
  roles: `<table><thead><tr><th scope="col">Use</th><th scope="col">Names</th><th scope="col">Light</th><th scope="col">Dark</th></tr></thead><tbody>
      ${ROLES.map(([a, b, use]) => `<tr><th scope="row">${use}</th><td><code>${a}</code> on <code>${b}</code></td><td>${chip(light[a], light[b])}</td><td>${chip(dark[a], dark[b])}</td></tr>`).join('\n      ')}
    </tbody></table>`,
};

function fill(path, parts) {
  let text = read(path);
  for (const [name, html] of Object.entries(parts)) {
    const slot = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?(<!-- /build:${name} -->)`);
    if (!slot.test(text)) throw new Error(`${path} has no build:${name} slot`);
    text = text.replace(slot, (_, open, close) => `${open}\n    ${html}\n    ${close}`);
  }
  return text;
}
const officeCss = read('assets/office.css');
const wall = [{ w: 171, h: 228, x: 760, print: dayPrint('2026-12-27') }]; // fixed, so the saved pictures do not change each night
const files = {
  'index.html': fill('index.html', home),
  'timeline/index.html': fill('timeline/index.html', timeline),
  'style/index.html': fill('style/index.html', style),
  ...Object.fromEntries(['morning', 'day', 'sunset', 'night'].map((hour) => [`assets/pictures/office-${hour}.svg`, `${officePicture(hour, officeCss, wall)}\n`])),
};
const stale = Object.entries(files).filter(([path, text]) => !existsSync(root + path) || read(path) !== text);
if (process.argv.includes('--check')) {
  if (stale.length) { console.error(`Out of date: ${stale.map(([path]) => path).join(', ')}. Run: node scripts/build.mjs`); process.exit(1); }
  console.log('Every page is up to date');
} else {
  for (const [path, text] of stale) writeFileSync(root + path, text);
  console.log(stale.length ? `Wrote ${stale.map(([path]) => path).join(', ')}` : 'Nothing to change');
}
