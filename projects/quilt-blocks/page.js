(function () {
  'use strict';
  const quilts = globalThis.QuiltBlocks;
  const $ = (id) => document.getElementById(id);
  const form = $('controls');
  const make = (tag, props = {}, ...inside) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...inside);
    return el;
  };
  const SVG = 'http://www.w3.org/2000/svg';
  const CUTS = { 1: ['upper left half', 'lower right half'], 2: ['upper right half', 'lower left half'] };

  function choice(box, name, value, text, chip) {
    const span = make('span');
    if (chip) span.append(chip);
    span.append(text);
    const label = make('label', {}, make('input', { type: 'radio', name, value }), span);
    $(box).append(label);
    return label;
  }
  const chips = quilts.LETTERS.map((letter, i) => {
    const chip = make('i');
    choice('tool', 'tool', String(i), letter, chip);
    return chip;
  });
  choice('tool', 'tool', 'cut', 'Cut', make('i', { className: 'cut' }));
  for (const [key, set] of Object.entries(quilts.PALETTES)) {
    const chip = make('i');
    chip.style.background = `linear-gradient(90deg, ${set.colors.map((c, i) => `${c} ${i * 25}% ${i * 25 + 25}%`).join(', ')})`;
    choice('palette', 'palette', key, set.name, chip);
  }
  const wells = quilts.LETTERS.map((letter) => {
    const well = make('input', { type: 'color', name: `color${letter}` });
    $('own').append(make('label', {}, `Fabric ${letter}`, well));
    return well;
  });
  for (const [key, layout] of Object.entries(quilts.LAYOUTS)) choice('layout', 'layout', key, layout.name);
  const sizes = quilts.PATCHES.map((patch) => choice('patch', 'patch', String(patch), '').lastChild);
  for (const border of quilts.BORDERS) choice('border', 'border', String(border), border ? `${border} inches` : 'None');
  const starts = Object.entries(quilts.BLOCKS).map(([, block]) => {
    const picture = make('span', { ariaHidden: 'true' });
    const button = make('button', { type: 'button' }, picture, block.name);
    button.addEventListener('click', () => change({ grid: block.grid, patches: block.patches }));
    $('starts').append(button);
    return { block, button, picture };
  });
  form.elements.tool.value = '1';

  let now;
  let at = [0, 1]; // the piece the keyboard is on: its patch and its half
  const say = (text) => {
    $('said').textContent = text;
  };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const keep = () => history.replaceState(null, '', quilts.toHash(now));
  function change(more) {
    now = quilts.clean({ ...now, ...more });
    show();
    keep();
    say('');
  }

  // ---- the block, one shape for each piece ----
  function drawBlock(focus) {
    const all = quilts.pieces(now);
    if (!all.some((p) => p.at === at[0])) at = [0, 1];
    if (!all.some((p) => p.at === at[0] && p.half === at[1])) at = [at[0], 1];
    const fill = quilts.fills(now, 'e');
    const k = 3;
    const path = (points) => `M${points.map(([x, y]) => `${x * k} ${y * k}`).join('L')}Z`;
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', `0 0 ${now.grid * k} ${now.grid * k}`);
    svg.innerHTML = `<defs>${quilts.defs(now, 'e')}</defs>`;
    let ring = null;
    for (const p of all) {
      const el = document.createElementNS(SVG, 'path');
      const here = p.at === at[0] && p.half === at[1];
      const cut = now.patches[p.at][0];
      el.setAttribute('d', path(p.points));
      el.setAttribute('fill', fill[p.fabric]);
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', here ? '0' : '-1');
      el.setAttribute(
        'aria-label',
        `Row ${Math.floor(p.at / now.grid) + 1}, patch ${(p.at % now.grid) + 1}${cut ? `, ${CUTS[cut][p.half - 1]}` : ''}, fabric ${quilts.LETTERS[p.fabric]}`,
      );
      el.dataset.at = p.at;
      el.dataset.half = p.half;
      svg.append(el);
      if (here) ring = el;
    }
    $('block').replaceChildren(svg);
    if (focus && ring) {
      ring.focus({ preventScroll: true });
    }
  }
  function outline(el) {
    // shown when the keyboard is on a piece, above its neighbors
    $('block')
      .querySelectorAll('.ring')
      .forEach((r) => r.remove());
    if (!el || !el.matches(':focus-visible')) return;
    for (const name of ['wide', 'thin']) {
      const ring = document.createElementNS(SVG, 'path');
      ring.setAttribute('d', el.getAttribute('d'));
      ring.setAttribute('class', `ring ${name}`);
      el.parentNode.append(ring);
    }
  }
  function paint(el, focus) {
    at = [Number(el.dataset.at), Number(el.dataset.half)];
    const tool = form.elements.tool.value;
    now = quilts.tap(now, at[0], at[1], tool === 'cut' ? 'cut' : Number(tool), $('all').checked);
    show(focus);
    keep();
    say('');
  }
  $('block').addEventListener('click', (event) => {
    const el = event.target.closest('[data-at]');
    if (el) paint(el, false);
  });
  $('block').addEventListener('focusin', (event) => outline(event.target));
  $('block').addEventListener('focusout', () => outline(null));
  $('block').addEventListener('keydown', (event) => {
    const el = event.target.closest('[data-at]');
    if (!el) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      paint(el, true);
      return;
    }
    const all = [...$('block').querySelectorAll('[data-at]')];
    const i = all.indexOf(el);
    const row = { ArrowUp: -now.grid, ArrowDown: now.grid }[event.key];
    const next =
      { ArrowLeft: all[i - 1], ArrowRight: all[i + 1] }[event.key] ||
      (row && all.find((p) => Number(p.dataset.at) === Number(el.dataset.at) + row));
    if (row || event.key === 'ArrowLeft' || event.key === 'ArrowRight') event.preventDefault();
    if (!next) return;
    el.setAttribute('tabindex', '-1');
    next.setAttribute('tabindex', '0');
    at = [Number(next.dataset.at), Number(next.dataset.half)];
    next.focus();
  });

  // ---- the list ----
  const times = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
  function line(cut) {
    const measure = `${quilts.inches(cut.wide)} × ${quilts.inches(cut.tall)}`;
    if (cut.join)
      return `Cut ${times(cut.count, 'strip')}, ${quilts.inches(cut.wide)} wide and the full width of the fabric. Sew them end to end.`;
    if (cut.triangles)
      return `Cut ${times(cut.count, 'square')}, ${measure}. Cut each one corner to corner for ${cut.triangles} triangles${cut.triangles % 2 ? ', with one left over' : ''}.`;
    return `Cut ${cut.count}, ${measure}.`;
  }
  const yards = (v) => `${quilts.inches(v)} ${v <= 1 ? 'yard' : 'yards'}`;
  function list() {
    const p = quilts.plan(now);
    $('sum').textContent =
      `The finished quilt is ${p.w} by ${p.h} inches${p.covers ? `, about right for ${p.covers}` : ''}. It has ${times(p.blocks, 'block')}, each ${p.block} inches square.`;
    $('cuts').replaceChildren(
      ...p.fabrics.map((f, i) => {
        const cloth = make('div', { className: 'cloth' });
        cloth.innerHTML =
          `<svg viewBox="0 0 24 6" preserveAspectRatio="xMidYMid slice" aria-hidden="true">` +
          `<defs>` +
          quilts.defs(now, `l${i}`) +
          `</defs>` +
          `<rect width="24" height="6" fill="${quilts.fills(now, `l${i}`)[i]}"/></svg>`;
        const cuts = f.cuts.length
          ? make('ul', {}, ...f.cuts.map((cut) => make('li', {}, make('b', { textContent: cut.use }), line(cut))))
          : make('p', { className: 'soft', textContent: 'Not used in this quilt.' });
        return make(
          'li',
          {},
          cloth,
          make(
            'h3',
            {},
            make('span', { textContent: `Fabric ${f.letter}` }),
            make('span', { textContent: f.yards ? yards(f.yards) : '' }),
          ),
          cuts,
        );
      }),
    );
    $('back').textContent =
      `For the back, buy ${yards(p.back)}. The padding in the middle, called batting, should be at least ${p.batting[0]} by ${p.batting[1]} inches.`;
  }

  function show(focus) {
    $('quilt').innerHTML = quilts.render(now);
    const { w, h } = quilts.size(now);
    $('quilt').style.setProperty('--ratio', String(w / h));
    const match = starts.find(({ block }) => block.grid === now.grid && same(block.patches, now.patches));
    $('quilt').setAttribute(
      'aria-label',
      `A quilt of ${now.across} by ${now.down} blocks${match ? `, ${match.block.name}` : ''}, ${w} by ${h} inches`,
    );
    for (const [i, { block, button, picture }] of starts.entries()) {
      picture.innerHTML = quilts.renderBlock({ ...now, grid: block.grid, patches: block.patches }, `s${i}`);
      button.setAttribute('aria-pressed', String(match && match.block === block));
    }
    now.colors.forEach((color, i) => {
      chips[i].style.background = color;
      if (wells[i].value !== color) wells[i].value = color;
    });
    const set = Object.entries(quilts.PALETTES).find(([, p]) => same(p.colors, now.colors));
    for (const input of form.elements.palette) input.checked = Boolean(set) && input.value === set[0];
    sizes.forEach((span, i) => {
      span.textContent = `${quilts.PATCHES[i] * now.grid} inches`;
    });
    drawBlock(focus);
    list();
  }

  form.addEventListener('input', (event) => {
    const { name, value } = event.target;
    if (name === 'palette') change({ colors: quilts.PALETTES[value].colors });
    else if (name.startsWith('color')) change({ colors: wells.map((well) => well.value) });
    else if (['prints', 'layout', 'patch', 'border'].includes(name)) change({ [name]: value });
    else if (['across', 'down'].includes(name) && value !== '') change({ [name]: value });
  });
  form.addEventListener('change', (event) => {
    if (['across', 'down'].includes(event.target.name)) event.target.value = now[event.target.name];
  });
  form.addEventListener('submit', (event) => event.preventDefault());
  $('surprise').addEventListener('click', () => change(quilts.surprise(Math.random)));

  $('png').addEventListener('click', () => {
    const svg = quilts.render(now);
    const [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/);
    Save.downloadPng(svg, Number(w), Number(h), 'my-quilt.png', say);
  });
  $('print').addEventListener('click', () => globalThis.print());
  $('link').addEventListener('click', () => {
    keep();
    Save.copyLink(say);
  });

  function open() {
    now = location.hash.length > 1 ? quilts.fromHash(location.hash) : quilts.clean({});
    for (const key of ['layout', 'across', 'down', 'patch', 'border']) form.elements[key].value = String(now[key]);
    form.elements.prints.value = now.prints ? 'yes' : 'no';
    show();
  }
  addEventListener('hashchange', open);
  open();
})();
