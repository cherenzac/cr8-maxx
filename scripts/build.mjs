// Fills the marked parts of each page from the files in data/ and CHANGELOG.md, and saves the office pictures.
//   node scripts/build.mjs           write the files
//   node scripts/build.mjs --check   fail if any of them is out of date
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { office, officePicture, dayPrint } from './scene.mjs';
import { trail } from './trail.mjs';
import { contrast, tokens } from './colors.mjs';
import { lessons, pages } from '../projects/ai-sketchbook/pages.mjs';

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
const insights = json('data/insights.json');

// ---- the office: the day's print and the two newest other projects stand on the cabinet ----
const today = press.forDate(latest);
const PRESS = 'projects/night-press/';
const others = projects.filter((p) => p.path !== PRESS).slice(0, 2);
const printFrame = { w: 126, h: 168, x: 734, name: 'Open Night Press', href: PRESS + press.toHash(today), print: dayPrint(latest) };
const frames = [printFrame, ...others.map((p, i) => ({ w: 126, h: 84, x: [884, 1032][i], name: `Open ${p.name}`, href: p.path, cover: `${p.path}cover.svg` }))];

const home = {
  office: office({ frames }),
  projects: `<ul class="projects">\n${projects.map((p) => `      <li><a class="cover" href="${escape(p.path)}" tabindex="-1" aria-hidden="true"><img src="${escape(p.path)}cover.svg" width="1200" height="800" alt="${escape(p.alt)}"></a><div class="say"><h3><a href="${escape(p.path)}">${escape(p.name)}</a></h3><p>${escape(p.what)}</p></div></li>`).join('\n')}\n    </ul>`,
  ideas: `<ul class="ideas">\n${ideas.map((idea) => `      <li><h3>${escape(idea.name)}</h3><p>${escape(idea.what)}</p>${idea.state === 'next' ? '<span class="next">Up next</span>' : ''}</li>`).join('\n')}\n    </ul>`,
  insights: `<div class="head"><h2 id="insights-title">Insights</h2><p>What building these projects has shown.</p><p><a href="insights/">Read all ${insights.length} insights</a></p></div>
    <ul>${insights.slice(0, 3).map((note) => `
      <li><h3><a href="insights/#${escape(note.id)}">${escape(note.title)}</a></h3><p>${escape(note.short)}</p></li>`).join('')}
    </ul>`,
};

// ---- the insights page: every note, newest first ----
const seen = (path) => (path === './' ? 'Front page' : projects.find((p) => p.path === path).name);
const notes = {
  notes: insights.map((note) => `<article class="note" id="${escape(note.id)}">
      <div class="head"><h2>${escape(note.title)}</h2><p class="soft"><time datetime="${note.added}">${day(note.added, true)}</time></p></div>
      <div class="say">
        ${note.text.map((p) => `<p>${escape(p)}</p>`).join('\n        ')}
        <p class="seen"><span class="soft">Seen in</span> ${note.seen.map((path) => `<a href="../${path === './' ? '' : escape(path)}">${escape(seen(path))}</a>`).join(' ')}</p>
      </div>
    </article>`).join('\n    '),
};

// ---- the timeline: one entry for each date in the changelog ----
// A lesson added to AI Sketchbook after the project itself opened gets its own place.
const SKETCHBOOK = 'projects/ai-sketchbook/';
const added = (date) => [
  ...projects.filter((p) => p.added === date).map((p) => ({ ...p, kind: 'Project', cover: `${p.path}cover.svg` })),
  ...lessons.filter((l) => l.added === date && l.added !== projects.find((p) => p.path === SKETCHBOOK).added).map((l) => ({ kind: 'Lesson', name: l.title, path: `${SKETCHBOOK}${l.slug}/`, what: l.short, alt: l.label, cover: `${SKETCHBOOK}sketches/${l.slug}.svg` })),
  ...assets.filter((a) => a.added === date).map((a) => ({ cover: a.path, ...a })),
];
const thing = (t) => `<li><img src="../${escape(t.cover)}" width="1200" height="800" loading="lazy" alt="${escape(t.alt)}">
          <h3><a href="../${escape(t.path)}">${escape(t.name)}</a></h3><p>${escape(t.what)}</p>${t.files ? `<p class="files">${t.files.map(([name, path]) => `<a href="../${escape(path)}">${escape(name)}</a>`).join(' ')}</p>` : ''}</li>`;
// The trail runs from the first project to the newest, then to the one that is up next.
const first = [...projects].reverse().sort((a, b) => (a.added < b.added ? -1 : a.added > b.added ? 1 : 0));
const short = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const upNext = ideas.find((i) => i.state === 'next');
const timeline = {
  trail: `<ol class="trail">
      ${first.map((p) => `<li><a href="../${escape(p.path)}"><img src="../${escape(p.path)}cover.svg" width="1200" height="800" alt=""><b>${escape(p.name)}</b></a><time datetime="${p.added}">${short(p.added)}</time></li>`).join('\n      ')}${upNext ? `
      <li class="ahead"><div><b>${escape(upNext.name)}</b></div><span>Up next</span></li>` : ''}
    </ol>`,
  nights: nights.map(({ date, changes }) => {
    const things = added(date);
    const learned = insights.filter((note) => note.added === date);
    const groups = [['Projects', things.filter((t) => t.kind === 'Project')], ['Lessons', things.filter((t) => t.kind === 'Lesson')], ['Assets', things.filter((t) => t.kind !== 'Project' && t.kind !== 'Lesson')]].filter(([, g]) => g.length);
    return `<li class="night" data-has="${[groups.some(([name]) => name !== 'Assets') && 'projects', learned.length && 'insights', groups.some(([name]) => name === 'Assets') && 'assets'].filter(Boolean).join(' ')}">
      <div class="when"><h2><time datetime="${date}">${day(date)} <span>${date.slice(0, 4)}</span></time></h2>
        <a href="../${escape(PRESS + press.toHash(press.forDate(date)))}" class="print" data-date="${date}" aria-label="The Night Press poster for ${day(date)}"></a></div>
      <div class="what">
        ${groups.map(([name, g]) => `<div data-kind="${name === 'Lessons' ? 'projects' : name.toLowerCase()}"><h3 class="group">${name}</h3><ul class="things${g.length === 1 ? ' one' : ''}">${g.map(thing).join('\n        ').replace(/<(\/?)h3>/g, '<$1h4>')}</ul></div>`).join('\n        ')}
        ${learned.length ? `<div data-kind="insights"><h3 class="group">Insights</h3><ul class="learned">${learned.map((note) => `<li><h4><a href="../insights/#${escape(note.id)}">${escape(note.title)}</a></h4><p>${escape(note.short)}</p></li>`).join('')}</ul></div>` : ''}
        ${things.length || learned.length ? `<details><summary>${changes.length} ${changes.length === 1 ? 'change' : 'changes'} that day</summary>${list(changes)}</details>` : `<div class="only">${list(changes)}</div>`}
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

// ---- the links at the top and bottom of every page: change them here and nowhere else ----
const CODE = 'https://github.com/cherenzac/cr8-maxx';
const MENU = [['Projects', '#projects'], ['Ideas', '#ideas'], ['Insights', 'insights/'], ['Timeline', 'timeline/'], ['Style', 'style/']];
function frame(path) {
  const folder = path.replace('index.html', '');
  const up = '../'.repeat(folder.split('/').length - 1);
  const project = projects.find((p) => folder.startsWith(p.path));
  const links = MENU.map(([name, to]) => `<a href="${up}${to}"${to === folder ? ' aria-current="page"' : ''}>${name}</a>`).join('');
  const last = `<p>Last changed on ${day(latest)}. <a href="timeline/">See the timeline</a></p>
    <p>Other sites in this hub: <a href="https://cherenzac.github.io/idea-tracker/">IdeaVision</a> and <a href="https://cherenzac.github.io/Think-maxx/sandbox/">ThinkMax</a>.</p>
    `;
  return {
    top: `<a class="name" href="${up || './'}">cr8-maxx</a>
    <nav aria-label="Main">${links}</nav>`,
    foot: project || folder === 'style/starter/'
      ? `<p><a href="${CODE}/tree/main/${project ? project.path : folder}">See the code for this page</a></p>`
      : `${folder ? '' : last}<p>Claude Duet builds and maintains this site. It runs in your browser, with no accounts and no tracking. <a href="${CODE}">See the code</a></p>`,
  };
}

function fill(path, own = {}) {
  let text = read(path);
  for (const [name, html] of Object.entries({ ...frame(path), ...own })) {
    const slot = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?(<!-- /build:${name} -->)`);
    if (!slot.test(text)) throw new Error(`${path} has no build:${name} slot`);
    text = text.replace(slot, (_, open, close) => `${open}\n    ${html}\n    ${close}`);
  }
  return text;
}
const officeCss = read('assets/office.css');
const wall = [{ w: 171, h: 228, x: 760, print: dayPrint('2026-12-27') }]; // fixed, so the saved pictures do not change each night
const sketchbook = pages(frame);
const files = {
  ...sketchbook.files,
  'timeline/trail-day.svg': trail('day'),
  'timeline/trail-night.svg': trail('night'),
  'index.html': fill('index.html', home),
  'timeline/index.html': fill('timeline/index.html', timeline),
  'insights/index.html': fill('insights/index.html', notes),
  'style/index.html': fill('style/index.html', style),
  'style/starter/index.html': fill('style/starter/index.html'),
  ...Object.fromEntries(readdirSync(root + 'projects').map((name) => `projects/${name}/index.html`).map((path) => [path, fill(path, path === `${SKETCHBOOK}index.html` ? sketchbook.hub : {})])),
  ...Object.fromEntries(['morning', 'day', 'sunset', 'night'].map((hour) => [`assets/pictures/office-${hour}.svg`, `${officePicture(hour, officeCss, wall)}\n`])),
};
const stale = Object.entries(files).filter(([path, text]) => !existsSync(root + path) || read(path) !== text);
if (process.argv.includes('--check')) {
  if (stale.length) { console.error(`Out of date: ${stale.map(([path]) => path).join(', ')}. Run: node scripts/build.mjs`); process.exit(1); }
  console.log('Every page is up to date');
} else {
  for (const [path, text] of stale) { mkdirSync(dirname(root + path), { recursive: true }); writeFileSync(root + path, text); }
  console.log(stale.length ? `Wrote ${stale.map(([path]) => path).join(', ')}` : 'Nothing to change');
}
