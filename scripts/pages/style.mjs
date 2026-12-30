// The style guide. Colors and contrast are read from site.css, so the page cannot disagree with it.
import { contrast, tokens } from '../lib/colors.mjs';
import { read } from '../lib/files.mjs';
import { lines } from '../lib/html.mjs';
import { fill } from '../parts/frame.mjs';

const { light, dark } = tokens(read('assets/shared/site.css'));
const PAIRS = [
  ['--ink', '--ground', 'Text on the page'],
  ['--soft', '--ground', 'Quieter text'],
  ['--act', '--ground', 'Links and main buttons, on the page'],
  ['--on-act', '--act', 'Words on a main button'],
  ['--on-roof', '--roof', 'Words on the roof'],
  ['--on-sea', '--sea', 'Words on the sea band'],
  ['--on-mark', '--mark', 'Words on a picked choice'],
];

const chip = (text, ground) =>
  `<span class="chip" style="color:${text};background:${ground}">Aa</span> ${contrast(text, ground).toFixed(1)}`;
const row = ([text, ground, use]) =>
  `<tr><th scope="row">${use}</th><td><code>${text}</code> on <code>${ground}</code></td>` +
  `<td>${chip(light[text], light[ground])}</td><td>${chip(dark[text], dark[ground])}</td></tr>`;
const table = `<table><thead><tr><th scope="col">Use</th><th scope="col">Names</th><th scope="col">Light</th><th scope="col">Dark</th></tr></thead><tbody>
      ${lines(PAIRS.map(row))}
    </tbody></table>`;

export default () => ({
  'style/index.html': fill('style/index.html', { roles: table }),
  'style/starter/index.html': fill('style/starter/index.html', {}),
  'patterns/index.html': fill('patterns/index.html'),
});
