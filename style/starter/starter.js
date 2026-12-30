/* Settings in, picture out. The link carries the settings, so there is nothing else to save. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const form = $('controls');
  const COLORS = { orange: '#ff6b35', yellow: '#ffd23f', pool: '#7fd0ee' };
  const safe = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const say = (text) => {
    $('said').textContent = text;
  };
  const read = () => Object.fromEntries(new FormData(form));
  const draw = ({ words, color }) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">` +
    `<rect width="1200" height="800" fill="${COLORS[color] || COLORS.orange}"/>` +
    `<text x="600" y="430" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="750" font-size="88" fill="#1d1f26">` +
    safe(words) +
    `</text></svg>`;
  function show() {
    $('sheet').innerHTML = draw(read());
    $('sheet').setAttribute('aria-label', `A card that reads: ${read().words}`);
    say('');
  }
  const keep = () => history.replaceState(null, '', '#' + new URLSearchParams(read()));
  form.addEventListener('input', () => {
    show();
    keep();
  });
  form.addEventListener('submit', (event) => event.preventDefault());
  $('svg').addEventListener('click', () => Save.downloadSvg(draw(read()), 'example.svg', say));
  $('link').addEventListener('click', () => {
    keep();
    Save.copyLink(say);
  });
  function open() {
    const link = new URLSearchParams(location.hash.slice(1));
    if (link.has('words')) form.elements.words.value = link.get('words').slice(0, 24);
    if (COLORS[link.get('color')]) form.elements.color.value = link.get('color');
    show();
  }
  addEventListener('hashchange', open);
  open();
})();
