(function () {
  'use strict';
  const zine = globalThis.PocketZine;
  const press = globalThis.NightPress;
  const $ = (id) => document.getElementById(id);
  const form = $('controls');
  const make = (tag, props = {}, ...inside) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...inside);
    return el;
  };

  for (const [name, table] of Object.entries({
    pattern: press.PATTERNS,
    inks: press.INKS,
    look: zine.LOOKS,
    paper: zine.PAPERS,
  })) {
    for (const [key, item] of Object.entries(table)) {
      const text = make('span');
      if (name === 'inks') {
        const chip = make('i');
        chip.style.background = `linear-gradient(90deg, ${item.a} 50%, ${item.b} 50%)`;
        text.append(chip);
      }
      text.append(item.name);
      $(name).append(make('label', {}, make('input', { type: 'radio', name, value: key }), text));
    }
  }
  const boxes = zine.NAMES.map((name, i) => {
    const box = make('textarea', { rows: 2, maxLength: zine.MOST });
    if (i < 2)
      box.dataset.gray = [
        'How we test our agent|Before you launch|Reading the bill',
        'Read ten real answers first.|Ask who is on call.|Count finished jobs, not calls.',
      ][i];
    $('pages').append(make('label', {}, name, box));
    return box;
  });
  const paper = document.head.appendChild(make('style')); // tells the printer the size and to turn the page sideways

  let now;
  let first = true;
  const say = (text) => {
    $('said').textContent = text;
  };
  const label = (pages) => (pages.length === 2 ? `Pages ${pages[0]} and ${pages[1]}` : zine.NAMES[pages[0] - 1]);
  function show() {
    const typed = boxes.map((box) => box.value);
    now = zine.clean({ ...Object.fromEntries(new FormData(form)), pages: typed });
    const { w, h } = zine.PAPERS[now.paper];
    $('sheet').innerHTML = zine.sheet(now);
    $('sheet').style.setProperty('--ratio', String(w / h));
    $('sheet').setAttribute(
      'aria-label',
      `The sheet to print, with eight pages. The cover reads: ${now.pages[0] || 'nothing yet'}`,
    );
    $('spreads').replaceChildren(
      ...zine.spreads(now).map(({ pages, svg }) => {
        const picture = make('div', {
          role: 'img',
          ariaLabel: pages.map((p) => now.pages[p - 1] || 'Empty page').join(' '),
        });
        picture.innerHTML = svg;
        return make('li', {}, picture, make('span', { className: 'soft', textContent: label(pages) }));
      }),
    );
    paper.textContent = `@page{size:${now.paper === 'a4' ? 'A4' : 'letter'} landscape;margin:0}`;
    const gone = zine.missing(typed.join(' '));
    $('left').textContent = gone.length
      ? `The lettering has no ${gone.join(' ')}, so the booklet leaves ${gone.length === 1 ? 'it' : 'them'} out.`
      : '';
    if (!first) say('');
    first = false;
  }
  const keep = () => history.replaceState(null, '', zine.toHash(now));
  form.addEventListener('input', () => {
    show();
    keep();
  });
  form.addEventListener('submit', (event) => event.preventDefault());

  $('print').addEventListener('click', () => globalThis.print());
  $('png').addEventListener('click', () => {
    const { w, h } = zine.PAPERS[now.paper];
    Save.downloadPng(zine.sheet(now), w * 3, h * 3, 'pocket-zine.png', say);
  });
  $('link').addEventListener('click', () => {
    keep();
    Save.copyLink(say);
  });

  function open() {
    const start = location.hash.length > 1 ? zine.fromHash(location.hash) : zine.clean({ pages: zine.START });
    boxes.forEach((box, i) => {
      box.value = start.pages[i];
    });
    for (const key of ['pattern', 'inks', 'look', 'paper']) form.elements[key].value = start[key];
    show();
  }
  addEventListener('hashchange', open);
  open();
})();
