/* The word box on the front page. A word changes one small thing in the view outside (assets/home/scenery.js),
   and the links under the office open a poster, a postcard, a title card or a trail sign with that word (assets/home/made.js). */
(function () {
  'use strict';
  const { ghost } = globalThis.Cr8;
  const { Scenery, Made } = globalThis;
  const $ = (id) => document.getElementById(id);
  const input = $('word');
  const said = $('said');
  const EXAMPLES = ['aloha', 'go for a run', 'happiness', 'an apple', 'a little rain'];
  const SURPRISES = [
    'go for a run',
    'happiness',
    'an apple',
    'ship it',
    'good idea',
    'coffee',
    'whale',
    'surf’s up',
    'fly a kite',
    'walk the dog',
    'sunset',
    'fix the bug',
    'love',
    'road trip',
    'pineapple',
    'dolphins',
    'a little rain',
    'good morning',
    'lift off',
    'hello mom',
    'turtle',
    'it works, hooray',
    'my robot',
    'take it slow',
  ];

  let shown = '';
  let later = 0;
  /** Give the view a moment, so it does not jump at every letter. */
  function soon(text, wait) {
    clearTimeout(later);
    const word = text.trim();
    if (!word) {
      shown = '';
      return;
    }
    later = setTimeout(() => {
      if (word === shown && wait) return;
      shown = word;
      const one = Scenery.begin(word);
      said.textContent = one.say;
      const things = Made.made(word);
      document.querySelectorAll('[data-made]').forEach((a) => a.setAttribute('href', things[a.dataset.made].href));
      if (globalThis.Outside) globalThis.Outside.begin(one);
    }, wait);
  }
  input.addEventListener('input', () => soon(input.value, 700));
  input.form.addEventListener('submit', (event) => {
    event.preventDefault();
    input.blur();
    if (!input.value) input.value = input.placeholder;
    soon(input.value, 0);
  });

  const surprise = $('surprise');
  let at = Math.floor(Math.random() * SURPRISES.length);
  surprise.addEventListener('click', () => {
    at = (at + 1 + Math.floor(Math.random() * (SURPRISES.length - 2))) % SURPRISES.length;
    input.value = SURPRISES[at];
    input.dispatchEvent(new Event('input'));
    soon(input.value, 0);
  });
  surprise.hidden = false;

  // A link can carry a word: #word=hello
  const link = (new URLSearchParams(location.hash.slice(1)).get('word') || '').slice(0, input.maxLength).trim();
  if (link) input.value = link;
  ghost(input, EXAMPLES, { label: '' });
  addEventListener('load', () => soon(link || 'aloha', 900), { once: true });
})();
