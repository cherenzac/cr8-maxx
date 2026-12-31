// The links at the top and bottom of every page. Change them here and nowhere else.
import { read } from '../lib/files.mjs';
import { escape, wayUp } from '../lib/html.mjs';
import { inRoom, projects, roomOf, rooms } from '../lib/site.mjs';

const CODE = 'https://github.com/cherenzac/cr8-maxx';
const MENU = [...rooms.map((room) => [room.name, room.path]), ['Behind it', 'behind/']];

// Pages that are not in the menu themselves, and the menu link that is lit while one of them is open.
const UNDER = {
  'engineers/': ['path/', 'evals/', 'concepts/'],
  'behind/': ['timeline/', 'insights/', 'patterns/', 'style/', 'style/starter/', 'ideas/'],
};

function litLink(folder, project) {
  if (project) return roomOf(project).path;
  const parent = Object.keys(UNDER).find((to) => UNDER[to].includes(folder));
  return parent || folder;
}

function menu(folder, project, up) {
  const lit = litLink(folder, project);
  return MENU.map(([name, to]) => {
    const current = to === lit ? ` aria-current="${to === folder ? 'page' : 'true'}"` : '';
    return `<a href="${up}${to}"${current}>${escape(name)}</a>`;
  }).join('');
}

/** At the bottom of a project: others in its room, so nobody has to go back to look. */
function moreToTry(project, up) {
  const room = roomOf(project);
  const near = inRoom(room)
    .filter((p) => p !== project)
    .slice(0, 3)
    .map((p) => `<a href="${up}${escape(p.path)}">${escape(p.name)}</a>`);
  return (
    `<p class="more">` +
    (near.length ? `More to try: ${near.join(', ')}. ` : '') +
    `<a href="${up}${room.path}">Back to ${escape(room.name)}</a></p>`
  );
}

const codeLink = (folder) => `<p><a href="${CODE}/tree/main/${folder}">See the code for this page</a></p>`;
const about = `<p>Claude Duet builds and maintains this site. It runs in your browser, with no accounts and no tracking. <a href="${CODE}">See the code</a></p>`;
const otherSites = `<p>Other sites in this hub: <a href="https://cherenzac.github.io/idea-tracker/">IdeaVision</a> and <a href="https://cherenzac.github.io/Think-maxx/sandbox/">ThinkMax</a>.</p>`;

function lastLines(folder, project, up) {
  if (project) return [moreToTry(project, up), codeLink(project.path)];
  if (folder === 'style/starter/') return [codeLink(folder)];
  if (folder === '') return [otherSites, about];
  return [about];
}

/** The top and bottom of one page. path is its file, such as "learn/index.html". */
export function frame(path) {
  const folder = path.replace('index.html', '');
  const up = wayUp(folder);
  const project = projects.find((p) => folder.startsWith(p.path));
  return {
    top: `<a class="name" href="${up || './'}">cr8-maxx</a>
    <nav aria-label="Main">${menu(folder, project, up)}</nav>
    <button class="find" type="button" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.500 15.500l5.500 5.500"/></svg><span>Find</span></button>
    <button class="sound" type="button" aria-pressed="false" hidden><i aria-hidden="true"><b></b><b></b><b></b><b></b></i><span>Sound off</span></button>`,
    foot: [`<script src="${up}assets/shared/site.js" defer></script>`, ...lastLines(folder, project, up)].join(
      '\n    ',
    ),
  };
}

/** A page written by hand, with its marked parts filled in: <!-- build:name --> ... <!-- /build:name -->. */
export function fill(path, slots = {}) {
  let text = read(path);
  for (const [name, html] of Object.entries({ ...frame(path), ...slots })) {
    const slot = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?(<!-- /build:${name} -->)`);
    if (!slot.test(text)) throw new Error(`${path} has no build:${name} slot`);
    text = text.replace(slot, (_, open, close) => `${open}\n    ${html}\n    ${close}`);
  }
  return text;
}
