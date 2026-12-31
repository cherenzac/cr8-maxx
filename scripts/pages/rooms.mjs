// One page for each room in data/rooms.json. To rename a room, change that file. To move a project, change its kind.
import { escape, lines } from '../lib/html.mjs';
import {
  concepts,
  evals,
  find,
  ideasIn,
  inRoom,
  lessonPath,
  lessonPicture,
  lessons,
  parts,
  projects,
  questions,
  rooms,
  SKETCHBOOK,
} from '../lib/site.mjs';
import { benchList, shelf } from '../parts/cards.mjs';
import { block, page } from '../parts/page.mjs';

const nextOnTheBench = (room, about) =>
  ideasIn(room).length ? block('Next on the bench', about, benchList(ideasIn(room)), 'ideas') : '';

// ---- AI tools ----
const toolCount = evals.flatMap((job) => job.show).length;
const waysIn = `  <section class="wrap block"><ul class="ways">
      <li><a href="../concepts/"><b>100 ideas in AI</b><span>What people want to understand right now, in nine groups. Each idea gets a small tool, and ${concepts.filter((c) => c.live).length} are ready.</span></a></li>
      <li><a href="../evals/"><b>Evals, start to finish</b><span>Five jobs in order, from the first bad answer to the day it gets worse. ${toolCount} tools and lessons, built and planned.</span></a></li>
      <li><a href="../path/"><b>Pick your path</b><span>Say whether you build it, ship it or answer for it, and get the projects that fit.</span></a></li>
    </ul></section>`;

/** The project or lesson that answers a question from work. */
export function answerTo(question) {
  const { name } = projects.find((p) => p.path === question.to) || {
    name: lessons.find((l) => lessonPath(l) === question.to).title,
  };
  return find(name);
}
function askedAtWork(question) {
  const { name, kind } = answerTo(question);
  return (
    `<li><a href="../${escape(question.to)}">` +
    `<span class="ask">${escape(question.ask)}</span>` +
    `<span class="to"><b>${escape(name)}</b> ${kind}</span></a></li>`
  );
}

const engineers = (room) => [
  waysIn,
  block(
    'What happened at work?',
    'Pick the one that sounds like today.',
    `<ul class="asks">\n      ${lines(questions.map(askedAtWork))}\n    </ul>`,
  ),
  block('Ready to use', 'Nothing to install, and nothing you type leaves your browser.', shelf(inRoom(room))),
  nextOnTheBench(
    room,
    'In the order they will be built. Each starts from a problem that people have measured or written about.',
  ),
];

// ---- Learn ----
const lessonCard = (lesson) =>
  `<li><a href="../${lessonPath(lesson)}">` +
  `<img src="../${lessonPicture(lesson)}" width="1200" height="800" alt="" loading="lazy"><b>${escape(lesson.title)}</b></a>` +
  `<p>${escape(lesson.short)}</p></li>`;
const lessonBlock = (part, i) =>
  block(
    `${i + 1}. ${escape(part.name)}`,
    escape(part.about),
    `<ul class="lessons">\n      ${lines(part.lessons.map(lessonCard))}\n    </ul>`,
  );
const sketchbookFirst = (list) => [
  ...list.filter((p) => p.path === SKETCHBOOK),
  ...list.filter((p) => p.path !== SKETCHBOOK),
];

const learn = (room) => [
  block('Start here', '', shelf(sketchbookFirst(inRoom(room)))),
  ...parts.map(lessonBlock),
  nextOnTheBench(room, 'Lessons that nobody has built yet.'),
];

// ---- Make ----
const make = (room) => {
  const ofKind = (kind) => shelf(inRoom(room).filter((p) => p.kind === kind));
  return [
    block('On a screen', 'Download a picture for a slide, a post or a wall.', ofKind('picture')),
    block('With your hands', 'Print, cut, fold or sew.', ofKind('print')),
    nextOnTheBench(room, ''),
  ];
};

// ---- Every day ----
const today = `<div class="today"><a class="poster" id="poster" href="../projects/night-press/"><img id="print" src="../assets/pictures/made-poster.svg" width="900" height="1200" alt=""></a>
      <div class="say"><h3 id="date">Today's poster</h3><p>Every date has its own Night Press poster, drawn from the date itself.</p><p class="actions"><a class="button" id="open" href="../projects/night-press/">Open this poster</a></p>
      <h3>Today's puzzle</h3><p>Reach a number of people in the crowd, in four tries. It is the same number for everyone.</p><p class="actions"><a class="button plain" href="../projects/word-of-mouth/">Play in Word of Mouth</a></p></div></div>`;

const daily = (room) => [
  block('Today', '', today),
  block('For the things you do every day', '', shelf(inRoom(room))),
  nextOnTheBench(room, ''),
];

// ---- the four pages ----
const BODY = { engineers, learn, make, daily };
const SCRIPTS = { daily: ['projects/night-press/press.js', 'assets/pages/today.js'] };

const roomPage = (room) =>
  page({
    path: room.path,
    color: room.key,
    title: `${room.name}: cr8-maxx`,
    name: room.name,
    lead: room.lead,
    body: BODY[room.key](room).filter(Boolean).join('\n'),
    scripts: [...(SCRIPTS[room.key] || []), 'assets/shared/covers.js'],
  });

export default () => Object.fromEntries(rooms.map((room) => [`${room.path}index.html`, roomPage(room)]));
