(function () {
  'use strict';
  const cards = globalThis.TitleCards;
  const press = globalThis.NightPress;
  const { $, say, choices, inkChip, sayMissing, fileName, start } = globalThis.Tool;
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

  choices('size', cards.SIZES);
  choices('layout', cards.LAYOUTS);
  choices('tone', cards.TONES);
  choices('pattern', press.PATTERNS);
  choices('inks', press.INKS, { draw: inkChip });

  let now;
  const read = () => Object.fromEntries(new FormData(form));
  function show() {
    const typed = read();
    now = cards.clean(typed);
    const { w, h } = cards.SIZES[now.size];
    $('card').innerHTML = cards.render(now);
    $('card').style.setProperty('--ratio', String(w / h));
    $('card').setAttribute('aria-label', `A card that reads: ${[now.title, now.small].filter(Boolean).join('. ')}`);
    sayMissing(cards.missing(typed.title + typed.small), 'card');
    say('');
  }
  function fill(settings) {
    for (const [key, value] of Object.entries(settings)) form.elements[key].value = value;
  }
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

  const file = (ext) => `${fileName(now.title, 'title', 40)}-${now.size}.${ext}`;
  $('svg').addEventListener('click', () => Save.downloadSvg(cards.render(now), file('svg'), say));
  $('png').addEventListener('click', () => {
    const { w, h } = cards.SIZES[now.size];
    Save.downloadPng(cards.render(now), w, h, file('png'), say);
  });

  function open() {
    fill(location.hash.length > 1 ? cards.fromHash(location.hash) : cards.clean(START));
    show();
  }
  const keep = start({ open, change: show, link: () => cards.toHash(now) });
  $('link').addEventListener('click', () => {
    keep();
    Save.copyLink(say);
  });
})();
