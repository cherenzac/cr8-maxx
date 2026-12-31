// The nine groups of the hundred ideas, as links with how many are ready. On the front page and at the top of concepts/.
import { escape, lines } from '../lib/html.mjs';
import { conceptGroups } from '../lib/site.mjs';

const jump = (group, i, to) => {
  const done = group.concepts.filter((c) => c.live).length;
  return (
    `<li><a href="${to}#${group.key}"><i aria-hidden="true">${i + 1}</i>` +
    `<span>${escape(group.name)}</span><small>${done} of ${group.concepts.length} ready</small></a></li>`
  );
};
export const jumps = (to = '') => `<ol class="jumps">
      ${lines(conceptGroups.map((group, i) => jump(group, i, to)))}
    </ol>`;
