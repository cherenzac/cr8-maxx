// The links and tags on every project page, the lessons of AI Sketchbook, and the short films on the covers.
import { pages as sketchbookPages } from '../../projects/ai-sketchbook/pages.mjs';
import { waysHtml } from '../../projects/word-of-mouth/ways.mjs';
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
const COVER_FROM_FILM = ['word-of-mouth', 'run-it-again', 'planted-mistakes', 'second-judge'];

export default function () {
  const files = { ...sketchbook.files };
  for (const { path, for: keys } of projects) {
    files[`${path}index.html`] = fill(`${path}index.html`, { for: tags(keys, '../../'), ...SLOTS[path] });
  }
  for (const [name, draw] of Object.entries(plays)) {
    const film = draw();
    files[`projects/${name}/play.svg`] = film;
    if (COVER_FROM_FILM.includes(name)) files[`projects/${name}/cover.svg`] = still(film);
  }
  return files;
}
