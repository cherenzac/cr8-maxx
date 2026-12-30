// The office in four kinds of light: a picture of each, and the colors for the slider on the front page that mixes them.
// The colors are read from office.css, so there is one list.
import { dayPrint, officePicture } from '../drawings/scene.mjs';
import { read } from '../lib/files.mjs';

const css = read('assets/home/office.css');
const HOURS = ['morning', 'day', 'sunset', 'night'];
// The print on the wall. The date is fixed, so the saved pictures do not change each night.
const wall = [{ w: 171, h: 228, x: 760, print: dayPrint('2026-12-27') }];

/** The colors in one rule of office.css. Sunset is the plain .office rule, and the other hours change parts of it. */
function colorsOf(hour) {
  const rule =
    hour === 'sunset'
      ? /^\.office\{([\s\S]*?)^\}/m
      : new RegExp(`^\\.office\\[data-hour=${hour}\\]\\{([\\s\\S]*?)^\\}`, 'm');
  return Object.fromEntries([...css.match(rule)[1].matchAll(/--([a-z-]+):([^;]+);/g)].map((m) => [m[1], m[2]]));
}
const sunset = colorsOf('sunset');
const lights = { sunset };
for (const hour of ['morning', 'day', 'night']) lights[hour] = { ...sunset, ...colorsOf(hour) };

export default () => ({
  'assets/home/light.js': `/* Written by scripts/build.mjs from assets/home/office.css. */\nglobalThis.OfficeLight = ${JSON.stringify(lights)};\n`,
  ...Object.fromEntries(
    HOURS.map((hour) => [`assets/pictures/office-${hour}.svg`, `${officePicture(hour, css, wall)}\n`]),
  ),
});
