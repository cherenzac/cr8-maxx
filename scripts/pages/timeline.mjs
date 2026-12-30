// The timeline: the coast with a stop for each project, then one entry for each date in the changelog.
import { trail } from '../drawings/trail.mjs';
import { load } from '../lib/files.mjs';
import { day, escape, lines, list, shortDay } from '../lib/html.mjs';
import {
  assets,
  insights,
  lessonPath,
  lessonPicture,
  lessons,
  nights,
  projects,
  SKETCHBOOK,
  upNext,
} from '../lib/site.mjs';
import { fill } from '../parts/frame.mjs';
import { tags } from '../parts/tags.mjs';

const press = load('projects/night-press/press.js');

// ---- the coast: from the first project to the newest, then to the one that is up next ----
const oldestFirst = [...projects].reverse().sort((a, b) => (a.added < b.added ? -1 : a.added > b.added ? 1 : 0));
const stop = (p) =>
  `<li><a href="../${escape(p.path)}">` +
  `<img src="../${escape(p.path)}cover.svg" width="1200" height="800" alt=""><b>${escape(p.name)}</b></a>` +
  `<time datetime="${p.added}">${shortDay(p.added)}</time></li>`;
const ahead = (idea) => `<li class="ahead"><div><b>${escape(idea.name)}</b></div><span>Up next</span></li>`;
const coast = `<ol class="trail">
      ${lines([...oldestFirst.map(stop), ...(upNext ? [ahead(upNext)] : [])])}
    </ol>`;

// ---- what was added on a date ----
// A lesson that came with AI Sketchbook itself is not listed again.
const sketchbookDay = projects.find((p) => p.path === SKETCHBOOK).added;
const lessonThing = (l) => ({
  name: l.title,
  path: lessonPath(l),
  what: l.short,
  alt: l.label,
  cover: lessonPicture(l),
});
function addedOn(date) {
  const on = (list) => list.filter((item) => item.added === date);
  return [
    { name: 'Projects', filter: 'projects', things: on(projects).map((p) => ({ ...p, cover: `${p.path}cover.svg` })) },
    { name: 'Lessons', filter: 'projects', things: date === sketchbookDay ? [] : on(lessons).map(lessonThing) },
    { name: 'Assets', filter: 'assets', things: on(assets).map((a) => ({ cover: a.path, ...a })) },
  ].filter((group) => group.things.length);
}

const files = (list) =>
  `<p class="files">${list.map(([name, path]) => `<a href="../${escape(path)}">${escape(name)}</a>`).join(' ')}</p>`;
const thing = (t) =>
  `<li><img src="../${escape(t.cover)}" width="1200" height="800" loading="lazy" alt="${escape(t.alt)}">
          <h4><a href="../${escape(t.path)}">${escape(t.name)}</a></h4>` +
  (t.for ? tags(t.for) : '') +
  `<p>${escape(t.what)}</p>${t.files ? files(t.files) : ''}</li>`;
const thingGroup = ({ name, filter, things }) =>
  `<div data-kind="${filter}"><h3 class="group">${name}</h3>` +
  `<ul class="things${things.length === 1 ? ' one' : ''}">${things.map(thing).join('\n        ')}</ul></div>`;

const learnedGroup = (notes) =>
  `<div data-kind="insights"><h3 class="group">Insights</h3><ul class="learned">` +
  notes
    .map(
      (note) =>
        `<li><h4><a href="../insights/#${escape(note.id)}">${escape(note.title)}</a></h4><p>${escape(note.short)}</p></li>`,
    )
    .join('') +
  `</ul></div>`;

// ---- one night ----
const folded = (changes) =>
  `<details><summary>${changes.length} ${changes.length === 1 ? 'change' : 'changes'} that day</summary>${list(changes)}</details>`;
function night({ date, changes }) {
  const groups = addedOn(date);
  const notes = insights.filter((note) => note.added === date);
  const filters = ['projects', 'insights', 'assets'].filter((filter) =>
    filter === 'insights' ? notes.length : groups.some((group) => group.filter === filter),
  );
  const poster = `../projects/night-press/${press.toHash(press.forDate(date))}`;
  return `<li class="night" data-has="${filters.join(' ')}">
      <div class="when"><h2><time datetime="${date}">${day(date)} <span>${date.slice(0, 4)}</span></time></h2>
        <a href="${escape(poster)}" class="print" data-date="${date}" aria-label="The Night Press poster for ${day(date)}"></a></div>
      <div class="what">
        ${groups.map(thingGroup).join('\n        ')}
        ${notes.length ? learnedGroup(notes) : ''}
        ${filters.length ? folded(changes) : `<div class="only">${list(changes)}</div>`}
      </div>
    </li>`;
}

const next = upNext ? `<strong>${escape(upNext.name)}</strong> is up next. ${escape(upNext.what)}` : '';

export default () => ({
  'timeline/index.html': fill('timeline/index.html', {
    trail: coast,
    nights: nights.map(night).join('\n    '),
    next,
  }),
  'timeline/trail-day.svg': trail('day'),
  'timeline/trail-night.svg': trail('night'),
});
