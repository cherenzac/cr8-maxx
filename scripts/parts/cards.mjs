// How a project, an idea or a page looks in a list.
import { doodle } from '../drawings/doodles.mjs';
import { escape, lines } from '../lib/html.mjs';
import { filmOf, upNext } from '../lib/site.mjs';
import { tags } from './tags.mjs';

/** The picture that leads to a page. With a film it plays for a few seconds (assets/shared/covers.js). */
export const cover = ({ to, pic, alt = '', film = '', lazy = false }, up = '../') =>
  `<a class="cover" href="${up}${escape(to)}" tabindex="-1" aria-hidden="true"${film ? ` data-play="${up}${escape(film)}"` : ''}>` +
  `<img src="${up}${escape(pic)}" width="1200" height="800" alt="${escape(alt)}"${lazy ? ' loading="lazy"' : ''}></a>`;

/** The words beside a picture. */
export const words = ({ name, to, what, tag = '' }, up = '../') =>
  `<div class="say">` +
  `<h3><a href="${up}${escape(to)}">${escape(name)}</a></h3>` +
  tag +
  `<p>${escape(what)}</p>` +
  `</div>`;

/** A project: its picture, name, who it is for, and what it does. */
export const projectCard = (p, up = '../') =>
  cover({ to: p.path, pic: `${p.path}cover.svg`, alt: p.alt, film: filmOf(p.path) }, up) +
  words({ name: p.name, to: p.path, what: p.what, tag: tags(p.for, up) }, up);

export const shelf = (projects) =>
  `<ul class="shelf${projects.length === 1 ? ' one' : ''}">\n      ` +
  lines(projects.map((p) => `<li data-thing>${projectCard(p)}</li>`)) +
  `\n    </ul>`;

/** Why an idea is worth building, with the page that says so. */
const reason = ({ why, source }) =>
  why
    ? `<p class="why soft">${escape(why)}${source ? ` <a href="${escape(source[1])}">${escape(source[0])}</a>` : ''}</p>`
    : '';

const bench = (idea, place, why) =>
  `<li class="idea${idea === upNext ? ' next' : ''}">` +
  doodle(idea.name) +
  `<div>` +
  `<h3><span class="no" aria-hidden="true">${place}</span>${escape(idea.name)}` +
  (idea === upNext ? ' <span class="tag">Up next</span>' : '') +
  `</h3>` +
  tags(idea.for) +
  `<p>${escape(idea.what)}</p>` +
  (why ? reason(idea) : '') +
  `</div></li>`;

/** Ideas in the order they will be built. With why, each says what makes it worth building and links the source. */
export const benchList = (ideas, { why = false } = {}) =>
  `<ol class="bench-list">\n      ${lines(ideas.map((idea, i) => bench(idea, i + 1, why)))}\n    </ol>`;
