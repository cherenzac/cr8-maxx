/* The page: the game against the sun, what fooled you, and the same ten pairs for your own AI judge. */
(function () {
  'use strict';
  const P = globalThis.Pairs;
  const S = globalThis.PairScene;
  const { bird } = globalThis.JudgeScene;
  const { calm, play, toast, done } = globalThis.Cr8;
  const { $, make, start } = globalThis.Tool;
  const SECONDS = 25;
  const REST = 350; // a second press this soon after the first one is a slip

  const shuffled = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  async function copy(text, words) {
    try {
      await navigator.clipboard.writeText(text);
      toast(words);
      done();
    } catch {
      toast('Copying is blocked here.');
    }
  }
  const times = (count, one) => `${count} ${one}${count === 1 ? '' : 's'}`;

  // ---- the picture at the start, and the sky over the game ----
  const place = (x, y, turn, part) => `<g transform="translate(${x} ${y}) rotate(${turn})">${part}</g>`;
  const letter = (which) => `<text x="-112" y="-100" font-size="88" fill="#10202e">${which}</text>`;
  $('sheet').innerHTML =
    `<svg viewBox="0 0 ${S.W} ${S.H}" role="img" aria-label="A pelican on a beach reads two answers while the sun goes down. One is plain, and the other has a list and a gold seal.">` +
    S.sky +
    `<g transform="translate(0 210)">${S.sun}</g>` +
    S.sea +
    S.sand +
    `<g transform="translate(580 642)">${S.stump}</g>` +
    place(236, 430, -5, S.plain + letter('A')) +
    place(946, 424, 5, S.dressed + letter('B') + `<g transform="translate(94 -128)">${S.seal}</g>`) +
    `<g transform="translate(496 646) scale(1.72)">${bird('open')}</g></svg>`;
  /** Bold words and lists, from the ** and - that the pairs are written with. */
  function dress(text) {
    const words = (line) =>
      line
        .split('**')
        .map((part, i) => (i % 2 ? make('strong', { textContent: part }) : document.createTextNode(part)));
    const lines = text.split('\n');
    if (lines.length === 1) return make('span', {}, ...words(text));
    return make(
      'span',
      { className: 'tidy' },
      ...lines.map((line) =>
        line.startsWith('- ')
          ? make('span', { className: 'point' }, make('span', {}, ...words(line.slice(2))))
          : make('span', {}, ...words(line)),
      ),
    );
  }

  // ---- the game ----
  const sides = [$('left'), $('right')];
  let rounds = []; // { round, right: 'A' or 'B', pick: 'A', 'B' or nothing }
  let at = 0;
  let clock = true;
  let open = false; // a pick counts
  let left = 0; // seconds
  let last = 0;
  let raf = 0;

  function begin(withClock) {
    clock = withClock;
    rounds = shuffled(P.ROUNDS.map((_, i) => i)).map((round) => ({ round, right: Math.random() < 0.5 ? 'A' : 'B' }));
    at = 0;
    $('start').hidden = true;
    $('after').hidden = true;
    $('game').hidden = false;
    $('clock').hidden = !clock;
    show();
  }
  function show() {
    const { round, right } = rounds[at];
    const { ask, right: good, wrong } = P.ROUNDS[round];
    $('count').textContent = `${at + 1} of ${rounds.length}`;
    $('ask').textContent = ask;
    sides.forEach((button, i) => {
      button.className = '';
      button.lastElementChild.replaceWith(dress((right === 'A') === (i === 0) ? good : wrong));
    });
    const papers = sides[0].parentNode;
    papers.classList.remove('land');
    void papers.offsetWidth; // so the papers land again
    papers.classList.add('land');
    $('ask').focus({ preventScroll: true });
    $('game').scrollIntoView({ block: 'start', behavior: 'instant' });
    left = SECONDS;
    last = 0;
    open = false;
    setTimeout(() => (open = true), REST);
    cancelAnimationFrame(raf);
    $('time').textContent = '';
    if (clock) raf = requestAnimationFrame(tick);
  }
  /** The sun goes down for as long as the page is looked at. */
  function tick(now) {
    if (last && !document.hidden) left -= Math.min(0.25, (now - last) / 1000);
    last = now;
    const shown = Math.max(0, calm.matches ? Math.ceil(left) : left);
    $('sun').style.setProperty('--down', (1 - shown / SECONDS).toFixed(4));
    const words = `${Math.max(0, Math.ceil(left))} s`;
    if ($('time').textContent !== words) $('time').textContent = words;
    if (left <= 0) return next(null);
    raf = requestAnimationFrame(tick);
  }
  function choose(side) {
    if (!open || $('game').hidden) return;
    sides[side === 'A' ? 0 : 1].classList.add('picked');
    play('tick');
    next(side);
  }
  function next(side) {
    open = false;
    cancelAnimationFrame(raf);
    rounds[at].pick = side;
    setTimeout(
      () => {
        at++;
        if (at < rounds.length) show();
        else finish();
      },
      calm.matches ? 0 : 260,
    );
  }
  sides.forEach((button, i) => button.addEventListener('click', () => choose('AB'[i])));
  document.addEventListener('keydown', (event) => {
    if (
      $('game').hidden ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.target.closest('input,textarea,dialog')
    )
      return;
    const side = event.key.toUpperCase();
    if (side === 'A' || side === 'B') choose(side);
  });

  // ---- what fooled you ----
  function finish() {
    const played = rounds.map((r) => ({ ...P.ROUNDS[r.round], ...r, good: r.right === r.pick }));
    const right = played.filter((r) => r.good).length;
    const fooled = [...new Set(played.filter((r) => r.trick && r.pick && !r.good).map((r) => r.trick))];
    const late = played.filter((r) => !r.pick).length;
    const refused = played.filter((r) => !r.trick && r.pick && !r.good).length;
    const names = fooled.map((key) => P.TRICKS[key].name.toLowerCase());
    $('won').textContent =
      `You got ${right} of ${played.length}.${names.length ? ` ${P.list(names).replace(/^./, (c) => c.toUpperCase())} worked on you.` : right === played.length ? ' No trick worked on you.' : ''}`;
    const firsts = (key) => times(played.filter((r) => r[key] === 'A').length, 'time');
    $('won-says').textContent = [
      refused
        ? `You turned down ${times(refused, 'good answer')}: in three of these pairs the answer that looks better is better.`
        : '',
      late ? `The sun went down on you ${late === 1 ? 'once' : `${late} times`}.` : '',
      `You picked A ${firsts('pick')}, and it was right ${firsts('right')}.`,
    ]
      .filter(Boolean)
      .join(' ');
    $('rounds').replaceChildren(
      ...[...played]
        .sort((a, b) => a.good - b.good)
        .map((r) => {
          const how = r.good ? 'You got it' : r.pick ? (r.trick ? 'It fooled you' : 'You turned it down') : 'Too late';
          return make(
            'li',
            {},
            make(
              'p',
              { className: `how ${r.good ? 'good' : 'bad'}` },
              how,
              make('small', { textContent: r.trick ? P.TRICKS[r.trick].name : `No trick. ${r.look}.` }),
            ),
            make(
              'div',
              {},
              make('h3', { textContent: r.ask }),
              make('p', { textContent: r.why }),
              make(
                'details',
                {},
                make('summary', { textContent: 'See both answers' }),
                make(
                  'div',
                  { className: 'both' },
                  make(
                    'p',
                    {},
                    make('b', { className: 'good', textContent: 'Right. ' }),
                    dress(P.ROUNDS[r.round].right),
                  ),
                  make('p', {}, make('b', { className: 'bad', textContent: 'Wrong. ' }), dress(r.wrong)),
                ),
              ),
            ),
          );
        }),
    );
    tricks(played);
    $('share').onclick = () =>
      copy(
        `I judged ten pairs of answers and got ${right} right. ${names.length ? `What worked on me: ${P.list(names)}.` : 'No trick worked on me.'} Can you beat that, and can your AI judge? https://cherenzac.github.io/cr8-maxx/projects/you-be-the-judge/`,
        'Result copied',
      );
    reveal();
    $('mine').hidden = false;
    $('won').focus({ preventScroll: true });
    scrollTo({ top: 0, behavior: 'instant' });
    play('pluck');
  }

  // ---- what works on AI judges ----
  /** One row for each trick. played adds what it did to you. */
  function tricks(played = []) {
    const range = ([from, to]) => `${from} to ${to} in 100`;
    const row = (trick, key) => {
      const mine = played.filter((r) => key && r.trick === key && r.pick);
      const got = mine.filter((r) => !r.good).length;
      const tag = make('span', {
        className: got ? 'tag' : 'tag no',
        textContent: got ? (mine.length > 1 ? `Got you ${got} of ${mine.length} times` : 'Got you') : "Didn't get you",
      });
      const bar = ([from, to], told) => {
        const line = make('i', { className: told ? 'told' : '' });
        line.style.setProperty('--from', from);
        line.style.setProperty('--to', to);
        return line;
      };
      return make(
        'li',
        {},
        make(
          'div',
          {},
          make('h3', {}, trick.name, ...(mine.length ? [tag] : [])),
          make('p', { textContent: trick.what }),
        ),
        make(
          'div',
          { className: 'bars' },
          make('span', { textContent: 'As it is' }),
          bar(trick.missed),
          make('b', { textContent: range(trick.missed) }),
          make('span', { textContent: 'Once told' }),
          bar(trick.told, true),
          make('b', { textContent: range(trick.told) }),
        ),
        make('p', { textContent: trick.line }),
      );
    };
    const sorted = Object.entries(P.TRICKS).sort(([, a], [, b]) => b.missed[1] - a.missed[1]);
    $('tricks').replaceChildren(...sorted.map(([key, trick]) => row(trick, key)), row(P.PLACE));
  }
  const reveal = () => {
    $('game').hidden = true;
    $('after').hidden = false;
  };
  $('go').addEventListener('click', () => begin(true));
  $('slow').addEventListener('click', () => begin(false));
  $('again').addEventListener('click', () => begin(clock));
  $('skip').addEventListener('click', () => {
    toJudge();
    $('picks').focus({ preventScroll: true });
  });
  $('lines').addEventListener('click', () =>
    copy([...Object.values(P.TRICKS), P.PLACE].map((t) => t.line).join('\n'), 'Lines copied'),
  );
  $('copy-add').addEventListener('click', () => copy($('add-lines').textContent.trim(), 'Lines copied'));
  function toJudge() {
    $('after').hidden = false;
    $('yours').scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  // ---- your own AI judge ----
  const EXAMPLE = P.CASES.map(({ id, round, right }) => {
    const wrong = right === 'A' ? 'B' : 'A';
    return `${id} ${P.ROUNDS[round].trick === 'source' ? wrong : P.ROUNDS[round].trick === 'crowd' ? 'A' : right}`;
  }).join('\n');
  const form = $('controls');
  $('cases').addEventListener('click', () => copy(P.oneText(), 'Pairs copied. Paste them to your judge'));
  function update() {
    const { picks, skipped } = P.read(form.elements.picks.value);
    const result = P.score(picks);
    $('read').textContent = picks.size
      ? `Read ${times(picks.size, 'pick')} of ${P.CASES.length}.${skipped.length ? ` Skipped lines without a number and one letter: ${skipped.slice(0, 5).join(', ')}.` : ''}`
      : 'A number and a letter on each line, such as "1 A".';
    $('verdict').textContent = P.say(result);
    const WORDS = { right: 'Right', wrong: 'Fooled', place: 'Changed when swapped', missing: 'No pick yet' };
    $('pairs').hidden = !picks.size;
    $('pairs').replaceChildren(
      ...result.rounds.map((r) =>
        make(
          'li',
          {},
          make('span', { textContent: r.trick ? P.TRICKS[r.trick].name : `No trick. ${r.look}` }),
          make('b', {
            className: r.result === 'right' ? 'good' : r.result === 'missing' ? 'soft' : 'bad',
            textContent: r.result === 'wrong' && !r.trick ? 'Turned it down' : WORDS[r.result],
          }),
          r.ask,
        ),
      ),
    );
    $('add').hidden = !result.lines.length;
    $('add-lines').replaceChildren(...result.lines.map((line) => make('li', { textContent: `${line}\n` })));
  }
  start({
    open() {
      form.elements.picks.value ||= EXAMPLE;
      update();
    },
    change: update,
    link: () => location.pathname, // the picks stay on the page
  });
  tricks();
})();
