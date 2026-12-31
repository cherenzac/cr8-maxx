// The nine groups of the hundred ideas, as links with how many are ready. On the front page and at the top of concepts/.
import { escape, lines } from '../lib/html.mjs';
import { conceptGroups } from '../lib/site.mjs';

const jump = (group, to) => {
  const done = group.concepts.filter((c) => c.live).length;
  return (
    `<li><a href="${to}#${group.key}"><span>${escape(group.name)}</span>` +
    `<small>${done ? `<b>${done} ready</b> of ${group.concepts.length}` : `${group.concepts.length} planned`}</small></a></li>`
  );
};
export const jumps = (to = '') => `<ol class="jumps">
      ${lines(conceptGroups.map((group) => jump(group, to)))}
    </ol>`;
