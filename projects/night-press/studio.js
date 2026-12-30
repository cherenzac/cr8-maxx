(function () {
  'use strict';
  const press = globalThis.NightPress;
  const cards = globalThis.TitleCards;
  const $ = (id) => document.getElementById(id);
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

  function choices(box, name, table, swatch) {
    for (const [key, item] of Object.entries(table)) {
      const label = document.createElement('label');
      const input = Object.assign(document.createElement('input'), { type: 'radio', name, value: key });
      const text = document.createElement('span');
      if (swatch) {
        const chip = document.createElement('i');
        chip.style.background = `linear-gradient(90deg, ${item.a} 50%, ${item.b} 50%)`;
        text.append(chip);
      }
      text.append(item.name);
      label.append(input, text);
      box.append(label);
    }
  }
  choices($('patterns'), 'pattern', press.PATTERNS, false);
  choices($('inks'), 'inks', press.INKS, true);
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
  const keep = () => history.replaceState(null, '', press.toHash(now));
  const say = (text) => {
    $('said').textContent = text;
  };

  form.addEventListener('input', () => {
    show(read());
    keep();
    say('');
  });
  form.addEventListener('submit', (event) => event.preventDefault());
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

  const fileName = (ext) =>
    `night-press-${
      now.word
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'print'
    }.${ext}`;
  const { downloadSvg, downloadPng, copyLink } = globalThis.Save;
  $('svg').addEventListener('click', () => downloadSvg(press.render(now), fileName('svg'), say));
  $('png').addEventListener('click', () => {
    const f = press.FORMATS[now.format];
    downloadPng(press.render(now), f.w * 2, f.h * 2, fileName('png'), say);
  });
  $('link').addEventListener('click', () => {
    keep();
    copyLink(say);
  });

  function open() {
    const start = location.hash.length > 1 ? press.fromHash(location.hash) : { word: 'low tide' };
    fill(start);
    show(start);
  }
  addEventListener('hashchange', open);
  open();
})();
