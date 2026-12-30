// The seven ways things spread: the words, the sources and one small drawing for each. scripts/build.mjs puts them on the page.
// In every drawing blue has not heard of it, yellow has it, and coral is the thing that travels.
// To add a story: put it under the way it fits, say what happened, who counted, and link the page you read.
const OFF = '#2f6a96';
const ON = '#ffd23f';
const THING = '#ff8f66';
const PALE = '#eaf4f8';
const n = (v) => Math.round(v * 10) / 10;
const s = (v) => `--d:${n(v)}s`;
const dot = (x, y, when, r = 13) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${when === undefined ? OFF : ON}"${when === undefined ? '' : ` class="lit" style="${s(when)}"`}/>`;
const line = (a, b, when) =>
  `<path class="run" pathLength="1" style="${s(when)}" d="M${a.join(' ')}L${b.join(' ')}" stroke="${ON}" stroke-width="2.5" opacity=".7"/>`;
const squares = (x, y, size, rows, when) =>
  `<g class="grow" style="${s(when)}">` +
  `<rect x="${x}" y="${y}" width="${n(rows[0].length * size + size * 0.5)}" height="${n(rows.length * size + size * 0.5)}" rx="${n(size * 0.25)}" fill="${PALE}"/>` +
  rows
    .map((row, j) =>
      [...row]
        .map(
          (c, i) =>
            `<rect x="${n(x + size * (i + 0.35))}" y="${n(y + size * (j + 0.35))}" width="${n(size * 0.8)}" height="${n(size * 0.8)}" rx="${n(size * 0.12)}" fill="${{ a: '#9fb6c4', b: THING, c: '#1f7fb5' }[c]}"/>`,
        )
        .join(''),
    )
    .join('') +
  `</g>`;
const parcel = (x, y) =>
  `<path d="M${x - 17} ${y - 13}h34v28h-34Z" fill="${THING}"/>` +
  `<path d="M${x - 4} ${y - 13}h8v28h-8ZM${x - 21} ${y - 21}h42v9h-42Z" fill="${PALE}"/>`;

const DRAW = {
  result() {
    const friends = [
      [300, 66],
      [392, 112],
      [330, 170],
      [410, 214],
      [286, 244],
    ];
    return (
      friends.map((f, i) => line([128, 176], f, 1 + i * 0.22)).join('') +
      dot(128, 176, 0, 24) +
      squares(66, 44, 24, ['abaca', 'bcacb', 'ccccc'], 0.3) +
      friends
        .map(([x, y], i) => dot(x, y, 1.4 + i * 0.22) + squares(x + 16, y - 24, 8, ['aca', 'ccc'], 1.6 + i * 0.22))
        .join('')
    );
  },
  ride() {
    return (
      `<path d="M76 196H404" stroke="${OFF}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>` +
      dot(76, 196, 0, 20) +
      dot(240, 196, 1.3, 20) +
      dot(404, 196, 2.9, 20) +
      `<g class="hop">` +
      `<path d="M356 86h96v64h-96Z" fill="${PALE}"/>` +
      `<path d="M356 86l48 36 48-36" fill="none" stroke="#9fb6c4" stroke-width="4"/>` +
      `<path d="M372 138h64v22h-64Z" fill="${THING}"/>` +
      `<path d="M382 149h44" stroke="${PALE}" stroke-width="4"/></g>`
    );
  },
  both() {
    return (
      line([112, 170], [368, 170], 0.3) +
      dot(112, 170, 0, 30) +
      dot(368, 170, 1.1, 30) +
      `<g class="move" style="${s(1.4)};--x:128px;--y:26px">` +
      parcel(112, 98) +
      `</g>` +
      `<g class="move" style="${s(1.4)};--x:-128px;--y:26px">` +
      parcel(368, 98) +
      `</g>`
    );
  },
  stage() {
    let out =
      `<path class="fade" style="${s(0.2)}" d="M112 132L462 30V278L112 200Z" fill="${ON}" opacity=".13"/>` +
      `<path d="M30 206h122v14H30Z" fill="${PALE}"/>`;
    out +=
      `<circle cx="66" cy="178" r="28" fill="${ON}"/>` +
      `<g class="move" style="${s(0)};--x:0px;--y:-90px">` +
      parcel(122, 190) +
      `</g>`;
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 5; j++)
        out += dot(206 + i * 45 + (j % 2) * 12, 66 + j * 44, 0.7 + i * 0.28 + Math.abs(j - 2) * 0.09, 12);
    return out;
  },
  moment() {
    const spots = [
      [52, 62],
      [128, 42],
      [62, 142],
      [44, 224],
      [128, 254],
      [136, 108],
      [138, 190],
      [348, 52],
      [424, 70],
      [342, 116],
      [432, 150],
      [348, 196],
      [420, 232],
      [340, 262],
      [214, 268],
      [280, 262],
      [206, 34],
      [272, 32],
    ];
    const marks = Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return `M${n(240 + 54 * Math.sin(a))} ${n(150 - 54 * Math.cos(a))}L${n(240 + 61 * Math.sin(a))} ${n(150 - 61 * Math.cos(a))}`;
    }).join('');
    return (
      `<circle cx="240" cy="150" r="70" fill="${PALE}"/>` +
      `<path d="${marks}" stroke="#9fb6c4" stroke-width="4"/>` +
      `<path class="sweep" d="M240 150V104" stroke="${THING}" stroke-width="8"/>` +
      `<circle cx="240" cy="150" r="7" fill="${THING}"/>` +
      spots.map(([x, y]) => dot(x, y, 1.7)).join('')
    );
  },
  build() {
    const people = [
      [52, 96],
      [88, 226],
      [430, 90],
      [396, 222],
      [240, 30],
    ];
    const blocks = [
      [180, 236],
      [222, 236],
      [264, 236],
      [201, 204],
      [243, 204],
      [180, 172],
      [264, 172],
      [222, 172],
      [201, 140],
      [243, 140],
      [222, 108],
    ];
    return (
      `<path d="M150 270H330" stroke="${PALE}" stroke-width="5"/>` +
      people.map(([x, y], i) => dot(x, y, i * 0.24, 18)).join('') +
      blocks
        .map(([x, y], i) => {
          const [px, py] = people[i % 5];
          return `<rect class="move" style="${s(0.1 + i * 0.24)};--x:${px - x - 18}px;--y:${py - y - 14}px" x="${x}" y="${y}" width="36" height="28" rx="3" fill="${[THING, PALE, '#7fd0ee'][i % 3]}"/>`;
        })
        .join('')
    );
  },
  door() {
    const waiting = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) waiting.push([38 + i * 40 + (j % 2) * 10, 58 + j * 46]);
    return (
      `<path d="M250 20V122M250 180V282" stroke="${PALE}" stroke-width="12"/>` +
      `<path class="ajar" d="M250 122V180" stroke="${THING}" stroke-width="9"/>` +
      waiting.map(([x, y]) => dot(x, y)).join('') +
      [
        [318, 96],
        [392, 140],
        [322, 200],
        [404, 226],
      ]
        .map(
          ([x, y], i) =>
            `<g class="pass" style="${s(0.4 + i * 0.6)};--x:${200 - x}px;--y:${151 - y}px;--x2:${262 - x}px">` +
            dot(x, y, 0.7 + i * 0.6) +
            `</g>`,
        )
        .join('')
    );
  },
};

const WAYS = [
  {
    draw: 'result',
    name: 'Give people a result to show',
    label: 'One person holds up a small grid of colored squares. Five others get one of their own.',
    how: 'People pass on what says something about them. Give each person a small result that they can paste anywhere.',
    stories: [
      [
        'Wordle',
        'Players in early 2022 posted grids of colored squares that showed how the game went and gave nothing away. A player in New Zealand typed the first ones by hand, and the maker turned the idea into a button. In about two months it went from 90 players a day to two million.',
        [['BuzzFeed News', 'https://www.buzzfeednews.com/article/stefficao/how-wordle-went-viral-strategy']],
      ],
      [
        'Spotify Wrapped',
        'Each listener gets a picture of their own year. Spotify counted more than 500 million shares of the 2025 one.',
        [
          [
            'TechCrunch',
            'https://techcrunch.com/2025/12/04/spotify-says-wrapped-2025-is-its-biggest-yet-with-200m-users-in-its-first-day',
          ],
        ],
      ],
    ],
    watch: 'The result has to be worth looking at for a friend who never opens your page.',
  },
  {
    draw: 'ride',
    name: 'Travel on something people already send',
    label: 'A letter goes from person to person. A small coral tag travels on it.',
    how: 'Email, invites and shared files already move between people. A line on one of them goes along for free.',
    stories: [
      [
        'Hotmail',
        'Every message ended with one plain line and a link to a free account. An investor wanted it to say "PS: I love you" too, and the founders left that out. They had a million users in six months.',
        [['TechCrunch', 'https://techcrunch.com/2009/10/18/ps-i-love-you-get-your-free-email-at-hotmail']],
      ],
      [
        'Airbnb',
        'A tool copied its listings to Craigslist, where people already looked for rooms. The writer who took it apart could not say how much it brought in, and warned that tricks like this fade. In 2011 hired salespeople were caught emailing Craigslist users, which Airbnb said broke its rules.',
        [
          ['Andrew Chen', 'https://andrewchen.com/how-to-be-a-growth-hacker-an-airbnbcraigslist-case-study/'],
          ['Fortune', 'https://fortune.com/2011/06/07/1-billion-1-br-amazing-startup-slight-history-of-spam-problem/'],
        ],
      ],
    ],
    watch: 'Use a road you are allowed on. A shortcut through another site can close any day.',
  },
  {
    draw: 'both',
    name: 'Make both people better off',
    label: 'Two people joined by a line. A parcel goes to each of them.',
    how: 'An invite is easier to send when the friend gains something too.',
    stories: [
      [
        'Dropbox',
        'Both friends got extra space. The founder said invites raised signups by 60 percent for good. From September 2008 to January 2010 it went from 100,000 users to 4 million.',
        [['Slides from 2010', 'https://www.slideshare.net/slideshow/dropbox-startup-lessons-learned-3836587/3836587']],
      ],
      [
        'PayPal',
        'It paid $20 to each new user and $20 to the friend who sent them, then cut that to $10, then $5. One account puts the bill at $60 to $70 million and says it has no direct source for its figures.',
        [['Viral Loops', 'https://viral-loops.com/blog/paypal-referral-program-case-study']],
      ],
    ],
    watch: 'Pay in something that costs you little. Dropbox gave away space. PayPal gave away cash.',
  },
  {
    draw: 'stage',
    name: 'Borrow a crowd that already listens',
    label: 'One person on a small stage. The light reaches one row of listeners after another.',
    how: 'Someone already has the attention of the people you want to reach. Show it to that person first.',
    stories: [
      [
        'Among Us',
        'It came out in 2018 and few people noticed. In 2020 people who stream their games picked it up, one after another. That September it passed 100 million downloads on Google Play.',
        [['PC Gamer', 'https://www.pcgamer.com/how-among-us-became-so-popular']],
      ],
      [
        'Cal AI',
        'The founders paid people who post about fitness. The first paid post cost about $2,000 and brought about 1,000 downloads in two days. Close groups did better than big follower counts.',
        [
          [
            'Net Influencer',
            'https://www.netinfluencer.com/cal-ai-founder-zach-yadegari-breaks-down-the-influencer-playbook-behind-his-apps-growth/',
          ],
        ],
      ],
    ],
    watch: 'It took Among Us two years to meet its crowd. A good thing can sit still for a long time.',
  },
  {
    draw: 'moment',
    name: 'Bring everyone at the same moment',
    label: 'A clock in the middle. When the hand comes round, everyone lights up at once.',
    how: 'When something happens once, people tell each other to be there.',
    stories: [
      [
        'BeReal',
        'One alert a day, at a time nobody knows, and two minutes to post. About 15 million people used it daily in October 2022, and about 6 million by late spring 2023.',
        [['Wikipedia', 'https://en.wikipedia.org/wiki/BeReal']],
      ],
      [
        'Fortnite',
        'A concert inside a game in April 2020. More than 12 million people watched at the same time, and 27.7 million came over five shows.',
        [
          [
            'GameSpot',
            'https://www.gamespot.com/articles/fortnite-travis-scott-event-draws-record-breaking-/1100-6476541/',
          ],
        ],
      ],
    ],
    watch: 'A moment wears out. Give people a reason to come back the next day.',
  },
  {
    draw: 'build',
    name: 'Let other people add to it',
    label: 'Five people each bring blocks, and the pile in the middle grows.',
    how: 'People show their friends what they made. The more they can make, the more there is to show.',
    stories: [
      [
        'Minecraft',
        'Players write their own additions, and one site for them passed 300,000 in 2026. On the official store, creators had made more than $350 million by April 2021.',
        [
          [
            'CurseForge',
            'https://blog.curseforge.com/celebrating-300k-minecraft-mods-15-iconic-mods-that-shaped-the-community/',
          ],
          [
            'PC Gamer',
            'https://www.pcgamer.com/minecraft-modders-have-sold-a-billion-mods-for-more-than-dollar350m-since-microsoft-bought-it',
          ],
        ],
      ],
    ],
    watch: 'Making things has to be easy on the first try, or only a few people will.',
  },
  {
    draw: 'door',
    name: 'Open the door a little',
    label: 'A crowd waits at a wall. A few people go through the small door, one at a time.',
    how: 'An invite from a friend feels like a gift, and a line outside makes others look.',
    stories: [
      [
        'Clubhouse',
        "At first you needed an invite from a member. It had about 9.6 million downloads in February 2021, 2.7 million in March and 922,000 in April, by one firm's count.",
        [
          [
            '9to5Mac',
            'https://9to5mac.com/2021/05/03/clubhouse-downloads-plummet-to-900000-in-april-as-competition-grows/',
          ],
        ],
      ],
    ],
    watch: 'A line gets people in once. What is inside has to keep them.',
  },
];

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const waysHtml = () => `<ol class="ways">${WAYS.map(
  (w) => `
      <li class="way" id="${w.draw}"><button type="button" class="scene" data-quiet aria-label="Play this drawing again: ${esc(w.label)}"><svg viewBox="0 0 480 300" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DRAW[w.draw]()}</svg></button>
        <div class="words"><h3>${w.name}</h3><p class="how">${w.how}</p>
          <dl>${w.stories.map(([name, text, from]) => `<div>` + `<dt>` + name + `</dt>` + `<dd>` + `${esc(text)} <span class="from">` + from.map(([site, url]) => `<a href="${url}">` + site + `</a>`).join(' ') + `</span></dd></div>`).join('')}</dl>
          <p class="watch"><b>Watch out.</b> ${w.watch}</p></div></li>`,
).join('')}
    </ol>`;
export const stories = WAYS.flatMap((w) => w.stories);
