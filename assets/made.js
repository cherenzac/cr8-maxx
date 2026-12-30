/* One word in, four things out: the settings each project needs to make something with that word.
   Same word, same four things. Runs in the browser (globalThis.Made) and in Node, where the build draws the first ones. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const load = (path, name) => (node ? require(`../projects/${path}`) : root[name]);
  const press = load('night-press/press.js', 'NightPress');
  const signs = load('sign-shop/sign.js', 'SignShop');
  const titles = load('title-cards/card.js', 'TitleCards');
  const roads = load('road-trip-cards/postcard.js', 'RoadTripCards');
  const letters = load('sign-shop/letters.js', 'SignLetters');

  const LONGEST = 14;
  /** The letters the big word can use: what the font has, one space at a time. */
  const tidy = (text) =>
    [...String(text == null ? '' : text)]
      .filter((ch) => letters[ch])
      .join('')
      .replace(/\s+/g, ' ')
      .replace(/^ /, '')
      .slice(0, LONGEST);
  function number(text) {
    let s = 2166136261;
    for (let i = 0; i < text.length; i++) s = Math.imul(s ^ text.charCodeAt(i), 16777619);
    s ^= s >>> 13;
    s = Math.imul(s, 0x5bd1e995);
    s ^= s >>> 15;
    return s >>> 0;
  }
  const from = (table, seed) => {
    const keys = Object.keys(table);
    return keys[seed % keys.length];
  };
  const upper = (word) => word[0].toUpperCase() + word.slice(1);

  /** Everything the office makes with a word: the drawing, and the link that opens it in its own project. */
  function made(raw) {
    const word = tidy(raw).trim() || 'aloha';
    const seed = number(word.toLowerCase());
    const inks = from(press.INKS, seed >>> 3);
    const pattern = from(press.PATTERNS, seed >>> 7);
    const poster = { word, pattern, inks, format: 'poster', detail: 3 + (seed % 3), misprint: 3 };
    const card = {
      place: upper(word),
      above: 'Greetings from',
      below: '',
      look: 'letters',
      scene: from(roads.SCENES, seed >>> 5),
      hour: ['day', 'sunset', 'morning'][(seed >>> 9) % 3],
      turn: seed % 9,
    };
    const title = {
      title: upper(word),
      size: 'slide',
      layout: ['side', 'band', 'label'][(seed >>> 11) % 3],
      tone: 'dark',
      word,
      pattern: from(press.PATTERNS, seed >>> 13),
      inks: from(press.INKS, (seed >>> 3) + 2),
      detail: 3,
    };
    const sign = {
      lines: [{ text: upper(word), far: '', arrow: 'right' }],
      shape: 'planks',
      wood: 'redwood',
      paint: 'yellow',
      place: 'none',
    };
    return {
      poster: { name: 'poster', svg: () => press.render(poster), href: `projects/night-press/${press.toHash(poster)}` },
      postcard: {
        name: 'postcard',
        svg: () => roads.render(card),
        href: `projects/road-trip-cards/${roads.toHash(card)}`,
      },
      title: {
        name: 'title card',
        svg: () => titles.render(title),
        href: `projects/title-cards/${titles.toHash(title)}`,
      },
      sign: {
        name: 'trail sign',
        svg: () => signs.render(sign),
        href: `projects/sign-shop/${signs.toHash({ ...sign, place: 'coast' })}`,
      },
    };
  }
  const api = { LONGEST, tidy, made };
  if (node) module.exports = api;
  else root.Made = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
