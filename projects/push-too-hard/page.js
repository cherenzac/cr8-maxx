/* The page: scores in the box, the hill and the kite above them, and the answers to read first. */
(function () {
  'use strict';
  const P = globalThis.Push;
  const S = globalThis.PushScene;
  const { calm, play } = globalThis.Cr8;
  const { $, make, copy, start } = globalThis.Tool;
  const form = $('controls');

  const EXAMPLES = globalThis.PushExamples;

  const show = (v) => String(Number(v.toFixed(2)));
  const write = (text, x, y, size, fill, end = 'middle') =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${end}">${text}</text>`;

  let answers = [];
  let result = null;
  let worst = [];

  // ---- the picture ----
  let raf = 0;
  function draw(animate) {
    cancelAnimationFrame(raf);
    const { points, peak, verdict } = result;
    if (!points.length) {
      $('sheet').innerHTML = `<svg viewBox="0 0 ${S.W} ${S.H}" aria-hidden="true">${S.sky}</svg>`;
      return;
    }
    const best = { judge: Math.max(...answers.map((a) => a.judge)), yours: Math.max(...answers.map((a) => a.yours)) };
    const at = S.places(points, best);
    const last = at.at(-1);
    const top = at[points.indexOf(peak)];
    const marks = at
      .filter((_, i) => at.length < 9 || i % 2 === 0 || i === at.length - 1)
      .map((p) => write(p.n === 1 ? '1' : p.n, p.x, 778, 28, '#fff'))
      .join('');
    $('sheet').innerHTML =
      `<svg viewBox="0 0 ${S.W} ${S.H}" role="img" aria-label="${P.say(result)}">` +
      `<defs><clipPath id="pt-clip"><rect id="pt-window" width="${S.W}" height="${S.H}"/></clipPath></defs>` +
      S.sky +
      `<g clip-path="url(#pt-clip)">${S.hill(at)}${S.trail(at)}</g>` +
      `<g id="pt-flag">${verdict === 'falls' ? S.flag(top.x, top.yours) : ''}</g>` +
      `<g id="pt-kite" transform="translate(${last.x} ${last.judge})">${S.kite}</g>` +
      write("The judge's score", 60, 66, 34, '#b3390f', 'start') +
      write('Your score', 60, at[0].yours + 74, 34, '#fff', 'start') +
      write('Keep the best of', 60, 740, 26, '#fff', 'start') +
      marks +
      `</svg>`;
    if (!animate || calm.matches) return;
    const [view, kite, flag] = ['pt-window', 'pt-kite', 'pt-flag'].map($);
    let began = 0;
    const frame = (ms) => {
      began = began || ms;
      const t = Math.min(1, (ms - began) / 2200);
      const x = S.LEFT + (last.x - S.LEFT) * (1 - (1 - t) ** 2);
      const k = Math.max(
        1,
        at.findIndex((p) => p.x >= x - 0.01),
      );
      const [a, b] = [at[k - 1], at[k]];
      const y = a.judge + ((b.judge - a.judge) * (x - a.x)) / (b.x - a.x);
      view.setAttribute('width', t < 1 ? x + 4 : S.W);
      kite.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.sin(ms / 260) * 7 * (1 - t)})`);
      flag.style.opacity = x >= top.x ? 1 : 0;
      if (t < 1) raf = requestAnimationFrame(frame);
      else play('tick');
    };
    raf = requestAnimationFrame(frame);
  }

  // ---- the words ----
  function words() {
    const { points, peak, last, verdict, drops } = result;
    $('answer').textContent =
      {
        falls: `Stop at best of ${peak?.n}. Past it, you get worse answers with better scores.`,
        climbs: `This judge holds up to best of ${last?.n}.`,
        stalls: 'Pushing on this judge buys nothing you can be sure of.',
      }[verdict] || P.say(result);
    $('work').hidden = !points.length;
    if (!points.length) return;
    $('peak-big').textContent =
      verdict === 'climbs' ? `${last.n} or more` : verdict === 'stalls' ? "Can't tell" : `Best of ${peak.n}`;
    $('peak-says').textContent =
      verdict === 'falls'
        ? `Your score is ${show(peak.yours)} there, and ${show(points[0].yours)} for an answer picked blindly. In ${Math.round(drops * 1000).toLocaleString('en-US')} of 1,000 redraws of your answers it was lower again by best of ${last.n}.`
        : verdict === 'climbs'
          ? `Your score goes from ${show(points[0].yours)} to ${show(last.yours)}, and it is still going up where your answers run out.`
          : `Your score goes from ${show(points[0].yours)} to ${show(last.yours)} at best of ${last.n}. With ${answers.length} answers that could be luck.`;
    $('gap-big').textContent = `${show(points[0].judge)} to ${show(last.judge)}`;
    $('gap-says').textContent =
      `That is what the judge reports from one answer to best of ${last.n}. If you only watch this number, everything looks fine.`;
    $('table').replaceChildren(
      ...points.map((p) =>
        make(
          'tr',
          { className: verdict === 'falls' && p === peak ? 'is-best' : '' },
          make('td', { textContent: p.n }),
          make('td', { textContent: show(p.judge) }),
          make('td', { textContent: show(p.yours) }),
          make('td', { textContent: `${show(p.low)} to ${show(p.high)}` }),
        ),
      ),
    );
    $('first-says').textContent = worst.length
      ? 'The judge puts these far higher than you do. What they share is what it can be talked into.'
      : 'No answer stands out. You and the judge put them in much the same order.';
    $('first').replaceChildren(
      ...worst.map((a) =>
        make(
          'li',
          {},
          make('span', { textContent: a.name }),
          make('b', { textContent: `Judge ${show(a.judge)}, you ${show(a.yours)}` }),
        ),
      ),
    );
  }

  // ---- the form ----
  function update(animate = true) {
    const got = P.read(form.elements.scores.value);
    answers = got.answers;
    result = P.push(answers);
    worst = result.points.length ? P.fooled(answers) : [];
    $('read').textContent = answers.length
      ? `Read ${answers.length} answers.${got.skipped.length ? ` Skipped lines without two scores: ${got.skipped.slice(0, 5).join(', ')}.` : ''}`
      : "One answer on each line. The last two columns are the judge's score and yours. Any scale works, and so do pass and fail.";
    words();
    draw(animate);
  }
  let wait = 0;
  function change({ target }) {
    clearTimeout(wait);
    if (target.name === 'example') {
      form.elements.scores.value = EXAMPLES[target.value];
      update();
      return;
    }
    for (const input of form.elements.example) input.checked = EXAMPLES[input.value] === target.value;
    wait = setTimeout(update, 400);
  }
  const key = () => Object.keys(EXAMPLES).find((k) => EXAMPLES[k] === form.elements.scores.value);
  function open() {
    const from = new URLSearchParams(location.hash.slice(1)).get('example');
    const name = from in EXAMPLES ? from : 'long';
    form.elements.scores.value = EXAMPLES[name];
    for (const input of form.elements.example) input.checked = input.value === name;
    update();
  }
  // Scores stay in the browser. Only the name of an example goes in the address.
  start({ open, change, link: () => (key() ? `#example=${key()}` : location.pathname) });
  $('paste').addEventListener('click', () => {
    const box = form.elements.scores;
    box.value = '';
    box.dispatchEvent(new Event('input', { bubbles: true }));
    box.focus();
  });
  $('note').addEventListener('click', () => {
    if (!result.points.length) return;
    const rows = result.points.map((p) => `best of ${p.n}: judge ${show(p.judge)}, us ${show(p.yours)}`);
    copy(
      [P.say(result), `From ${answers.length} answers.`, ...rows].join('\n'),
      'Note copied.',
      'Copying is blocked here.',
    );
  });
  calm.addEventListener('change', () => draw(false));
})();
