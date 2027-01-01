/* The page: a form in the box, its motel above, and every box of the form with the change it needs. */
(function () {
  'use strict';
  const R = globalThis.Room;
  const S = globalThis.RoomScene;
  const EXAMPLES = globalThis.RoomExamples;
  const { play } = globalThis.Cr8;
  const { $, make, copy, start } = globalThis.Tool;
  const form = $('controls');
  let result = { boxes: [], fixed: null };

  // ---- the picture ----
  const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const pen = document.createElement('canvas').getContext('2d');
  /** A line of text around x. With room, it gets smaller and then shorter until it fits. */
  function words(text, x, y, size, fill, room = Infinity) {
    const wide = (t, s) => {
      pen.font = `750 ${s}px "Bricolage Grotesque", sans-serif`;
      return pen.measureText(t).width;
    };
    while (size > 23 && wide(text, size) > room) size -= 1;
    let shown = text;
    while (shown.length > 3 && wide(shown, size) > room) shown = `${shown.replace(/…$/, '').slice(0, -1)}…`;
    return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle">${escape(shown)}</text>`;
  }
  function draw() {
    const { boxes } = result;
    // The ones to fix come first when there are more boxes than rooms.
    const rank = { trap: 0, loose: 1, fine: 2 };
    const chosen = new Set([...boxes].sort((a, b) => rank[a.verdict] - rank[b.verdict]).slice(0, S.MOST));
    const shown = boxes.filter((b) => chosen.has(b));
    const traps = boxes.filter((b) => b.verdict === 'trap').length;
    const plan = S.plan(shown.length);
    const rooms = shown.map((b, i) => S.room(plan.rooms[i], b.path.split('.').pop(), b.verdict, words)).join('');
    $('sheet').innerHTML =
      `<svg viewBox="0 0 ${S.W} ${S.H}" role="img" aria-label="A motel with a room for each box. ${R.say(boxes)}">` +
      S.sky +
      S.house(plan) +
      rooms +
      S.sign(words, String(traps), traps === 1 ? ['has no', 'way out'] : ['have no', 'way out']) +
      `</svg>`;
  }

  // ---- the boxes ----
  const CHANGE = { null: 'Allow null', unknown: 'Add "unknown"', empty: 'Allow an empty list' };
  function list() {
    const { boxes } = result;
    const many = new Set(boxes.map((b) => b.form)).size > 1;
    let last = null;
    $('boxes').replaceChildren(
      ...boxes.flatMap((b) => {
        const row = make(
          'li',
          { className: b.verdict },
          make('code', { textContent: b.path }),
          make('p', { textContent: b.why }),
          make('b', { textContent: b.change ? CHANGE[b.change] : 'Fine' }),
        );
        if (!many || b.form === last) return [row];
        last = b.form;
        return [make('li', { className: 'of', textContent: b.form }), row];
      }),
    );
  }

  // ---- the form ----
  function update() {
    const { value, problem } = R.read(form.elements.form.value);
    result = value ? R.check(value) : { boxes: [], fixed: null };
    const empty = !form.elements.form.value.trim();
    $('problem').textContent = problem && !empty ? problem : '';
    $('work').hidden = !result.boxes.length;
    $('fix').disabled = !result.boxes.some((b) => b.change);
    $('answer').textContent = problem
      ? empty
        ? 'Paste a form to see its boxes.'
        : 'Nothing to show until the form can be read.'
      : R.say(result.boxes);
    if (result.boxes.length) draw();
    else $('sheet').innerHTML = `<svg viewBox="0 0 ${S.W} ${S.H}" aria-hidden="true">${S.sky}</svg>`;
    list();
  }
  let wait = 0;
  function change({ target }) {
    clearTimeout(wait);
    $('said').textContent = '';
    if (target.name === 'example') {
      form.elements.form.value = EXAMPLES[target.value];
      update();
      return;
    }
    for (const input of form.elements.example) input.checked = EXAMPLES[input.value] === target.value;
    wait = setTimeout(update, 350);
  }
  const key = () => Object.keys(EXAMPLES).find((k) => EXAMPLES[k] === form.elements.form.value);
  function open() {
    const from = new URLSearchParams(location.hash.slice(1)).get('example');
    const name = from in EXAMPLES ? from : 'ticket';
    form.elements.form.value = EXAMPLES[name];
    for (const input of form.elements.example) input.checked = input.value === name;
    update();
  }
  // The form stays in the browser. Only the name of an example goes in the address.
  start({ open, change, link: () => (key() ? `#example=${key()}` : location.pathname) });
  $('fix').addEventListener('click', () => {
    if (!result.fixed) return;
    $('sheet').firstElementChild.classList.add('fixed');
    $('sheet').querySelector('.count text').textContent = '0';
    $('answer').textContent =
      `In the fixed form, ${result.boxes.length === 1 ? 'the box has' : `all ${result.boxes.length} boxes have`} a way out.`;
    play('drop');
    copy(JSON.stringify(result.fixed, null, 2), 'Fixed form copied.', 'Copying is blocked here.');
  });
  $('paste').addEventListener('click', () => {
    const box = form.elements.form;
    box.value = '';
    box.dispatchEvent(new Event('input', { bubbles: true }));
    box.focus();
  });
  document.fonts.ready.then(draw);
})();
