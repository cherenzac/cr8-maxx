// A whole page made from data, such as learn/ or evals/. Pages written by hand use fill() in frame.mjs.
import { escape, wayUp } from '../lib/html.mjs';
import { frame } from './frame.mjs';

const SITE = 'https://cherenzac.github.io/cr8-maxx/';

/** One section with a heading. */
export const block = (title, about, inside, id = '') => `  <section class="wrap block"${id ? ` id="${id}"` : ''}>
    <div class="head"><h2>${title}</h2>${about ? `<p>${about}</p>` : ''}</div>
    ${inside}
  </section>`;

/**
 * path     the folder, such as "learn/"
 * color    the room whose color the top of the page has
 * styles   more style sheets, after the shared ones
 * scripts  scripts this page needs, by their path from the top folder
 */
export function page({
  path,
  color,
  title,
  name,
  lead,
  body,
  styles = [],
  scripts = [],
  share = 'assets/share.png',
  main = '',
}) {
  const up = wayUp(path);
  const { top, foot } = frame(`${path}index.html`);
  const sheets = ['assets/shared/site.css', 'assets/pages/rooms.css', ...styles];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'">
<title>${escape(title)}</title>
<meta name="description" content="${escape(lead)}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(lead)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}${share}">
<meta name="twitter:card" content="summary_large_image">
<style>@view-transition{navigation:auto}</style>
<link rel="icon" href="${up}assets/icon.svg" type="image/svg+xml">
${sheets.map((sheet) => `<link rel="stylesheet" href="${up}${sheet}">`).join('\n')}
</head>
<body>
<a class="skip" href="#main">Skip to the page</a>
<div class="roof room-${color}"><header class="wrap top">
  <!-- build:top -->
    ${top}
    <!-- /build:top -->
</header>
<div class="wrap lead"><h1>${escape(name)}</h1><p>${escape(lead)}</p></div></div>
<main id="main"${main}>
${body}
</main>
<div class="sea"><footer class="wrap foot">
  <!-- build:foot -->
    ${foot}
    <!-- /build:foot -->
</footer></div>
${scripts.map((script) => `<script src="${up}${script}" defer></script>\n`).join('')}</body>
</html>
`;
}
