// Two pages that sort the same projects another way: evals/ by the job to be done, and path/ by who is asking and which skill they need.
// Both are data: data/evals.json and data/groups.json name projects, lessons and ideas. A name that is not built yet shows as "Not built yet",
// and it turns into a working link by itself on the night it moves from data/ideas.json to data/projects.json.
import { doodle } from './doodles.mjs';
import { door, icon } from './doors.mjs';

/** The three doors. On the front page they are links, and on path/ assets/pages/path.js opens one in place. */
export const doorway = ({ escape, groups }, to = '') => `<ul class="doorway">
      ${groups.map((g) => `<li>` + `<a class="d-${g.key}" href="${to}#${g.id}">` + `<span class="arch">` + door(g.key) + `<span class="shutter l"></span>` + `<span class="shutter r"></span></span>` + `<span class="words">` + `<b>` + escape(g.tap) + `</b>` + `<span class="who">` + escape(g.who) + `</span></span></a></li>`).join('\n      ')}
    </ul>`;

/** Who a project or an idea is for. Each tag opens that path. up is the way back to the front page. */
export const tags = ({ escape, groups }, list, up = '../') =>
  `<p class="who-for"><span>For</span> ${list
    .map((key) => {
      const g = groups.find((x) => x.key === key);
      return g
        ? `<a class="t-${key}" href="${up}path/#${g.id}">${icon(key)}${escape(g.name)}</a>`
        : '<b class="t-everyone">Everyone</b>';
    })
    .join(' ')}</p>`;

/** Finds a name in the projects, the lessons and the ideas, in that order. */
export function finder({ projects, parts, ideas, hasPlay, groups }) {
  const lessons = parts.flatMap((part) => part.lessons);
  return (name) => {
    const p = projects.find((x) => x.name === name);
    if (p)
      return {
        name,
        live: true,
        kind: 'Tool',
        for: p.for,
        to: p.path,
        what: p.what,
        pic: `${p.path}cover.svg`,
        alt: p.alt,
        play: hasPlay(p.path) ? `${p.path}play.svg` : '',
      };
    const l = lessons.find((x) => x.title === name);
    if (l)
      return {
        name,
        live: true,
        kind: 'Lesson',
        for: groups.filter((g) => g.skills.some((k) => k.show.includes(name))).map((g) => g.key),
        to: `projects/ai-sketchbook/${l.slug}/`,
        what: l.short,
        pic: `projects/ai-sketchbook/sketches/${l.slug}.svg`,
        alt: '',
        play: '',
      };
    const i = ideas.find((x) => x.name === name);
    if (i)
      return {
        name,
        live: false,
        kind: 'Idea',
        for: i.for,
        to: `ideas/#${i.room}`,
        what: i.what,
        next: i.state === 'next',
      };
    throw new Error(`"${name}" is not a project, a lesson or an idea`);
  };
}

export function guides(kit) {
  const { escape, page, groups, evals } = kit;
  const find = finder(kit);
  const tag = (x) => `<span class="not-yet">${x.next ? 'Up next, not built yet' : 'Not built yet'}</span>`;
  const cover = (x) =>
    `<a class="cover" href="../${escape(x.to)}" tabindex="-1" aria-hidden="true"${x.play ? ` data-play="../${escape(x.play)}"` : ''}>` +
    `<img src="../${escape(x.pic)}" width="1200" height="800" alt="${escape(x.alt)}" loading="lazy"></a>`;
  const who = (x) => tags(kit, x.for);
  const later = (list) =>
    list.length
      ? `<ul class="later">
      ${list.map((x) => `<li>` + doodle(x.name) + `<h4>` + escape(x.name) + `</h4>` + tag(x) + who(x) + `<p>` + escape(x.what) + `</p></li>`).join('\n      ')}
    </ul>`
      : '';

  // ---- who is asking, and which skill they need today ----
  const match = (names) =>
    names
      .map(find)
      .sort((a, b) => b.live - a.live)
      .map((x, i) =>
        x.live
          ? `<li${i ? '' : ' class="best"'}>` +
            (i ? '' : cover(x)) +
            `<h4>` +
            `<a href="../${escape(x.to)}">` +
            escape(x.name) +
            `</a></h4>` +
            who(x) +
            `<p>` +
            escape(x.what) +
            `</p>` +
            (i
              ? ''
              : `<p class="actions">` +
                `<a class="button" href="../${escape(x.to)}">Open ${x.kind === 'Lesson' ? 'the lesson' : 'it'}` +
                `</a></p>`) +
            `</li>`
          : `<li><h4>${escape(x.name)}</h4>${tag(x)}${who(x)}<p>${escape(x.what)}</p></li>`,
      )
      .join('');
  const group = (g) => {
    const now = g.skills.filter((k) => k.show.some((name) => find(name).live));
    const wait = g.skills.filter((k) => !now.includes(k));
    return `  <section class="wrap block group" id="${g.id}">
    <div class="head"><h2>${escape(g.tap)}</h2><p>You know it's you if this is familiar: ${escape(g.know[0].toLowerCase() + g.know.slice(1))}</p><p><button class="linkish share" type="button" hidden>Copy a link to this path</button></p></div>
    <h3 class="sub">Which skill do you need today?</h3>
    <div class="asked">
      ${now.map((k) => `<h3>` + `<b>` + escape(k.name) + `</b>` + `<span>` + escape(k.said) + `</span></h3>` + `<ul class="match">` + match(k.show) + `</ul>`).join('\n      ')}
    </div>
    ${wait.map((k) => `<h3 class="sub">` + escape(k.name) + `</h3>\n    <p class="said">` + `${escape(k.said)} Nothing here is built yet, and these are coming.</p>\n    ${later(k.show.map(find))}`).join('\n    ')}
  </section>`;
  };
  const files = {};
  files['path/index.html'] = page({
    path: 'path/',
    share: 'path/share.png',
    room: 'path',
    main: ' class="paths"',
    styles: ['assets/pages/path.css'],
    title: 'Pick your path: cr8-maxx',
    name: 'Pick your path',
    lead: 'For people who already work with AI. Say what your part is, then pick the skill you need today.',
    body: `  <section class="wrap block" aria-label="Who are you?">
    ${doorway(kit)}
    <div class="under"><button class="linkish" type="button" id="every" hidden>Show me everything</button><p>New to AI? Start with <a href="../projects/ai-sketchbook/">AI Sketchbook</a>.</p><p id="kept" hidden>This browser remembers your pick, and nothing is sent. <button class="linkish" type="button" id="forget">Forget it</button></p></div>
  </section>
${groups.map(group).join('\n')}`,
    scripts:
      '<script src="../assets/pages/path.js" defer></script>\n<script src="../assets/shared/covers.js" defer></script>\n',
  });

  // ---- the five jobs of an eval ----
  const step = (s, i) => {
    const all = s.show.map(find);
    const live = all.filter((x) => x.live);
    const wait = all.filter((x) => !x.live);
    return `  <section class="wrap block step" id="step-${i + 1}">
    <div class="head"><span class="big" aria-hidden="true">${i + 1}</span><h2>${escape(s.name)}</h2><p>${escape(s.about)}</p></div>
    <div>${live.length ? `<ul class="shelf${live.length === 1 ? ' one' : ''}">` + live.map((x) => `<li>` + cover(x) + `<div class="say">` + `<h3>` + `<a href="../${escape(x.to)}">` + escape(x.name) + `</a></h3>` + who(x) + `<p>` + escape(x.what) + `</p></div></li>`).join('') + `</ul>` : ''}
    ${later(wait)}</div>
  </section>`;
  };
  files['evals/index.html'] = page({
    path: 'evals/',
    room: 'evals',
    styles: ['assets/pages/path.css'],
    title: 'Evals: cr8-maxx',
    name: 'Evals',
    lead: 'How to know your AI is good enough, in five jobs. Each has tools you can use today, and what we are building next.',
    body: `  <nav class="wrap" aria-label="The five jobs"><ol class="stones pond">
      ${evals.map((s, i) => `<li>` + `<a href="#step-${i + 1}">` + `<i aria-hidden="true">` + (i + 1) + `</i>` + `<span>` + escape(s.name) + `</span></a></li>`).join('\n      ')}
    </ol></nav>
${evals.map(step).join('\n')}
  <section class="wrap block"><div class="head"><h2>What gets built, and when</h2><p>The next one is <b>${escape((kit.ideas.find((i) => i.state === 'next') || {}).name || 'not picked yet')}</b>. <a href="../ideas/">Every idea is on one page</a>, in the order it will be built, with the problem behind it and a source.</p></div></section>`,
    scripts: '<script src="../assets/shared/covers.js" defer></script>\n',
  });
  return files;
}
