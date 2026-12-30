import { doodle } from './doodles.mjs';
import { guides, tags } from './guides.mjs';
// The pages that hold everything together: one for each room in data/rooms.json, one for every idea, and one for how the site is made.
// Rooms are data. To rename one, change data/rooms.json and run the build. To move a project, change its kind.
const FONT_HEAD = (title, about, up, path, styles = [], share = 'assets/share.png') => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'">
<title>${title}</title>
<meta name="description" content="${about}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${about}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://cherenzac.github.io/cr8-maxx/${path}">
<meta property="og:image" content="https://cherenzac.github.io/cr8-maxx/${share}">
<meta name="twitter:card" content="summary_large_image">
<style>@view-transition{navigation:auto}</style>
<link rel="icon" href="${up}assets/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}assets/shared/site.css">
<link rel="stylesheet" href="${up}assets/pages/rooms.css">${styles.map((s) => `\n<link rel="stylesheet" href="${up}${s}">`).join('')}
</head>`;

/** kit: { escape, rooms, projects, ideas, questions, assets, insights, nights, parts, day, has } */
export function roomPages(kit, frame) {
  const { escape, rooms, projects, ideas, questions, assets, insights, nights, parts, day, hasPlay, groups, evals } =
    kit;
  const page = ({ path, room, title, name, lead, body, scripts = '', styles, share, main = '' }) => {
    const up = '../'.repeat(path.split('/').length - 1);
    const { top, foot } = frame(`${path}index.html`);
    return `${FONT_HEAD(escape(title), escape(lead), up, path, styles, share)}
<body>
<a class="skip" href="#main">Skip to the page</a>
<div class="roof room-${room}"><header class="wrap top">
  <!-- build:top -->
    ${top}
    <!-- /build:top -->
</header>
<div class="wrap lead"><h1>${escape(name)}</h1><p>${escape(lead)}</p></div></div>
<main id="main"${main}>
${body}
</main>
<div class="sea"><footer class="wrap foot">
  <!-- build:foot -->
    ${foot}
    <!-- /build:foot -->
</footer></div>
${scripts}</body>
</html>
`;
  };
  const card = (p) =>
    `<li data-thing>` +
    `<a class="cover" href="../${escape(p.path)}" tabindex="-1" aria-hidden="true"${hasPlay(p.path) ? ` data-play="../${escape(p.path)}play.svg"` : ''}>` +
    `<img src="../${escape(p.path)}cover.svg" width="1200" height="800" alt="${escape(p.alt)}"></a>` +
    `<div class="say">` +
    `<h3>` +
    `<a href="../${escape(p.path)}">` +
    escape(p.name) +
    `</a></h3>` +
    tags(kit, p.for) +
    `<p>` +
    escape(p.what) +
    `</p></div></li>`;
  const cards = (list, more = '') =>
    `<ul class="shelf${list.length === 1 ? ' one' : ''}${more}">\n      ${list.map(card).join('\n      ')}\n    </ul>`;
  const block = (title, about, inside, id = '') => `  <section class="wrap block"${id ? ` id="${id}"` : ''}>
    <div class="head"><h2>${title}</h2>${about ? `<p>${about}</p>` : ''}</div>
    ${inside}
  </section>`;
  const idea = (i, n) =>
    `<li class="idea${i.state === 'next' ? ' next' : ''}">` +
    doodle(i.name) +
    `<div>` +
    `<h3>` +
    `<span class="no" aria-hidden="true">` +
    n +
    `</span>` +
    escape(i.name) +
    (i.state === 'next' ? ' <span class="tag">Up next</span>' : '') +
    `</h3>` +
    tags(kit, i.for) +
    `<p>` +
    escape(i.what) +
    `</p>` +
    (i.who ? `<p class="soft">` + `<b>Who it helps:</b> ${escape(i.who)}` + `</p>` : '') +
    `</div></li>`;
  const inRoom = (room) => projects.filter((p) => room.kinds.includes(p.kind));
  const waiting = (key) => ideas.filter((i) => i.room === key);
  const ofRoom = (key) => rooms.find((r) => r.key === key);
  const next = (key, about) =>
    waiting(key).length
      ? `${block(
          'Next on the bench',
          about,
          `<ol class="bench-list">\n      ${waiting(key)
            .map((i, n) => idea(i, n + 1))
            .join('\n      ')}\n    </ol>`,
          'ideas',
        )}`
      : '';
  const sketch = (l) =>
    `<li>` +
    `<a href="../projects/ai-sketchbook/${l.slug}/">` +
    `<img src="../projects/ai-sketchbook/sketches/${l.slug}.svg" width="1200" height="800" alt="" loading="lazy">` +
    `<b>` +
    escape(l.title) +
    `</b></a>` +
    `<p>` +
    escape(l.short) +
    `</p></li>`;
  const lessonOf = (path) => parts.flatMap((p) => p.lessons).find((l) => path === `projects/ai-sketchbook/${l.slug}/`);
  const answers = (to) => {
    const p = projects.find((x) => x.path === to);
    const l = lessonOf(to);
    return p ? [p.name, 'Tool'] : [l.title, 'Lesson'];
  };

  const body = {
    engineers: (room) => [
      `  <section class="wrap block"><ul class="ways">
      <li><a href="../evals/"><b>Evals, start to finish</b><span>Five jobs in order, from the first bad answer to the day it gets worse. ${evals.flatMap((s) => s.show).length} tools and lessons, built and planned.</span></a></li>
      <li><a href="../path/"><b>Pick your path</b><span>Say whether you build it, ship it or answer for it, and get the projects that fit.</span></a></li>
    </ul></section>`,
      block(
        'What happened at work?',
        'Pick the one that sounds like today.',
        `<ul class="asks">
      ${questions
        .map((q) => {
          const [name, kind] = answers(q.to);
          return (
            `<li>` +
            `<a href="../${escape(q.to)}">` +
            `<span class="ask">` +
            escape(q.ask) +
            `</span>` +
            `<span class="to">` +
            `<b>` +
            escape(name) +
            `</b> ${kind}` +
            `</span></a></li>`
          );
        })
        .join('\n      ')}
    </ul>`,
      ),
      block('Ready to use', 'Nothing to install, and nothing you type leaves your browser.', cards(inRoom(room))),
      next(
        room.key,
        'In the order they will be built. Each starts from a problem that people have measured or written about.',
      ),
    ],
    learn: (room) => [
      block('Start here', '', cards([...inRoom(room)].sort((a) => (a.name === 'AI Sketchbook' ? -1 : 1)))),
      ...parts.map((part, i) =>
        block(
          `${i + 1}. ${escape(part.name)}`,
          escape(part.about),
          `<ul class="lessons">\n      ${part.lessons.map(sketch).join('\n      ')}\n    </ul>`,
        ),
      ),
      next(room.key, 'Lessons that nobody has built yet.'),
    ],
    make: (room) => [
      block(
        'On a screen',
        'Download a picture for a slide, a post or a wall.',
        cards(inRoom(room).filter((p) => p.kind === 'picture')),
      ),
      block('With your hands', 'Print, cut, fold or sew.', cards(inRoom(room).filter((p) => p.kind === 'print'))),
      next(room.key, ''),
    ],
    daily: (room) => [
      block(
        'Today',
        '',
        `<div class="today"><a class="poster" id="poster" href="../projects/night-press/"><img id="print" src="../assets/pictures/made-poster.svg" width="900" height="1200" alt=""></a>
      <div class="say"><h3 id="date">Today's poster</h3><p>Every date has its own Night Press poster, drawn from the date itself.</p><p class="actions"><a class="button" id="open" href="../projects/night-press/">Open this poster</a></p>
      <h3>Today's puzzle</h3><p>Reach a number of people in the crowd, in four tries. It is the same number for everyone.</p><p class="actions"><a class="button plain" href="../projects/word-of-mouth/">Play in Word of Mouth</a></p></div></div>`,
      ),
      block('For the things you do every day', '', cards(inRoom(room))),
      next(room.key, ''),
    ],
  };
  const files = {};
  for (const room of rooms) {
    files[`${room.path}index.html`] = page({
      path: room.path,
      room: room.key,
      title: `${room.name}: cr8-maxx`,
      name: room.name,
      lead: room.lead,
      body: body[room.key](room).filter(Boolean).join('\n'),
      scripts:
        `${room.key === 'daily' ? '<script src="../projects/night-press/press.js" defer></script>\n<script src="../assets/pages/today.js" defer></script>\n' : ''}` +
        `<script src="../assets/shared/covers.js" defer></script>\n`,
    });
  }
  files['ideas/index.html'] = page({
    path: 'ideas/',
    room: 'behind',
    title: 'Every idea: cr8-maxx',
    name: 'Every idea',
    lead: 'What nobody has built yet, room by room, in the order it will be built. A new idea joins the list most weeks.',
    body: rooms
      .filter((r) => waiting(r.key).length)
      .map((r) =>
        block(
          `<a href="../${r.path}">${escape(r.name)}</a>`,
          '',
          `<ol class="bench-list">\n      ${waiting(r.key)
            .map((i, n) => idea(i, n + 1))
            .join('\n      ')}\n    </ol>`,
          r.key,
        ),
      )
      .join('\n'),
  });
  Object.assign(files, guides({ ...kit, page, block, cards }));
  const doors = [
    [
      'Timeline',
      'timeline/',
      'timeline/trail-day.svg',
      'Every project by the day it was added, on a road you can drive along.',
    ],
    [
      'Insights',
      'insights/',
      `${insights[0].seen[0] === './' ? 'assets/pictures/office-sunset.svg' : `${insights[0].seen[0]}cover.svg`}`,
      `${insights.length} short notes on what the building has shown so far.`,
    ],
    [
      'Ideas',
      'ideas/',
      'assets/pictures/office-night.svg',
      `${ideas.length} things nobody has built yet, and why each is worth building.`,
    ],
    ...assets.filter((a) => a.kind === 'Page').map((a) => [a.name, a.path, a.cover, a.what]),
  ];
  files['behind/index.html'] = page({
    path: 'behind/',
    room: 'behind',
    title: 'Behind it: cr8-maxx',
    name: 'Behind it',
    lead: 'How this site gets made. Something changes almost every night, and all of it is written down here.',
    body: [
      block(
        'Look around',
        '',
        `<ul class="shelf">\n      ${doors.map(([name, to, pic, what]) => `<li>` + `<a class="cover" href="../${to}" tabindex="-1" aria-hidden="true">` + `<img src="../${pic}" width="1200" height="800" alt=""></a>` + `<div class="say">` + `<h3>` + `<a href="../${to}">` + escape(name) + `</a></h3>` + `<p>` + escape(what) + `</p></div></li>`).join('\n      ')}\n    </ul>`,
      ),
      block(
        'Latest changes',
        '',
        `<ol class="log">\n      ${nights
          .slice(0, 3)
          .map(
            (n) =>
              `<li><h3><time datetime="${n.date}">${day(n.date)}</time></h3><ul>${n.changes
                .slice(0, 8)
                .map((c) => `<li>${escape(c)}</li>`)
                .join('')}</ul></li>`,
          )
          .join(
            '\n      ',
          )}\n    </ol>\n    <p class="rest"><a href="../timeline/">Every change since the first day</a></p>`,
      ),
    ].join('\n'),
  });
  // ---- what Find looks through ----
  const roomOf = (p) => rooms.find((r) => r.kinds.includes(p.kind)).name;
  const list = [
    ...projects.map((p) => ({
      n: p.name,
      w: p.what,
      p: p.path,
      r: roomOf(p),
      i: `${p.path}cover.svg`,
      k: `${p.also || ''} ${p.for.join(' ')}`,
    })),
    ...questions.map((q) => ({
      n: q.ask,
      w: answers(q.to)[0],
      p: q.to,
      r: 'Question',
      i: lessonOf(q.to) ? `projects/ai-sketchbook/sketches/${lessonOf(q.to).slug}.svg` : `${q.to}cover.svg`,
      k: '',
    })),
    ...parts
      .flatMap((part) => part.lessons)
      .map((l) => ({
        n: l.title,
        w: l.short,
        p: `projects/ai-sketchbook/${l.slug}/`,
        r: 'Lesson',
        i: `projects/ai-sketchbook/sketches/${l.slug}.svg`,
        k: '',
      })),
    ...rooms.map((r) => ({ n: r.name, w: r.line, p: r.path, r: 'Room', i: `${inRoom(r)[0].path}cover.svg`, k: r.key })),
    {
      n: 'Pick your path',
      w: 'Say who you are and get the projects that fit.',
      p: 'path/',
      r: '',
      i: 'projects/run-it-again/cover.svg',
      k: 'persona builder shipper leader engineer executive product role who',
    },
    {
      n: 'Evals, start to finish',
      w: 'Five jobs in order, with the tools and lessons for each.',
      p: 'evals/',
      r: '',
      i: 'projects/planted-mistakes/cover.svg',
      k: 'eval evals judge tests llm quality backlog',
    },
    ...groups.map((g) => ({
      n: g.tap,
      w: `${g.name}: ${g.who}`,
      p: `path/#${g.id}`,
      r: 'Path',
      i: 'projects/second-judge/cover.svg',
      k: '',
    })),
    ...insights.map((n) => ({
      n: n.title,
      w: n.short,
      p: `insights/#${n.id}`,
      r: 'Insight',
      i: n.seen[0] === './' ? 'assets/pictures/office-day.svg' : `${n.seen[0]}cover.svg`,
      k: '',
    })),
    ...doors.map(([name, to, pic, what]) => ({
      n: name,
      w: what,
      p: to,
      r: ofRoom('behind') ? '' : 'Behind it',
      i: pic,
      k: '',
    })),
    ...ideas.map((i) => ({
      n: i.name,
      w: i.what,
      p: `ideas/#${i.room}`,
      r: 'Idea, not built yet',
      i: 'assets/icon.svg',
      k: i.for.join(' '),
    })),
  ];
  files['assets/shared/find-list.js'] =
    `/* Written by scripts/build.mjs: everything Find can open. */\nglobalThis.Cr8List = ${JSON.stringify(list)};\n`;
  return files;
}

/** The four doors on the front page: each fans out its newest things. */
export function roomDoors({ escape, rooms, projects }) {
  return `<ul class="doors">
      ${rooms
        .map((room) => {
          const mine = projects.filter((p) => room.kinds.includes(p.kind));
          const fan = (mine.length > 1 ? mine : [...mine, ...projects.filter((p) => p.name === 'AI Sketchbook')]).slice(
            0,
            3,
          );
          return (
            `<li class="door room-${room.key}">` +
            `<a href="${escape(room.path)}">` +
            `<span class="fan of${fan.length}" aria-hidden="true">` +
            fan
              .map(
                (p, i) =>
                  `<img class="f${i}" src="${escape(p.path)}cover.svg" width="1200" height="800" alt="" loading="lazy">`,
              )
              .join('') +
            `</span>` +
            `<span class="words">` +
            `<b>` +
            escape(room.name) +
            `</b>` +
            `<span>` +
            escape(room.line) +
            `</span></span></a></li>`
          );
        })
        .join('\n      ')}
    </ul>`;
}
