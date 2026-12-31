// Writes the pages and pictures that are made from data/, CHANGELOG.md and the drawings.
//   node scripts/build.mjs           write the files
//   node scripts/build.mjs --check   fail if any of them is out of date
//
// Each file in pages/ returns { 'path/index.html': text }. The rest of this folder:
//   parts/     pieces that several pages share: the menu, a card, a tag
//   drawings/  pictures made in code: the office, the coast, the films on the covers
//   lib/       reading the data and small helpers
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { has, read, root } from './lib/files.mjs';
import behind from './pages/behind.mjs';
import concepts from './pages/concepts.mjs';
import findList from './pages/find-list.mjs';
import home from './pages/home.mjs';
import insights from './pages/insights.mjs';
import office from './pages/office.mjs';
import pathAndEvals from './pages/path-and-evals.mjs';
import projects from './pages/projects.mjs';
import rooms from './pages/rooms.mjs';
import style from './pages/style.mjs';
import timeline from './pages/timeline.mjs';

const files = {
  ...home(),
  ...office(),
  ...rooms(),
  ...pathAndEvals(),
  ...concepts(),
  ...projects(),
  ...timeline(),
  ...insights(),
  ...behind(),
  ...style(),
  ...findList(),
};

const outOfDate = Object.keys(files).filter((path) => !has(path) || read(path) !== files[path]);

if (process.argv.includes('--check')) {
  if (outOfDate.length) {
    console.error(`Out of date: ${outOfDate.join(', ')}. Run: node scripts/build.mjs`);
    process.exit(1);
  }
  console.log('Every page is up to date');
} else {
  for (const path of outOfDate) {
    mkdirSync(dirname(root + path), { recursive: true });
    writeFileSync(root + path, files[path]);
  }
  console.log(outOfDate.length ? `Wrote ${outOfDate.join(', ')}` : 'Nothing to change');
}
