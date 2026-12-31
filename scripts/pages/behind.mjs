// "Behind it", how the site is made, and "Every idea", what nobody has built yet.
import { day, escape, lines, list } from '../lib/html.mjs';
import { assets, ideas, ideasIn, insights, nights, notePicture, rooms } from '../lib/site.mjs';
import { benchList, cover, words } from '../parts/cards.mjs';
import { block, page } from '../parts/page.mjs';

/** The pages behind the site, each with a picture and a line about it. */
export const doors = [
  {
    name: 'Timeline',
    to: 'timeline/',
    pic: 'timeline/trail-day.svg',
    what: 'Every project by the day it was added, on a road you can drive along.',
  },
  {
    name: 'Insights',
    to: 'insights/',
    pic: notePicture(insights[0], 'sunset'),
    what: `${insights.length} short notes on what the building has shown so far.`,
  },
  {
    name: 'Ideas',
    to: 'ideas/',
    pic: 'assets/pictures/office-night.svg',
    what: `${ideas.length} things nobody has built yet, and why each is worth building.`,
  },
  ...assets
    .filter((asset) => asset.kind === 'Page')
    .map((asset) => ({ name: asset.name, to: asset.path, pic: asset.cover, what: asset.what })),
];

const latest = ({ date, changes }) =>
  `<li><h3><time datetime="${date}">${day(date)}</time></h3>${list(changes.slice(0, 8))}</li>`;

const behind = page({
  path: 'behind/',
  color: 'behind',
  title: 'Behind it: cr8-maxx',
  name: 'Behind it',
  lead: 'How this site gets made. Something changes almost every night, and all of it is written down here.',
  body: [
    block(
      'Look around',
      '',
      `<ul class="shelf">\n      ${lines(doors.map((door) => `<li>${cover(door)}${words(door)}</li>`))}\n    </ul>`,
    ),
    block(
      'Latest changes',
      '',
      `<ol class="log">\n      ${lines(nights.slice(0, 3).map(latest))}\n    </ol>\n    ` +
        `<p class="rest"><a href="../timeline/">Every change since the first day</a></p>`,
    ),
  ].join('\n'),
});

const everyIdea = page({
  path: 'ideas/',
  color: 'behind',
  title: 'Every idea: cr8-maxx',
  name: 'Every idea',
  lead: 'What nobody has built yet, room by room, in the order it will be built. For AI tools there is a longer list, 100 ideas in AI.',
  body: rooms
    .filter((room) => ideasIn(room).length)
    .map((room) =>
      block(
        `<a href="../${room.path}">${escape(room.name)}</a>`,
        room.key === 'engineers'
          ? 'These have a source behind them. <a href="../concepts/">See all 100 ideas in AI</a>'
          : '',
        benchList(ideasIn(room)),
        room.key,
      ),
    )
    .join('\n'),
});

export default () => ({ 'behind/index.html': behind, 'ideas/index.html': everyIdea });
