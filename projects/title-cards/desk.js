(function () {
  'use strict';
  const cards = globalThis.TitleCards;
  const press = globalThis.NightPress;
  const $ = (id) => document.getElementById(id);
  const form = $('controls');
  const START = { title: 'How to start before you feel ready', small: 'A talk in eight slides', word: 'low tide' };
  const WORDS = [
    'harbor',
    'paper moon',
    'first coffee',
    'slow train',
    'tin roof',
    'marigold',
    'night market',
    'pinwheel',
    'long weekend',
    'lighthouse',
    'papaya',
    'thunder',
    'back porch',
    'kite string',
    'orchard',
  ];

  for (const [name, table] of Object.entries({
    size: cards.SIZES,
    layout: cards.LAYOUTS,
    tone: cards.TONES,
    pattern: press.PATTERNS,
    inks: press.INKS,
  })) {
    for (const [key, item] of Object.entries(table)) {
      const label = document.createElement('label');
      const text = document.createElement('span');
      if (name === 'inks') {
        const chip = document.createElement('i');
        chip.style.background = `linear-gradient(90deg, ${item.a} 50%, ${item.b} 50%)`;
        text.append(chip);
      }
      text.append(item.name);
      label.append(Object.assign(document.createElement('input'), { type: 'radio', name, value: key }), text);
      $(name).append(label);
    }
  }

  let now;
  const say = (text) => {
    $('said').textContent = text;
  };
  const read = () => Object.fromEntries(new FormData(form));
  function show() {
    const typed = read();
    now = cards.clean(typed);
    const { w, h } = cards.SIZES[now.size];
    $('card').innerHTML = cards.render(now);
    $('card').style.setProperty('--ratio', String(w / h));
    $('card').setAttribute('aria-label', `A card that reads: ${[now.title, now.small].filter(Boolean).join('. ')}`);
    const gone = cards.missing(typed.title + typed.small);
    $('left').textContent = gone.length
      ? `The lettering has no ${gone.join(' ')}, so the card leaves ${gone.length === 1 ? 'it' : 'them'} out.`
      : '';
    say('');
  }
  const keep = () => history.replaceState(null, '', cards.toHash(now));
  function fill(settings) {
    for (const [key, value] of Object.entries(settings)) form.elements[key].value = value;
  }
  form.addEventListener('input', () => {
    show();
    keep();
  });
  form.addEventListener('submit', (event) => event.preventDefault());
  $('shuffle').addEventListener('click', () => {
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    fill({
      word: pick(WORDS.filter((word) => word !== now.word)),
      pattern: pick(Object.keys(press.PATTERNS)),
      inks: pick(Object.keys(press.INKS)),
    });
    show();
    keep();
  });

  const file = (ext) =>
    `${
      now.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 40)
        .replace(/^-|-$/g, '') || 'title'
    }-${now.size}.${ext}`;
  $('svg').addEventListener('click', () => Save.downloadSvg(cards.render(now), file('svg'), say));
  $('png').addEventListener('click', () => {
    const { w, h } = cards.SIZES[now.size];
    Save.downloadPng(cards.render(now), w, h, file('png'), say);
  });
  $('link').addEventListener('click', () => {
    keep();
    Save.copyLink(say);
  });

  function open() {
    fill(location.hash.length > 1 ? cards.fromHash(location.hash) : cards.clean(START));
    show();
  }
  addEventListener('hashchange', open);
  open();
})();
