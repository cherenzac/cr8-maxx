// The front page. The words are in index.html, and this fills in what changes.
import { officeLayers } from '../drawings/scene.mjs';
import { load } from '../lib/files.mjs';
import { escape, lines } from '../lib/html.mjs';
import { groups, ideas, inRoom, insights, notePicture, projects, rooms, SKETCHBOOK, upNext } from '../lib/site.mjs';
import { projectCard } from '../parts/cards.mjs';
import { doorway } from '../parts/doorway.mjs';
import { fill } from '../parts/frame.mjs';
import { jumps } from '../parts/jumps.mjs';
import { tags } from '../parts/tags.mjs';

const { made } = load('assets/home/made.js');
const roads = load('projects/road-trip-cards/postcard.js');

// ---- three things made here stand in the office. They stay the same whatever someone types. ----
const four = made('aloha');
const view = { place: 'Kailua', above: '', below: '', look: 'view', scene: 'coast', hour: 'morning', turn: 3 };
const viewCard = {
  name: 'postcard',
  svg: () => roads.render(view),
  href: `projects/road-trip-cards/${roads.toHash(view)}`,
};
const frames = [
  { make: 'poster', w: 111, h: 148, x: 744, ...four.poster },
  { make: 'postcard', w: 222, h: 148, x: 962, ...viewCard },
  { make: 'sign', ...made('beach').sign },
].map((frame) => ({ ...frame, name: `Open this ${frame.name}`, cover: `assets/pictures/made-${frame.make}.svg` }));

// ---- the links under the office ----
const capital = (text) => text[0].toUpperCase() + text.slice(1);
const madeLinks = `<ul class="four">${Object.entries(four)
  .map(
    ([make, item]) => `<li><a data-made="${make}" href="${escape(item.href)}">${escape(capital(item.name))}</a></li>`,
  )
  .join('')}<li><button class="link" type="button" id="send" hidden>Send this word to a friend</button></li></ul>`;

// ---- the doors to the rooms: each fans out its newest things ----
function roomDoor(room) {
  const mine = inRoom(room);
  const fan = (mine.length > 1 ? mine : [...mine, projects.find((p) => p.path === SKETCHBOOK)]).slice(0, 3);
  const pictures = fan.map(
    (p, i) => `<img class="f${i}" src="${escape(p.path)}cover.svg" width="1200" height="800" alt="" loading="lazy">`,
  );
  return (
    `<li class="door room-${room.key}"><a href="${escape(room.path)}">` +
    `<span class="fan of${fan.length}" aria-hidden="true">${pictures.join('')}</span>` +
    `<span class="words"><b>${escape(room.name)}</b><span>${escape(room.line)}</span></span>` +
    `</a></li>`
  );
}
const roomDoors = `<ul class="doors">
      ${lines(rooms.map(roomDoor))}
    </ul>`;

// ---- the projects, and the choices that sort them ----
const choice = (key, name, more = '') =>
  `<label><input type="radio" name="kind" value="${key}"${more}><span>${escape(name)}</span></label>`;
const choices = [
  choice('', 'Everything', ' checked'),
  ...groups.map((group) => choice(group.key, group.name)),
  choice('everyone', 'Everyone'),
].join('');
const projectList = `<ul class="projects">
      ${lines(projects.map((p) => `<li data-for="${p.for.join(' ')}" data-thing>${projectCard(p, '')}</li>`))}
    </ul>`;

// ---- the ideas: not built yet, so they are still out at sea, each in a bottle ----
const bottle =
  `<svg class="bottle" viewBox="0 0 120 170" aria-hidden="true"><g>` +
  `<path class="glass" d="M46 34h28v24c0 12 20 18 20 42v44a14 14 0 0 1-14 14H40a14 14 0 0 1-14-14v-44c0-24 20-30 20-42Z"/>` +
  `<path class="note" d="M44 84h32v60H44Z"/>` +
  `<path class="ink" d="M51 97h18M51 108h18M51 119h12"/>` +
  `<path class="shine" d="M36 100q0-10 8-20M36 112v26"/>` +
  `<path class="cork" d="M48 14h24v22H48Z"/>` +
  `</g></svg>`;
const afloat = (idea) =>
  `<li${idea === upNext ? ' class="next"' : ''}>${bottle}<div>` +
  `<h3>${escape(idea.name)}</h3>` +
  tags(idea.for, '') +
  `<p>${escape(idea.what)}</p>` +
  (idea === upNext ? '<span class="tag">Up next</span>' : '') +
  `</div></li>`;
const ideaList = `<ul class="ideas">
      ${lines(ideas.slice(0, 5).map(afloat))}
    </ul>`;

// ---- the book of insights ----
const bookPage = (note, i) =>
  `<li data-pic="${escape(notePicture(note))}"><article>` +
  `<p class="no">${i + 1} of ${insights.length}</p>` +
  `<h3>${escape(note.title)}</h3>` +
  `<p>${escape(note.short)}</p>` +
  `<p><a href="insights/#${escape(note.id)}">Read the note</a></p>` +
  `</article></li>`;
const book = `<ol class="pages">
      ${lines(insights.map(bookPage))}
    </ol>`;

export default () => ({
  'index.html': fill('index.html', {
    office: officeLayers({ frames }),
    made: madeLinks,
    path: doorway('path/'),
    concepts: jumps('concepts/'),
    rooms: roomDoors,
    kinds: choices,
    projects: projectList,
    ideas: ideaList,
    insights: book,
  }),
  ...Object.fromEntries(frames.map((frame) => [frame.cover, `${frame.svg()}\n`])),
});
