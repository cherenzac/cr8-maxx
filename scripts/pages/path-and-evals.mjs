// Two pages that sort the same projects another way: path/ by who is asking and which skill they need, and evals/ by the job to be done.
// Both are data: data/groups.json and data/evals.json name projects, lessons and ideas. A name that is not built yet shows as
// "Not built yet", and it turns into a working link by itself on the night it moves from data/ideas.json to data/projects.json.
import { doodle } from '../drawings/doodles.mjs';
import { escape, lines } from '../lib/html.mjs';
import { evals, find, groups, upNext } from '../lib/site.mjs';
import { cover, words } from '../parts/cards.mjs';
import { doorway } from '../parts/doorway.mjs';
import { page } from '../parts/page.mjs';
import { tags } from '../parts/tags.mjs';

const live = (names) => names.map(find).filter((x) => x.live);
const waiting = (names) => names.map(find).filter((x) => !x.live);

const notYet = (x) => `<span class="not-yet">${x.next ? 'Up next, not built yet' : 'Not built yet'}</span>`;
const later = (names) =>
  waiting(names).length
    ? `<ul class="later">
      ${lines(waiting(names).map((x) => `<li>${doodle(x.name)}<h4>${escape(x.name)}</h4>${notYet(x)}${tags(x.for)}<p>${escape(x.what)}</p></li>`))}
    </ul>`
    : '';

// ---- path/: who is asking, and which skill they need today ----
/** What fits a skill. The first one that works gets a picture and a button. */
function match(x, place) {
  if (!x.live) return `<li><h4>${escape(x.name)}</h4>${notYet(x)}${tags(x.for)}<p>${escape(x.what)}</p></li>`;
  const link = `<h4><a href="../${escape(x.to)}">${escape(x.name)}</a></h4>${tags(x.for)}<p>${escape(x.what)}</p>`;
  if (place > 0) return `<li>${link}</li>`;
  const open = x.kind === 'Lesson' ? 'Open the lesson' : 'Open it';
  return (
    `<li class="best">${cover({ ...x, lazy: true })}${link}` +
    `<p class="actions"><a class="button" href="../${escape(x.to)}">${open}</a></p></li>`
  );
}
const skillNow = (skill) =>
  `<h3><b>${escape(skill.name)}</b><span>${escape(skill.said)}</span></h3>` +
  `<ul class="match">${[...live(skill.show), ...waiting(skill.show)].map(match).join('')}</ul>`;
const skillLater = (skill) => `<h3 class="sub">${escape(skill.name)}</h3>
    <p class="said">${escape(skill.said)} Nothing here is built yet, and these are coming.</p>
    ${later(skill.show)}`;

const lower = (text) => text[0].toLowerCase() + text.slice(1);
const group = (g) => `  <section class="wrap block group" id="${g.id}">
    <div class="head"><h2>${escape(g.tap)}</h2><p>You know it's you if this is familiar: ${escape(lower(g.know))}</p><p><button class="linkish share" type="button" hidden>Copy a link to this path</button></p></div>
    <h3 class="sub">Which skill do you need today?</h3>
    <div class="asked">
      ${lines(g.skills.filter((skill) => live(skill.show).length).map(skillNow))}
    </div>
    ${g.skills
      .filter((skill) => !live(skill.show).length)
      .map(skillLater)
      .join('\n    ')}
  </section>`;

const path = page({
  path: 'path/',
  color: 'path',
  title: 'Pick your path: cr8-maxx',
  name: 'Pick your path',
  lead: 'For people who already work with AI. Say what your part is, then pick the skill you need today.',
  share: 'path/share.png',
  main: ' class="paths"',
  styles: ['assets/pages/path.css'],
  scripts: ['assets/pages/path.js', 'assets/shared/covers.js'],
  body: `  <section class="wrap block" aria-label="Who are you?">
    ${doorway()}
    <div class="under"><button class="linkish" type="button" id="every" hidden>Show me everything</button><p>New to AI? Start with <a href="../projects/ai-sketchbook/">AI Sketchbook</a>.</p><p id="kept" hidden>This browser remembers your pick, and nothing is sent. <button class="linkish" type="button" id="forget">Forget it</button></p></div>
  </section>
${groups.map(group).join('\n')}`,
});

// ---- evals/: the five jobs ----
const stone = (job, i) =>
  `<li><a href="#step-${i + 1}"><i aria-hidden="true">${i + 1}</i><span>${escape(job.name)}</span></a></li>`;
const ready = (list) =>
  list.length
    ? `<ul class="shelf${list.length === 1 ? ' one' : ''}">` +
      list.map((x) => `<li>${cover({ ...x, lazy: true })}${words({ ...x, tag: tags(x.for) })}</li>`).join('') +
      `</ul>`
    : '';
const step = (job, i) => `  <section class="wrap block step" id="step-${i + 1}">
    <div class="head"><span class="big" aria-hidden="true">${i + 1}</span><h2>${escape(job.name)}</h2><p>${escape(job.about)}</p></div>
    <div>${ready(live(job.show))}
    ${later(job.show)}</div>
  </section>`;

const evalPage = page({
  path: 'evals/',
  color: 'evals',
  title: 'Evals: cr8-maxx',
  name: 'Evals',
  lead: 'How to know your AI is good enough, in five jobs. Each has tools you can use today, and what we are building next.',
  styles: ['assets/pages/path.css'],
  scripts: ['assets/shared/covers.js'],
  body: `  <nav class="wrap" aria-label="The five jobs"><ol class="stones pond">
      ${lines(evals.map(stone))}
    </ol></nav>
${evals.map(step).join('\n')}
  <section class="wrap block"><div class="head"><h2>What gets built, and when</h2><p>The next one is <b>${escape(upNext ? upNext.name : 'not picked yet')}</b>. <a href="../ideas/">Every idea is on one page</a>, in the order it will be built, with the problem behind it and a source.</p></div></section>`,
});

export default () => ({ 'path/index.html': path, 'evals/index.html': evalPage });
