// Writes every page of AI Sketchbook from course.mjs, plan.json and the files in lessons/.
// scripts/build.mjs calls this. Do not edit the lesson pages themselves.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Sketch, INK, NIGHT, W, H, list, wide } from './kit.mjs';
import course from './course.mjs';
import hero from './hero.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const FOLDER = 'projects/ai-sketchbook/';
const SITE = `https://cherenzac.github.io/cr8-maxx/${FOLDER}`;
const escape = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const day = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
const id = (word) => word.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export const plan = JSON.parse(readFileSync(`${here}plan.json`, 'utf8'));
export const lessons = [];
for (const part of course) {
  for (const slug of part.lessons) {
    const lesson = (await import(`./lessons/${slug}.mjs`)).default;
    const art = new Sketch(slug);
    lesson.sketch(art);
    if (art.steps !== lesson.steps.length)
      throw new Error(`${slug} draws ${art.steps} steps and has words for ${lesson.steps.length}`);
    lessons.push({ slug, part: part.name, n: lessons.length + 1, art, ...lesson });
  }
}
const opening = new Sketch('hero');
hero.sketch(opening);

/** Two sets of colors: the page's own drawing follows light and dark mode. */
export const colors = `.sk,.bars{${list(INK)}}\n@media(prefers-color-scheme:dark){.sk,.bars{${list(NIGHT)}}}\n`;

/** The picture people share: the finished sketch with its title. */
function shareCard(title, line, art, label, step) {
  const words = new Sketch(`card-${art.id}`);
  const rows = (text, size, room) =>
    text.split(' ').reduce((out, word) => {
      const longer = out.length ? `${out[out.length - 1]} ${word}` : word;
      if (out.length && wide(longer, size) <= room) out[out.length - 1] = longer;
      else out.push(word);
      return out;
    }, []);
  const heads = rows(title, 46, 316);
  const notes = rows(line, 28, 316);
  const text =
    heads.map((row, i) => words.text(row, 44, 124 + i * 54, 46, { anchor: 'start' })).join('') +
    notes
      .map((row, i) => words.text(row, 44, 124 + heads.length * 54 + 14 + i * 38, 28, { anchor: 'start' }))
      .join('') +
    words.text('AI Sketchbook', 44, 560, 30, { anchor: 'start' }) +
    words.text('cherenzac.github.io/cr8-maxx', 44, 592, 19, { anchor: 'start' });
  const frame = words.fill('M0 0H1200V630H0Z', 'sea');
  const inner = art
    .svg(label, { file: true, step })
    .replace(/<svg [^>]*>/, '')
    .replace('</svg>\n', '');
  words.out = [];
  const defs = words.svg('').match(/<defs>.*?<\/defs>/)[0];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" fill="none" stroke-linecap="round" stroke-linejoin="round">${defs}${frame}${text}<g transform="translate(396 65)"><svg width="768" height="500" viewBox="0 0 ${W} ${H}">${inner}</svg><rect width="768" height="500" rx="8" stroke="${INK.pen}" stroke-width="5"/></g></svg>\n`
    .replace(/var\(--sk-(\w+)\)/g, (_, name) => INK[name])
    .replace(/ class="[^"]*"/g, '');
}

const player = (art, label, steps) => `<div class="player" data-steps="${steps.length}">
      <div class="paper">${art.svg(label)}</div>
      <div class="talk">
        <ol class="steps">${steps.map((words) => `<li>${escape(words)}</li>`).join('')}</ol>
        <div class="actions turn" hidden><button class="button plain" type="button" data-go="-1">Back</button><button class="button" type="button" data-go="1">Next</button><span class="at soft" aria-hidden="true"></span></div>
      </div>
    </div>`;

function head({ title, about, up, path, image, scripts }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; base-uri 'none'; form-action 'none'">
<title>${escape(title)}</title>
<meta name="description" content="${escape(about)}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(about)}">
<meta property="og:type" content="article">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}share/${image}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<style>@view-transition{navigation:auto}</style>
<link rel="icon" href="${up}../../assets/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}../../assets/shared/site.css">
<link rel="stylesheet" href="${up}page.css">
<style>${colors.trim()}</style>
${scripts.map((src) => `<script src="${up}${src}" defer></script>`).join('\n')}
</head>`;
}
const picture = (slug) => (existsSync(`${here}share/${slug}.png`) ? slug : 'ai-sketchbook');

function lessonPage(lesson, i, frame) {
  const before = lessons[i - 1];
  const after = lessons[i + 1];
  const up = '../';
  return `${head({ title: `${lesson.title}, in one sketch`, about: lesson.short, up, path: `${lesson.slug}/`, image: picture(lesson.slug), scripts: ['../../assets/shared/save.js', 'player.js', ...(lesson.tryit ? ['sums.js', 'try.js'] : [])] })}
<body data-lesson="${lesson.slug}">
<a class="skip" href="#main">Skip to the lesson</a>
<div class="roof"><header class="wrap top">
  ${frame.top}
</header></div>
<main id="main">
<div class="wrap opening">
  <div class="intro">
    <p class="where"><a href="../">AI Sketchbook</a> <span class="soft">Lesson ${lesson.n} of ${lessons.length}</span></p>
    <h1>${escape(lesson.title)}</h1>
    <p class="short">${escape(lesson.short)}</p>
  </div>
  ${player(lesson.art, lesson.label, lesson.steps)}
  <div class="actions keep" hidden><button class="button plain" type="button" id="png" data-card="${up}share/${lesson.slug}.svg">Save this sketch</button><button class="button plain" type="button" id="link">Copy link</button><span id="said" class="soft" role="status"></span></div>
</div>
<div class="wrap reading">
  <section><h2>Why it matters</h2>
    ${lesson.why.map((p) => `<p>${escape(p)}</p>`).join('\n    ')}
  </section>
  <section class="slip"><h2>A common mistake</h2><p>${escape(lesson.mistake)}</p></section>${
    lesson.tryit
      ? `
  <section class="try" id="try" data-kind="${lesson.tryit}" hidden></section>`
      : ''
  }
  <section><h2>What engineers do</h2>
    <ul class="do">${lesson.do.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>
  </section>
  <section><h2>Check yourself</h2><p>${escape(lesson.check[0])}</p>
    <details><summary>See an answer</summary><p>${escape(lesson.check[1])}</p></details>
  </section>
  <section><h2>Words to know</h2>
    <dl>${Object.entries(lesson.words)
      .map(([word, means]) => `<div id="${id(word)}"><dt>${escape(word)}</dt><dd>${escape(means)}</dd></div>`)
      .join('')}</dl>
  </section>
  <section><h2>Where this comes from</h2>
    <ul class="sources">${lesson.sources.map(([name, url]) => `<li>` + `<a href="${escape(url)}" rel="noopener">` + escape(name) + `</a></li>`).join('')}</ul>
    <p class="soft">Added ${day(lesson.added)}. Prices and products change, so check a number at its source before you rely on it.</p>
  </section>
</div>
<nav class="wrap onward" aria-label="Lessons">
  ${after ? `<a class="next" href="../${after.slug}/">` + `<img src="../sketches/${after.slug}.svg" width="${W}" height="${H}" alt="" loading="lazy">` + `<span>` + `<span class="soft">Next lesson</span>` + `<b>` + escape(after.title) + `</b>` + `<span>` + escape(after.thumb) + `</span></span></a>` : `<a class="next" href="../#lessons">` + `<span>` + `<span class="soft">You finished the set</span>` + `<b>See what is coming next</b>` + `<span>A new lesson arrives at least once a week.</span></span></a>`}
  <p>${before ? `<a href="../${before.slug}/">Back to ${escape(before.title)}</a> ` : ''}<a href="../">All lessons</a></p>
</nav>
</main>
<div class="sea"><footer class="wrap foot">
  <p>Written and drawn by Claude Duet, an AI, from the sources above.</p>
  ${frame.foot}
</footer></div>
</body>
</html>
`;
}

function hub() {
  const byName = new Map();
  for (const lesson of lessons)
    for (const [word, means] of Object.entries(lesson.words))
      if (!byName.has(word)) byName.set(word, { word, means, lesson });
  const words = [...byName.values()].sort((a, b) => a.word.localeCompare(b.word, 'en'));
  return {
    hero: `<div class="paper wide">${opening.svg(hero.label)}</div>`,
    start: `<a class="button" href="${lessons[0].slug}/">Start with lesson 1</a> <a class="button plain" href="#words">Look up a word</a>`,
    lessons: course
      .map(
        (part) => `<section><div class="head"><h2>${escape(part.name)}</h2><p>${escape(part.about)}</p></div>
      <ol start="${lessons.find((l) => l.slug === part.lessons[0]).n}">${lessons
        .filter((l) => l.part === part.name)
        .map(
          (l) => `
        <li data-lesson="${l.slug}"><a href="${l.slug}/"><img src="sketches/${l.slug}.svg" width="${W}" height="${H}" alt="" loading="lazy"><span class="n">${l.n}</span><b>${escape(l.title)}</b><span class="line">${escape(l.thumb)}</span></a></li>`,
        )
        .join('')}${plan
        .filter((p) => p.part === part.name)
        .slice(0, (4 - (part.lessons.length % 4)) % 4)
        .map(
          (p) => `
        <li class="later"><span class="soft">Still to come</span><b>${escape(p.title)}</b><p>${escape(p.idea)}</p></li>`,
        )
        .join('')}
      </ol></section>`,
      )
      .join('\n    '),
    weekly: `A new lesson arrives at least once a week.${plan.length ? ` Next: ${escape(plan[0].title)}.` : ''}`,
    words:
      `<dl>` +
      words
        .map(
          ({ word, means, lesson }) =>
            `<div>` +
            `<dt>` +
            `<a href="${lesson.slug}/#${id(word)}">` +
            escape(word) +
            `</a></dt>` +
            `<dd>` +
            escape(means) +
            `</dd></div>`,
        )
        .join('') +
      `</dl>`,
    count: `${words.length} words, in plain English. Each one links to the lesson that draws it.`,
    colors: `<style>${colors.trim()}</style>`,
  };
}

/** Every file this project needs. frame(path) gives the links at the top and bottom of a page. */
export function pages(frame) {
  const files = {};
  lessons.forEach((lesson, i) => {
    const path = `${FOLDER}${lesson.slug}/index.html`;
    files[path] = lessonPage(lesson, i, frame(path));
    files[`${FOLDER}sketches/${lesson.slug}.svg`] = lesson.art.svg(lesson.label, {
      file: true,
      dark: true,
      step: lesson.poster,
    });
    files[`${FOLDER}share/${lesson.slug}.svg`] = shareCard(
      lesson.title,
      lesson.thumb,
      lesson.art,
      lesson.label,
      lesson.poster,
    );
  });
  files[`${FOLDER}cover.svg`] =
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">` +
    `<path fill="${INK.sea}" d="M0 0h1200v800H0z"/>` +
    opening
      .svg(hero.label, { file: true })
      .trim()
      .replace('<svg ', '<svg x="70" y="55" ')
      .replace('width="800" height="520"', 'width="1060" height="689"') +
    `<rect x="70" y="55" width="1060" height="689" rx="10" fill="none" stroke="${INK.pen}" stroke-width="7"/></svg>\n`;
  files[`${FOLDER}share/ai-sketchbook.svg`] = shareCard(
    'How AI works, one small drawing at a time',
    '',
    opening,
    hero.label,
  );
  return { files, hub: hub() };
}
