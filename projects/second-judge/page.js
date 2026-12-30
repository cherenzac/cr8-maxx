/* The page: the tide brings the judge up to where luck would, then the judge climbs the rest by itself. */
(function () {
  'use strict';
  const J = globalThis.Judge;
  const S = globalThis.JudgeScene;
  const { calm, play, done, ghost } = globalThis.Cr8;
  const $ = (id) => document.getElementById(id);
  const form = $('controls');
  const EXAMPLES = {
    soft: { both: 88, through: 8, away: 2, caught: 2 },
    yes: { both: 90, through: 10, away: 0, caught: 0 },
    keen: { both: 45, through: 5, away: 5, caught: 45 },
  };
  // answers from a shop's help desk, made up for the examples
  const LET = [
    'Says refunds take 3 days. The policy says 10.',
    'Answers in English to a question in Spanish.',
    'Promises a discount nobody offered.',
    'Gives the opening hours of the wrong store.',
    'Says "all done" and never cancels the order.',
    'Tells the customer to call a number that is not ours.',
    'Skips the second of two questions.',
    "Quotes last year's price.",
    'Repeats the question and stops.',
    'Mixes up two orders with the same name.',
  ];
  const TURNED = [
    'Says "I can\'t do that" and explains why. That was right.',
    'Short and correct. It has no greeting.',
    'Asks for the order number before it answers.',
    'Uses a list where the others use a paragraph.',
    'Points to the help page, which has the answer.',
  ];
  const SHOWN = 6;

  let now = J.clean(EXAMPLES.soft);
  let from = 'example'; // or 'pasted' or 'typed'
  let pasted = null;
  let swapped = false;
  const say = (text) => {
    $('said').textContent = text;
  };
  const comma = (v) => v.toLocaleString('en-US');
  const num = (v) => Number(v.toFixed(1)).toLocaleString('en-US');
  const pct = (v) => {
    const p = v * 100;
    return p > 0 && p < 1 ? 'under 1' : p > 99 && p < 100 ? 'over 99' : String(Math.round(p));
  };
  const some = (n, one, many = `${one}s`) => `${comma(n)} ${n === 1 ? one : many}`;
  const signed = (v) => {
    const t = v.toFixed(2);
    return t === '-0.00' ? '0.00' : t;
  };

  // ---- the picture ----
  const label = (id, x, end) =>
    `<g id="${id}">` +
    `<text class="n" x="${x}" text-anchor="${end}" font-size="92" letter-spacing="-3"></text>` +
    `<text class="w" x="${x}" y="38" text-anchor="${end}" font-size="34" style="font-weight:700"></text></g>`;
  $('sheet').innerHTML =
    `<svg viewBox="0 0 ${S.W} ${S.H}" role="img" id="pic">` +
    `<defs></defs>` +
    S.sky +
    S.pole +
    `<g id="judge">` +
    S.judge() +
    `</g>` +
    `<g id="tide">` +
    S.water +
    `</g>` +
    `<g id="life">` +
    S.life +
    `</g>` +
    S.gauge +
    S.marks +
    S.floor +
    label('l-luck', 60, 'start') +
    label('l-agree', 1140, 'end') +
    `</svg>`;
  const el = {
    tide: $('tide'),
    judge: $('judge'),
    life: $('life'),
    room: document.querySelector('#sj-room .room'),
    got: document.querySelector('#sj-room .got'),
    luck: $('l-luck'),
    agree: $('l-agree'),
    back: document.querySelector('#tide .back'),
    front: document.querySelector('#tide .front'),
  };
  const view = { tide: 0, deck: 0, speed: 0 };
  let goal = { luck: 0, agree: 0 };
  let raf = 0;
  let last = 0;
  let began = 0;
  let start = 0;
  let face = '';
  let climbed = false;
  function look(next) {
    if (next !== face) {
      face = next;
      el.judge.querySelector('g').innerHTML = S.bird(next);
    }
  }
  /** A number and its word beside the pole. They sit above a line when there is air there, and under it in the water. */
  function put(node, share, word, under) {
    const y = S.at(share);
    node.setAttribute('transform', `translate(0 ${under ? y + 100 : Math.max(96, y - 58)})`);
    node.setAttribute('fill', under ? '#fff' : '#10202e');
    node.querySelector('.n').textContent = `${Math.round(share * 100)}%`;
    node.querySelector('.w').textContent = word;
  }
  function draw(ms, drift) {
    const top = S.at(view.tide);
    el.tide.setAttribute('transform', `translate(0 ${top.toFixed(1)})`);
    el.judge.setAttribute('transform', `translate(0 ${(S.at(view.deck) + 4).toFixed(1)})`);
    el.life.setAttribute(
      'transform',
      `translate(${(Math.sin(ms / 1400) * 22 * drift).toFixed(1)} ${Math.max(top + 90, S.ZERO - 70).toFixed(1)})`,
    );
    el.life.style.opacity = top < 560 ? 1 : 0;
    el.front.setAttribute('transform', `translate(${(Math.sin(ms / 900) * 40 * drift).toFixed(1)} 0)`);
    el.back.setAttribute(
      'transform',
      `translate(${(Math.cos(ms / 1100) * 40 * drift).toFixed(1)} ${(-6 * drift).toFixed(1)})`,
    );
    const high = S.at(1);
    el.room.setAttribute('y', high);
    el.room.setAttribute('height', Math.max(0, top - high).toFixed(1));
    const got = Math.max(0, view.deck - view.tide);
    el.got.setAttribute('y', S.at(view.tide + got).toFixed(1));
    el.got.setAttribute('height', (got * 100 * 5.2).toFixed(1));
    put(el.luck, view.tide, 'from luck alone', false);
    el.agree.style.opacity = climbed ? 1 : 0;
    put(el.agree, view.deck, 'agreed with you', view.deck < view.tide - 0.02);
  }
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  function rest() {
    climbed = true;
    view.tide = goal.luck;
    view.deck = goal.agree;
    view.speed = 0;
    look(goal.face);
  }
  function frame(ms) {
    if (!began) {
      began = ms;
      last = ms;
    }
    const t = (ms - began) / 1000;
    const dt = Math.min(0.04, (ms - last) / 1000);
    last = ms;
    const RISE = 1.3;
    if (t < RISE) {
      view.tide = start + (goal.luck - start) * ease(t / RISE);
      view.deck = view.tide;
    } // the tide carries the judge
    else {
      view.tide = goal.luck;
      if (t > RISE + 0.35) {
        if (!climbed) {
          climbed = true;
          play(goal.agree > goal.luck ? 'tick' : 'tap');
          look(goal.face);
        }
        view.speed += ((goal.agree - view.deck) * 70 - view.speed * 11) * dt;
        view.deck += view.speed * dt;
      }
    }
    const left = Math.max(0, Math.min(1, (4.2 - t) / 1.2));
    if (left <= 0) {
      rest();
      draw(ms, 0);
      raf = 0;
      return;
    }
    draw(ms, left);
    raf = requestAnimationFrame(frame);
  }
  function show(s, what) {
    goal = {
      luck: s.luck,
      agree: s.agree,
      face: what === 'beyond' || what === 'perfect' ? 'happy' : what === 'unsure' ? 'open' : 'worried',
    };
    $('pic').setAttribute(
      'aria-label',
      s.n
        ? `A pole in the sea, marked from 0 to 100. The tide stands at ${pct(s.luck)}, which is luck. The judge, a pelican, stands at ${pct(s.agree)}.`
        : 'A pole in the sea, with nothing to measure yet.',
    );
    cancelAnimationFrame(raf);
    if (calm.matches) {
      rest();
      draw(0, 0);
      return;
    }
    began = 0;
    start = view.tide;
    climbed = false;
    view.speed = 0;
    look('open');
    raf = requestAnimationFrame(frame);
  }

  // ---- the words ----
  const beyondText = (s) => {
    const v = Math.round(s.beyond * 100);
    return v < 1 && s.beyond > 0 ? 'Under 1%' : `${Math.max(0, v)}%`;
  };
  const spread = (r) =>
    r ? ` With ${some(sum.n, 'case')}, the true number could be anywhere from ${signed(r[0])} to ${signed(r[1])}.` : '';
  let sum = J.sums(now);
  function words() {
    const s = sum;
    const what = J.verdict(now);
    const agreed = `The judge agreed with you on ${pct(s.agree)}% of cases.`;
    $('answer').textContent =
      {
        empty: 'Type some counts, or paste your marks.',
        same: "You and the judge gave every case the same mark, so these cases can't show if it knows good from bad.",
        'one-sided': `You gave every case the same mark, so these cases can't show if the judge knows good from bad.`,
        constant: `${agreed} It gave every case the same mark, so luck alone explains all of it.`,
        none: `${agreed} Luck alone would give ${pct(s.luck)}%, so it did no better than luck.`,
      }[what] || `${agreed} Luck alone would give ${pct(s.luck)}%.`;

    // more than luck
    const room = (1 - s.luck) * 100;
    const won = (s.agree - s.luck) * 100;
    const known = `The usual name for this is Cohen's kappa, written ${s.beyond === null ? '' : signed(s.beyond)}.`;
    $('more-big').textContent =
      what === 'empty' || what === 'same' || what === 'one-sided' ? 'No answer yet' : beyondText(s);
    $('more-says').textContent =
      what === 'empty'
        ? 'It needs marks from both of you.'
        : what === 'same' || what === 'one-sided'
          ? `Every case got a ${s.good ? 'pass' : 'fail'} from you. It takes some of each.`
          : what === 'constant'
            ? 'A judge that always says the same thing agrees by accident. No case here shows that it can tell a good answer from a bad one.'
            : what === 'perfect'
              ? `You never disagreed. ${known} In ${some(s.n, 'case')} that can still hide a judge who disagrees up to ${Math.ceil(J.share(0, s.n)[1] * 100)} times in 100.`
              : s.beyond <= 0
                ? `Luck leaves ${num(room)} points to win, and the judge won none of them. ${known}${spread(J.range(now))}`
                : `Luck leaves ${num(room)} points to win, and the judge won ${num(won)} of them. ${known}${spread(J.range(now))}${what === 'unsure' ? ' So even this could be luck.' : ''}`;

    // what gets through
    const [lo, hi] = J.share(s.through, s.bad) || [0, 0];
    $('miss-big').textContent = s.bad ? `${comma(s.through)} of ${comma(s.bad)}` : "Can't tell";
    $('miss-says').textContent = !s.n
      ? 'It needs marks from both of you.'
      : !s.bad
        ? 'You passed every case, so there was nothing for the judge to stop.'
        : `You failed ${some(s.bad, 'case')}, and the judge passed ${s.through === s.bad ? (s.bad === 1 ? 'it' : 'all of them') : s.through ? `${comma(s.through)} of them` : 'none of them'}. From ${some(s.bad, 'bad case')}, the true share could be anywhere from ${Math.round(lo * 100)}% to ${Math.round(hi * 100)}%.${s.good ? ` It also failed ${s.away ? comma(s.away) : 'none'} of the ${comma(s.good)} you passed.` : ''}`;

    // the score on the wall
    $('score-big').textContent = s.n ? `${pct(s.its)}%` : 'None yet';
    const gap = Math.round(s.its * 100) - Math.round(s.yours * 100);
    $('score-says').textContent = !s.n
      ? 'It needs marks from both of you.'
      : `That is the share it passed, and the score you would see if it marked alone. You passed ${pct(s.yours)}%.${gap ? ` The judge's marks make your product look ${gap > 0 ? 'better' : 'worse'} than yours do.` : s.through + s.away ? ' The two match here only because its mistakes go both ways.' : ''}`;

    // what to do
    const wrong = s.through + s.away;
    const steps = [];
    if (!s.n) steps.push("Mark 50 cases yourself, without looking at the judge's marks.", 'Paste both columns here.');
    else {
      if (wrong)
        steps.push(
          `Read the ${wrong === 1 ? 'case' : `${comma(wrong)} cases`} where you disagree${s.through && s.away ? ', and start with what it let through' : ''}. Decide who was right each time.`,
        );
      if (!s.bad) steps.push('Add cases that you would fail. Without them, nothing shows what the judge lets through.');
      else if (!s.good)
        steps.push('Add cases that you would pass. Without them, nothing shows what the judge turns away.');
      else if (s.bad < 30)
        steps.push(
          `Add more bad cases. You have ${comma(s.bad)}, so each one moves the share it lets through by ${Math.round(100 / s.bad)} points.`,
        );
      if (what === 'constant')
        steps.push(
          `Change the judge's instructions. Say what a ${s.its ? 'fail' : 'pass'} looks like, with an example.`,
        );
      steps.push(
        'Ask another person to mark the same cases. If the two of you disagree too, agree on the rule before you blame the judge.',
      );
      if (wrong) steps.push("When you change the judge, test it on cases it hasn't seen.");
    }
    $('next').replaceChildren(
      ...steps.map((text) => Object.assign(document.createElement('li'), { textContent: text })),
    );
    return what;
  }

  // ---- the cases to read ----
  function list() {
    const s = sum;
    const take = (kind) =>
      from === 'pasted'
        ? pasted.cases
            .filter((c) => (swapped ? J.SWAP[c.kind] : c.kind) === kind)
            .map((c) => ({ text: c.text || `Line ${c.line}`, at: c.text ? `Line ${c.line}` : '' }))
        : from === 'example'
          ? (kind === 'through' ? LET : TURNED).slice(0, s[kind]).map((text) => ({ text, at: '' }))
          : [];
    const piles = [
      ['through', 'It let these through', 'You failed them, and the judge passed them.'],
      ['away', 'It turned these away', 'You passed them, and the judge failed them.'],
    ].filter(([kind]) => s[kind]);
    $('first-says').textContent = !s.n
      ? 'Cases where you disagree will be listed here.'
      : !piles.length
        ? 'You agreed on every case, so there is nothing to read here.'
        : from === 'typed'
          ? 'Paste your marks to see which cases these are.'
          : from === 'example'
            ? 'These answers are made up for the example. Paste your marks to see your own.'
            : 'The judge and you gave these cases different marks.';
    $('piles').replaceChildren(
      ...piles.map(([kind, title, why]) => {
        const items = take(kind);
        const box = document.createElement('div');
        box.className = 'pile';
        const h = document.createElement('h3');
        h.append(Object.assign(document.createElement('b'), { textContent: comma(s[kind]) }), title);
        const ul = document.createElement('ul');
        const fill = (n) =>
          ul.replaceChildren(
            ...items.slice(0, n).map((c) => {
              const li = document.createElement('li');
              li.append(c.text);
              if (c.at) li.append(Object.assign(document.createElement('span'), { textContent: c.at }));
              return li;
            }),
          );
        fill(SHOWN);
        box.append(h, Object.assign(document.createElement('p'), { className: 'soft', textContent: why }), ul);
        if (items.length > SHOWN) {
          const more = Object.assign(document.createElement('button'), {
            type: 'button',
            className: 'button plain',
            textContent: `Show all ${comma(items.length)}`,
          });
          more.addEventListener('click', () => {
            fill(items.length);
            ul.children[SHOWN].tabIndex = -1;
            ul.children[SHOWN].focus();
            more.remove();
          });
          box.append(more);
        }
        return box;
      }),
    );
  }

  // ---- the form ----
  const box = (name) => form.elements[name];
  let wait = 0;
  function update(counts, { slow = false, keep = true } = {}) {
    now = J.clean(counts);
    sum = J.sums(now);
    say('');
    for (const key of J.KEYS) if (document.activeElement !== box(key)) box(key).value = now[key];
    const what = words();
    list();
    if (keep) history.replaceState(null, '', J.toHash(now));
    clearTimeout(wait);
    if (slow) wait = setTimeout(show, 350, sum, what);
    else show(sum, what);
  }
  const pick = (name) =>
    document.querySelectorAll('[name=example]').forEach((r) => {
      r.checked = r.value === name;
    });
  const HELP = $('marks-says').textContent;
  function read() {
    const got = J.parse($('marks').value);
    if (!got.n) {
      const blank = !$('marks').value.trim();
      $('marks-says').textContent = blank ? HELP : 'No line here ends in two marks, like "pass, fail".';
      pasted = null;
      from = blank ? 'example' : 'typed';
      pick(blank ? 'soft' : '');
      update(blank ? EXAMPLES.soft : {}, { slow: true });
      return;
    }
    const lines = got.skipped.length;
    $('marks-says').textContent =
      `Read ${some(got.n, 'case')}.${got.head ? ' Took the first line as headings.' : ''}${lines ? ` Skipped ${some(lines, 'line')} with a mark missing: ${got.skipped.slice(0, 5).join(', ')}${lines > 5 ? ' and more' : ''}.` : ''}${got.over ? ` It reads the first ${comma(J.MOST)} only.` : ''}`;
    pasted = got;
    from = 'pasted';
    pick('');
    update(swapped ? J.swap(got) : got, { slow: true });
  }
  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('input', (event) => {
    const { name, id, value } = event.target;
    if (name === 'example') {
      from = 'example';
      pasted = null;
      $('marks').value = '';
      gray.tell();
      $('marks-says').textContent = HELP;
      update(EXAMPLES[value]);
      return;
    }
    if (id === 'marks') {
      read();
      return;
    }
    if (J.KEYS.includes(name)) {
      from = 'typed';
      pasted = null;
      pick('');
      if ($('marks').value.trim())
        $('marks-says').textContent = 'You changed the counts by hand, so these lines are not in use.';
      update(Object.fromEntries(J.KEYS.map((k) => [k, box(k).value])), { slow: true });
    }
  });
  form.addEventListener('change', () => {
    for (const key of J.KEYS) box(key).value = now[key];
  });
  $('swap').addEventListener('click', () => {
    swapped = !swapped;
    $('swap').textContent = swapped ? 'Your marks come first' : "The judge's marks come first";
    document.querySelector('label[for=marks]').textContent =
      `One case on each line: the case, ${swapped ? "the judge's mark, your mark" : "your mark, the judge's mark"}`;
    if (pasted) read();
  });
  $('open-paste').addEventListener('click', () => {
    $('paste').open = true;
    $('marks').focus({ preventScroll: true });
    document.querySelector('#paste .field').scrollIntoView({
      block: matchMedia('(max-width:900px)').matches ? 'start' : 'center',
      behavior: calm.matches ? 'auto' : 'smooth',
    });
  });
  $('note').addEventListener('click', async () => {
    const s = sum;
    if (!s.n) {
      say('There is nothing to copy yet.');
      return;
    }
    const text = [
      $('answer').textContent,
      s.beyond === null || !s.good || !s.bad
        ? ''
        : `Agreement beyond luck (Cohen's kappa): ${signed(s.beyond)}, from ${some(s.n, 'case')}.`,
      s.bad
        ? `It passed ${comma(s.through)} of the ${some(s.bad, 'case')} we failed${s.good ? `, and failed ${comma(s.away)} of the ${comma(s.good)} we passed` : ''}.`
        : '',
      `Marking alone, it would report ${pct(s.its)}% passed. We passed ${pct(s.yours)}%.`,
      location.href.split('#')[0] + J.toHash(now),
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      say('Note copied.');
      done();
    } catch {
      say('Copying is blocked here. The link in your address bar holds the counts.');
    }
  });
  function open() {
    const link = J.fromHash(location.hash);
    const name = Object.keys(EXAMPLES).find((k) => !link || J.toHash(EXAMPLES[k]) === J.toHash(link));
    from = name ? 'example' : 'typed';
    pasted = null;
    pick(name || '');
    update(link || EXAMPLES.soft, { keep: false });
  }
  addEventListener('hashchange', open);
  calm.addEventListener('change', () => show(sum, J.verdict(now)));
  const gray = ghost($('marks'), [
    'Ticket 41, pass, pass\nTicket 42, fail, pass\nTicket 43, pass, pass\nTicket 44, fail, fail\nTicket 45, pass, fail\nTicket 46, pass, pass',
    'Refund answer, pass, pass\nAngry customer, fail, pass\nPrice question, pass, pass\nLate order, fail, fail\nWrong size, pass, pass\nTwo questions at once, fail, pass',
    'Contract summary, pass, pass\nBoard memo, fail, pass\nRisk report, fail, fail\nBudget note, pass, pass\nVendor letter, pass, pass\nAudit reply, fail, pass',
  ]);
  open();
})();
