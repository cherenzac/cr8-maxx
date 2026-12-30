(function () {
  'use strict';
  const press = globalThis.NightPress;
  const cards = globalThis.TitleCards;
  const { $, say, choices, inkChip, fileName, start } = globalThis.Tool;
  const form = $('controls');
  const print = $('print');
  const WORDS = [
    'harbor',
    'paper moon',
    'first coffee',
    'slow train',
    'tin roof',
    'marigold',
    'low tide',
    'night market',
    'gravel',
    'pinwheel',
    'long weekend',
    'lighthouse',
    'papaya',
    'thunder',
    'back porch',
    'velvet',
    'kite string',
    'sawdust',
    'monsoon',
    'orchard',
  ];

  choices('pattern', press.PATTERNS, { box: 'patterns' });
  choices('inks', press.INKS, { draw: inkChip });
  for (const [key, f] of Object.entries(press.FORMATS)) $('format').add(new Option(`${f.name}, ${f.w} × ${f.h}`, key));

  let now;
  function show(settings) {
    now = press.clean(settings);
    print.innerHTML = press.render(now);
    const f = press.FORMATS[now.format];
    print.style.setProperty('--ratio', String(f.w / f.h));
    print.setAttribute(
      'aria-label',
      `${press.PATTERNS[now.pattern].name} in ${press.INKS[now.inks].name.toLowerCase()}, made from "${now.word}"`,
    );
    $('headline').href = `../title-cards/${cards.toHash(cards.fromPrint(now))}`;
  }
  function fill(settings) {
    for (const [key, value] of Object.entries(press.clean(settings))) form.elements[key].value = value;
  }
  const read = () => Object.fromEntries(new FormData(form));

  function change() {
    show(read());
    say('');
  }
  $('shuffle').addEventListener('click', () => {
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const other = WORDS.filter((word) => word !== now.word);
    const next = {
      ...now,
      word: pick(other),
      pattern: pick(Object.keys(press.PATTERNS)),
      inks: pick(Object.keys(press.INKS)),
      detail: 2 + Math.floor(Math.random() * 6),
    };
    fill(next);
    show(next);
    keep();
    say('');
  });

  const file = (ext) => `night-press-${fileName(now.word, 'print')}.${ext}`;
  $('svg').addEventListener('click', () => Save.downloadSvg(press.render(now), file('svg'), say));
  $('png').addEventListener('click', () => {
    const f = press.FORMATS[now.format];
    Save.downloadPng(press.render(now), f.w * 2, f.h * 2, file('png'), say);
  });

  function open() {
    const start = location.hash.length > 1 ? press.fromHash(location.hash) : { word: 'low tide' };
    fill(start);
    show(start);
  }
  const keep = start({ open, change, link: () => press.toHash(now) });
  $('link').addEventListener('click', () => {
    keep();
    Save.copyLink(say);
  });
})();
