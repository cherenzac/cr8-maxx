// The links and tags on every project page, the lessons of AI Sketchbook, and the short films on the covers.
import { pages as sketchbookPages } from '../../projects/ai-sketchbook/pages.mjs';
import { waysHtml } from '../../projects/word-of-mouth/ways.mjs';
import { escape } from '../lib/html.mjs';
import { plays, still } from '../drawings/plays.mjs';
import { projects, SKETCHBOOK } from '../lib/site.mjs';
import { fill, frame } from '../parts/frame.mjs';
import { tags } from '../parts/tags.mjs';

const sketchbook = sketchbookPages(frame);

// Projects with more on their page for the build to fill in.
const SLOTS = {
  [SKETCHBOOK]: sketchbook.hub,
  'projects/word-of-mouth/': { ways: waysHtml() },
};
// Projects whose cover is the last picture of their film.
const COVER_FROM_FILM = [
  'word-of-mouth',
  'run-it-again',
  'planted-mistakes',
  'second-judge',
  'two-answers',
  'how-many-agents',
  'push-too-hard',
  'you-be-the-judge',
  'room-to-say-no',
  'before-anyone-notices',
];

/** "Run it in a terminal": how to run a tool's script without the site. script in data/projects.json is the command after "node". */
const RAW = 'https://raw.githubusercontent.com/cherenzac/cr8-maxx/main/';
function takeAway({ path, script }) {
  const [file] = script.split(' ');
  return `<div class="head"><h2>Run it in a terminal</h2><p>One file, nothing to install. It needs Node 18 or newer.</p></div>
    <div class="say"><pre id="command"><code>curl -O ${RAW}${path}${file}
node ${escape(script)}</code></pre>
      <button class="button plain" type="button" data-copy="command">Copy the command</button>
      <p>Use <code>--help</code> to see every setting, and <code>--json</code> to feed the answer to something else. Or load it in your own code with <code>require('./${file}')</code>.</p></div>`;
}

export default function () {
  const files = { ...sketchbook.files };
  for (const project of projects) {
    const { path } = project;
    const slots = { for: tags(project.for, '../../'), ...SLOTS[path] };
    if (project.script) slots.take = takeAway(project);
    files[`${path}index.html`] = fill(`${path}index.html`, slots);
  }
  for (const [name, draw] of Object.entries(plays)) {
    const film = draw();
    files[`projects/${name}/play.svg`] = film;
    if (COVER_FROM_FILM.includes(name)) files[`projects/${name}/cover.svg`] = still(film);
  }
  return files;
}
