// concepts/: a hundred ideas in AI in nine groups, each with a tool that teaches it. One list, data/concepts.json, makes three things:
// this page, the list in concepts/README.md for people on GitHub, and what gets built next. Nobody marks a concept as done by hand:
// it is ready as soon as a project with the tool's name is in data/projects.json.
import { doodles, doodle } from '../drawings/doodles.mjs';
import { escape, lines } from '../lib/html.mjs';
import { concepts, conceptGroups, nextTools } from '../lib/site.mjs';
import { cover } from '../parts/cards.mjs';
import { jumps } from '../parts/jumps.mjs';
import { page } from '../parts/page.mjs';
import { tags } from '../parts/tags.mjs';

const ready = concepts.filter((c) => c.live);
const KIND = { tool: 'Works on your own data', try: 'Try it and learn' };

// ---- one concept ----
const lessonLine = ({ lesson }) =>
  lesson && lesson.live
    ? `<p class="lesson">Lesson: <a href="../${escape(lesson.to)}">${escape(lesson.name)}</a></p>`
    : '';
const attributes = (c) => `id="${c.id}" data-for="${c.for.join(' ')}"${c.live ? ' data-ready' : ''}`;

/** A concept with a tool that works: its picture, the idea, and the way in. */
const readyCard = (c) =>
  `<li class="ready" ${attributes(c)}>` +
  cover({ ...c.live, lazy: true }) +
  `<h3>${escape(c.name)}</h3>` +
  tags(c.for) +
  `<p>${escape(c.plain)}</p>` +
  `<p class="tool"><a href="../${escape(c.live.to)}">${escape(c.tool.name)}</a><span>${escape(c.tool.does)}</span></p>` +
  lessonLine(c) +
  `</li>`;

/** A concept whose tool nobody has built yet. */
const plannedRow = (c) =>
  `<li ${attributes(c)}>` +
  `<h3>${escape(c.name)}</h3>` +
  `<p>${escape(c.plain)}</p>` +
  `<p class="tool"><b>${escape(c.tool.name)}</b><span>${escape(c.tool.does)}</span></p>` +
  lessonLine(c) +
  tags(c.for) +
  `</li>`;

const section = (group) => {
  const [done, planned] = [true, false].map((live) => group.concepts.filter((c) => Boolean(c.live) === live));
  return `  <section class="wrap block concepts" id="${group.key}">
    <div class="head"><h2>${escape(group.name)}</h2><p>${escape(group.about)}</p></div>
    ${done.length ? `<ul class="shelf made">\n      ${lines(done.map(readyCard))}\n    </ul>` : ''}
    ${planned.length ? `<details open><summary>Not built yet: ${planned.length}</summary>\n    <ul class="planned">\n      ${lines(planned.map(plannedRow))}\n    </ul></details>` : ''}
  </section>`;
};

// ---- the top of the page ----
const choice = (value, name, more = '') =>
  `<label><input type="radio" name="show" value="${value}"${more}><span>${name}</span></label>`;
const sorter = `<form id="sort" class="wrap sort" hidden>
    <fieldset><legend>Show</legend><div class="choices five">${choice('', 'All 100', ' checked')}${choice('ready', 'Ready now')}${choice('builders', 'For Builders')}${choice('shippers', 'For Shippers')}${choice('leaders', 'For Leaders')}</div></fieldset>
    <p id="count" class="soft" role="status"></p>
  </form>`;

const soon = nextTools.slice(0, 4);
const nextUp = `  <section class="wrap block">
    <div class="head"><h2>Coming next</h2><p>One of these most nights, in this order.</p></div>
    <ol class="soon">
      ${lines(soon.map((c, i) => `<li>${c.tool.name in doodles ? doodle(c.tool.name) : ''}<h3><span aria-hidden="true">${i + 1}</span> ${escape(c.tool.name)}</h3><p>${escape(c.tool.does)}</p></li>`))}
    </ol>
  </section>`;

const html = page({
  path: 'concepts/',
  color: 'concepts',
  title: '100 ideas in AI, each with a tool: cr8-maxx',
  name: '100 ideas in AI',
  lead: `What people who work with AI want to understand right now. Each idea gets a small tool you can use on your own work. ${ready.length} are ready, and more come most nights.`,
  share: 'concepts/share.png',
  styles: ['assets/pages/concepts.css'],
  scripts: ['assets/pages/concepts.js', 'assets/shared/covers.js'],
  body: `  <nav class="wrap" aria-label="The nine groups">${jumps()}</nav>
  ${sorter}
${conceptGroups.slice(0, 1).map(section).join('\n')}
${nextUp}
${conceptGroups.slice(1).map(section).join('\n')}
  <section class="wrap block"><div class="head"><h2>How the list was made</h2><p>Evals, search, swarms of agents and alignment were picked to come first. The two groups after that are what most people signed up for in the 100 most watched free lessons on <a href="https://maven.com/x/maven-rewind-2026">Maven in 2026</a>. The order of the rest is our own judgment. The words, the tools and the drawings are our own. Read on December 30, 2026.</p></div></section>`,
});

// ---- the same list for people who read it on GitHub ----
const who = (c) => c.for.map((key) => key[0].toUpperCase() + key.slice(1)).join(', ');
const row = (c) => {
  const tool = c.live ? `**[${c.tool.name}](../${c.live.to})**` : c.tool.name;
  const state = c.live
    ? 'Ready'
    : c.lesson && c.lesson.live
      ? `Lesson ready: [${c.lesson.name}](../${c.lesson.to})`
      : 'Planned';
  return `| ${c.name} | ${tool}: ${c.tool.does} | ${who(c)} | ${state} |`;
};
const readme = `# 100 ideas in AI, each with a tool

<!-- Written by scripts/build.mjs from data/concepts.json. Change that file, then run the build. -->

${ready.length} are ready. Each tool is one folder: open its page in a browser, or take its script and run it by itself. No install, no account, nothing sent anywhere.

**On the site:** https://cherenzac.github.io/cr8-maxx/concepts/

## Being built next, in this order

| | Tool | What it teaches | Who it helps | Kind |
| --- | --- | --- | --- | --- |
${nextTools.map((c, i) => `| ${i + 1} | ${c.tool.name}: ${c.tool.does} | ${c.name} | ${who(c)} | ${KIND[c.tool.kind]} |`).join('\n')}

${conceptGroups
  .map(
    (group) => `## ${group.name}

${group.about}

| Idea | Tool | Who it helps | State |
| --- | --- | --- | --- |
${group.concepts.map(row).join('\n')}
`,
  )
  .join('\n')}`;

export default () => ({ 'concepts/index.html': html, 'concepts/README.md': readme });
