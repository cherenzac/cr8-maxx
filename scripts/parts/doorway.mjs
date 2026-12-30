// The three doors. On the front page they are links, and on path/ assets/pages/path.js opens one in place.
import { door } from '../drawings/doors.mjs';
import { escape, lines } from '../lib/html.mjs';
import { groups } from '../lib/site.mjs';

const oneDoor = (group, to) =>
  `<li><a class="d-${group.key}" href="${to}#${group.id}">` +
  `<span class="arch">${door(group.key)}<span class="shutter l"></span><span class="shutter r"></span></span>` +
  `<span class="words"><b>${escape(group.tap)}</b><span class="who">${escape(group.who)}</span></span>` +
  `</a></li>`;

export const doorway = (to = '') => `<ul class="doorway">
      ${lines(groups.map((group) => oneDoor(group, to)))}
    </ul>`;
