(function () {
  'use strict';
  const shop = globalThis.SignShop;
  const $ = (id) => document.getElementById(id);
  const form = $('controls');
  const START = {
    lines: [
      { text: 'Lookout Trail', far: '2 mi', arrow: 'left' },
      { text: 'Tide Pools', far: '½ mi', arrow: 'right' },
      { text: 'Picnic Tables', far: '', arrow: 'right' },
    ],
  };

  const swatch = { wood: (item) => item.face, paint: (item) => item.color };
  for (const [name, table] of Object.entries({
    shape: shop.SHAPES,
    wood: shop.WOODS,
    paint: shop.PAINTS,
    place: shop.PLACES,
  })) {
    for (const [key, item] of Object.entries(table)) {
      const label = document.createElement('label');
      const text = document.createElement('span');
      if (swatch[name]) {
        const chip = document.createElement('i');
        chip.style.background = swatch[name](item);
        text.append(chip);
      }
      text.append(item.name);
      label.append(Object.assign(document.createElement('input'), { type: 'radio', name, value: key }), text);
      $(name).append(label);
    }
  }

  function addLine(line, i) {
    const li = document.createElement('li');
    const text = Object.assign(document.createElement('input'), { type: 'text', maxLength: 32, value: line.text });
    if (i === 0) text.dataset.gray = 'Demo day|Lunch|Quiet room';
    const far = Object.assign(document.createElement('input'), { type: 'text', maxLength: 8, value: line.far });
    const arrow = document.createElement('select');
    for (const [key, name] of Object.entries(shop.ARROWS)) arrow.add(new Option(name, key));
    arrow.value = line.arrow;
    const remove = Object.assign(document.createElement('button'), { type: 'button', textContent: '×' });
    remove.addEventListener('click', () => {
      const next = li.nextElementSibling || li.previousElementSibling;
      li.remove();
      name();
      show();
      (next ? next.querySelector('input') : $('add')).focus();
    });
    const named = (word, box) => {
      const label = document.createElement('label');
      label.append(Object.assign(document.createElement('span'), { textContent: word }), box);
      return label;
    };
    li.append(named('Words', text), named('Distance', far), named('Arrow', arrow), remove);
    $('lines').append(li);
    return text;
  }
  const parts = (li) => li.querySelectorAll('input, select, button'); // words, distance, arrow, remove
  function name() {
    // keep each line's labels and buttons right as lines come and go
    const rows = [...$('lines').children];
    rows.forEach((li, i) => {
      const [text, far, arrow, remove] = parts(li);
      text.setAttribute('aria-label', `Line ${i + 1}, words`);
      far.setAttribute('aria-label', `Line ${i + 1}, distance`);
      arrow.setAttribute('aria-label', `Line ${i + 1}, arrow`);
      remove.setAttribute('aria-label', `Remove line ${i + 1}`);
      remove.disabled = rows.length === 1;
    });
    $('add').disabled = rows.length >= shop.MOST;
    $('add').textContent = rows.length >= shop.MOST ? 'Five lines is the most' : 'Add a line';
  }

  let now;
  const say = (text) => {
    $('said').textContent = text;
  };
  const read = () => ({
    ...Object.fromEntries(new FormData(form)),
    lines: [...$('lines').children].map((li) => {
      const [text, far, arrow] = parts(li);
      return { text: text.value, far: far.value, arrow: arrow.value };
    }),
  });
  function show() {
    now = shop.clean(read());
    $('sign').innerHTML = shop.render(now);
    const box = $('sign').firstElementChild.viewBox.baseVal;
    $('sign').style.setProperty('--ratio', String(box.width / box.height));
    $('sign').classList.toggle('bare', now.place === 'none');
    $('sign').setAttribute(
      'aria-label',
      `A wooden sign that reads: ${now.lines.map((l) => [l.text, l.far, l.arrow === 'none' ? '' : `arrow ${l.arrow}`].filter(Boolean).join(', ')).join('; ')}`,
    );
    say('');
  }
  const keep = () => history.replaceState(null, '', shop.toHash(now));
  form.addEventListener('input', () => {
    show();
    keep();
  });
  form.addEventListener('submit', (event) => event.preventDefault());
  $('add').addEventListener('click', () => {
    const box = addLine({ text: '', far: '', arrow: 'none' });
    name();
    show();
    box.focus();
  });

  const file = (ext) =>
    `${
      now.lines[0].text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'trail'
    }-sign.${ext}`;
  $('svg').addEventListener('click', () => Save.downloadSvg(shop.render(now), file('svg'), say));
  $('png').addEventListener('click', () => {
    const box = $('sign').firstElementChild.viewBox.baseVal;
    Save.downloadPng(shop.render(now), box.width * 2, Math.round(box.height * 2), file('png'), say);
  });
  $('link').addEventListener('click', () => {
    keep();
    Save.copyLink(say);
  });

  function open() {
    const start = shop.clean(location.hash.length > 1 ? shop.fromHash(location.hash) : START);
    $('lines').replaceChildren();
    start.lines.forEach(addLine);
    for (const key of ['shape', 'wood', 'paint', 'place']) form.elements[key].value = start[key];
    name();
    show();
  }
  addEventListener('hashchange', open);
  open();
})();
