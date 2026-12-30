// Who a project or an idea is for. Each tag opens that path.
import { icon } from '../drawings/doors.mjs';
import { escape } from '../lib/html.mjs';
import { groups } from '../lib/site.mjs';

function tag(key, up) {
  const group = groups.find((g) => g.key === key);
  if (!group) return '<b class="t-everyone">Everyone</b>';
  return `<a class="t-${key}" href="${up}path/#${group.id}">${icon(key)}${escape(group.name)}</a>`;
}

/** up is the way back to the front page. */
export const tags = (keys, up = '../') =>
  `<p class="who-for"><span>For</span> ${keys.map((key) => tag(key, up)).join(' ')}</p>`;
