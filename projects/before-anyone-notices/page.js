/* The page: each press lets it break once more, and the sea fills up until someone stops it. */
(function () {
  'use strict';
  const N = globalThis.Notice;
  const S = globalThis.NoticeScene;
  const { calm, play } = globalThis.Cr8;
  const { $, make, copy, start } = globalThis.Tool;
  const form = $('controls');
  const EXAMPLES = {
    refunds: { actions: 2000, wrong: 5, check: 2, wait: 24, stop: 4, cost: 40, spot: 80, look: 1.5, often: 4 },
    answers: { actions: 10000, wrong: 3, check: 1, wait: 72, stop: 6, cost: 5, spot: 70, look: 1, often: 12 },
    invoices: { actions: 120, wrong: 4, check: 10, wait: 8, stop: 1, cost: 900, spot: 90, look: 6, often: 2 },
  };
  const MOST_BOTTLES = 360;

  let now = N.clean(EXAMPLES.refunds);
  let one = N.once(now);

  const count = (v) => (Number.isFinite(v) ? Math.round(v).toLocaleString('en-US') : 'No end of');
  const money = (v) => `$${Math.round(v).toLocaleString('en-US')}`;
  const time = (h) =>
    h < 1
      ? 'under an hour'
      : h < 48
        ? `${Math.round(h)} ${Math.round(h) === 1 ? 'hour' : 'hours'}`
        : `${Math.round(h / 24)} days`;
  const write = (text, x, y, size, fill, end = 'middle') =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${end}">${text}</text>`;

  // ---- one time it breaks ----
  /** Draws lots the way it would happen: each bad one has the same small chance to be the first that gets spotted. */
  function breaks() {
    const before = one.catches >= 1 ? 1 : Math.ceil(Math.log(1 - Math.random()) / Math.log(1 - one.catches)) || 1;
    const spotted = before / one.badEachHour;
    return {
      before,
      after: Math.round(one.after),
      spotted,
      end: spotted + now.wait + now.stop,
      total: before + Math.round(one.after),
    };
  }

  let raf = 0;
  function draw(animate) {
    cancelAnimationFrame(raf);
    if (!one.catches || !now.wrong) {
      $('sheet').innerHTML =
        `<svg viewBox="0 0 ${S.W} ${S.H}" role="img" aria-label="A dark sea with nobody watching.">${S.sky(S.W * 2, S.W * 2)}${S.sea}${write('Nobody is looking', 600, 200, 60, '#fff')}</svg>`;
      $('answer').textContent = 'Nobody checks, so nobody here will notice. A customer will.';
      return;
    }
    const it = breaks();
    const x = (hour) => 40 + (hour / it.end) * (S.W - 190);
    const each = Math.ceil(it.total / MOST_BOTTLES); // what one bottle stands for
    const bottles = Array.from({ length: Math.ceil(it.total / each) }, (_, i) => {
      const hour = ((i * each + each / 2) / it.total) * it.end;
      return { hour, x: x(hour), y: S.depth(i), first: false };
    });
    const at = x(it.spotted);
    const end = x(it.end);
    const lit = bottles.reduce((a, b) => (Math.abs(b.x - at) < Math.abs(a.x - at) ? b : a));
    lit.y = 392;
    const size = Math.max(0.85, Math.min(1.9, Math.sqrt(260 / bottles.length)));
    const tower = Math.min(S.W - 90, Math.max(90, at + 74));
    // A name under each part of the time, left out where the part is too short to hold it.
    const label = (from, to, words, fill) => {
      const letters = to - from > 240 ? 29 : 23;
      const line = `<path d="M${from + 6} 694H${to - 6}" stroke="${fill}" stroke-width="7" stroke-linecap="round"/>`;
      if (to - from < 24) return '';
      return (
        line + (to - from > words.length * letters * 0.5 ? write(words, (from + to) / 2, 738, letters, '#fff') : '')
      );
    };
    $('sheet').innerHTML =
      `<svg viewBox="0 0 ${S.W} ${S.H}" role="img" aria-label="${count(it.total)} bad ones got out in ${time(it.end)}, ${count(it.before)} of them before the first one was spotted.">` +
      S.sky(at, end) +
      S.sea +
      `<g id="bn-tower">${S.lighthouse(tower, lit)}</g>` +
      bottles
        .map(
          (b) =>
            `<g class="b" transform="translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) scale(${size.toFixed(2)}) rotate(${((b.y * 7) % 50) - 25})">${S.bottle(b === lit ? '#ffd23f' : undefined)}</g>`,
        )
        .join('') +
      label(40, at, 'Not seen yet', '#ff7a45') +
      label(at, x(it.spotted + now.wait), 'Waiting to be checked', '#ffcf8a') +
      label(x(it.spotted + now.wait), end, 'Stopping it', '#8fd3ea') +
      (each > 1 ? write(`Each bottle is ${each}`, 1170, 772, 24, '#fff', 'end') : '') +
      `</svg>`;
    $('answer').textContent =
      `This time ${count(it.total)} bad ones got out in ${time(it.end)}. ${it.before > it.after ? 'Most came before the first catch.' : 'Most came after the first catch.'}`;
    if (!animate || calm.matches) return;
    const nodes = [...$('sheet').querySelectorAll('.b')];
    const light = $('bn-tower');
    nodes.forEach((node) => (node.style.opacity = 0));
    light.style.opacity = 0;
    let began = 0;
    let shown = 0;
    const frame = (ms) => {
      began = began || ms;
      const hour = ((ms - began) / 2600) * it.end;
      while (shown < nodes.length && bottles[shown].hour <= hour) nodes[shown++].style.opacity = 1;
      if (hour >= it.spotted && light.style.opacity === '0') {
        light.style.opacity = 1;
        play('tick');
      }
      if (hour < it.end) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  }

  // ---- the words ----
  function words() {
    if (!one.catches || !now.wrong) {
      $('usual-big').textContent = now.wrong ? 'No end of them' : 'None';
      $('usual-says').textContent = now.wrong
        ? 'It goes on until someone outside tells you.'
        : 'Nothing goes wrong with these settings.';
      $('changes').replaceChildren(
        make('li', {}, make('b', { textContent: 'First' }), make('span', { textContent: 'Check some of them.' })),
      );
    } else {
      $('usual-big').textContent = `${count(one.harm.usual)}${now.cost ? ` or ${money(one.money.usual)}` : ''}`;
      const share = Math.round((one.after / one.harm.average) * 100);
      $('usual-says').textContent =
        `That is the usual case. One time in 20 it is over ${count(one.harm.bad)}${now.cost ? `, or ${money(one.money.bad)}` : ''}. On average, ${share}% of the harm comes after the first one was picked for a check, while people wait and stop it.`;
      $('changes').replaceChildren(
        ...N.changes(now).map((c) =>
          make(
            'li',
            {},
            make('b', { textContent: `${Math.round(c.saves * 100)}% less` }),
            make('span', { textContent: c.what }),
          ),
        ),
      );
    }
    const best = N.best(now);
    const [is, could] = [N.year(now), N.year({ ...now, check: best })];
    const show = (v) => (v === 0 ? '0%' : v < 0.1 ? 'Under 0.1%' : `${v < 10 ? Number(v.toFixed(1)) : Math.round(v)}%`);
    $('best-big').textContent = show(best);
    const near = now.check && Math.abs(best - now.check) / now.check < 0.15;
    $('best-says').textContent = !now.often
      ? 'Nothing ever breaks with these settings, so checking pays for nothing.'
      : near
        ? `You are close to it. In a year, checking costs ${money(is.looking)} and what still goes wrong costs ${money(is.harm)}.`
        : Number.isFinite(is.total)
          ? `That is where checking and harm together cost least: ${money(could.total)} a year, against ${money(is.total)} at the ${now.check}% you check now.`
          : `That is where checking and harm together cost least: ${money(could.total)} a year.`;
  }

  // ---- the form ----
  const fields = Object.keys(N.SETTINGS);
  function update(animate = true) {
    one = N.once(now);
    words();
    draw(animate);
  }
  const which = () => Object.keys(EXAMPLES).find((key) => fields.every((f) => EXAMPLES[key][f] === now[f]));
  function put() {
    for (const f of fields) form.elements[f].value = now[f];
    for (const input of form.elements.example) input.checked = input.value === which();
  }
  let wait = 0;
  function change({ target }) {
    clearTimeout(wait);
    if (target.name === 'example') {
      now = N.clean(EXAMPLES[target.value]);
      put();
      update();
      return;
    }
    now = N.clean(Object.fromEntries(fields.map((f) => [f, form.elements[f].value])));
    for (const input of form.elements.example) input.checked = input.value === which();
    wait = setTimeout(update, 400);
  }
  form.addEventListener('change', (event) => {
    if (fields.includes(event.target.name)) put(); // a number out of range goes back to the nearest one that works
  });
  function open() {
    now = N.fromHash(location.hash) || N.clean(EXAMPLES.refunds);
    put();
    update();
  }
  start({ open, change, link: () => N.toHash(now) });
  $('again').addEventListener('click', () => draw(true));
  $('note').addEventListener('click', () => {
    const lines = [
      `If our AI starts getting ${now.wrong}% wrong, about ${count(one.harm.usual)} bad ones get out before we stop it (${time(one.hours.usual)}). One time in 20 it is over ${count(one.harm.bad)}.`,
      now.cost && one.catches
        ? `At $${now.cost} each, that is ${money(one.money.usual)}, or ${money(one.money.bad)} on a bad day.`
        : '',
      ...N.changes(now)
        .slice(0, 2)
        .map((c) => `${c.what}: ${Math.round(c.saves * 100)}% less.`),
      location.href.split('#')[0] + N.toHash(now),
    ];
    copy(
      lines.filter(Boolean).join('\n'),
      'Note copied.',
      'Copying is blocked here. The link in your address bar holds the settings.',
    );
  });
  calm.addEventListener('change', () => draw(false));
})();
