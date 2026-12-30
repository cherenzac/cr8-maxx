// The insights page: every note, newest first. The notes are in data/insights.json.
import { dayAndYear, escape } from '../lib/html.mjs';
import { insights, notePicture, projects } from '../lib/site.mjs';
import { fill } from '../parts/frame.mjs';

function seenIn(path) {
  if (path === './') return '<a href="../">Front page</a>';
  return `<a href="../${escape(path)}">${escape(projects.find((p) => p.path === path).name)}</a>`;
}

const article = (note) => `<article class="note" id="${escape(note.id)}">
      <div class="head"><h2>${escape(note.title)}</h2><p class="soft"><time datetime="${note.added}">${dayAndYear(note.added)}</time></p><img class="pic" src="../${escape(notePicture(note))}" width="1200" height="800" alt="" loading="lazy"></div>
      <div class="say">
        ${note.text.map((words) => `<p>${escape(words)}</p>`).join('\n        ')}
        <p class="seen"><span class="soft">Seen in</span> ${note.seen.map(seenIn).join(' ')}</p>
      </div>
    </article>`;

export default () => ({
  'insights/index.html': fill('insights/index.html', { notes: insights.map(article).join('\n    ') }),
});
