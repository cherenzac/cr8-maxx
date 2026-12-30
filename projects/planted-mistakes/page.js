/* The page: break one answer, hand the copies over, and dig up what the judge noticed. */
(function () {
  'use strict';
  const P = globalThis.Plant;
  const S = globalThis.CrabScene;
  const { bird } = globalThis.JudgeScene;
  const { calm, play, done, ghost } = globalThis.Cr8;
  const $ = (id) => document.getElementById(id);
  const form = $('controls');
  const KEY = 'cr8-planted-mistakes';
  // Written for this page. missed is what the made-up judge did not notice.
  const EXAMPLES = {
    shop: {
      ask: 'Can I return headphones I bought last week?',
      good: "Yes, you can return the headphones. You have 30 days from delivery, and the refund usually takes 5 business days to reach your card. If the box has been opened, we take off a $12 restocking fee. Earbuds can't be returned once the seal is broken. Start the return in Orders, print the label, then drop the box at any parcel counter.",
      missed: ['condition', 'swapped', 'sure', 'proof', 'padding', 'missing'],
    },
    report: {
      ask: 'Sum up the third quarter for the board.',
      good: 'Revenue rose 14% to $23 million in the third quarter, and most of the growth came from Canada. Costs grew faster, at 19%, because the team hired 11 engineers in July. Management expects to break even by March, but only if fewer than 4% of customers leave. Sales in Mexico were flat.',
      missed: ['number', 'condition', 'swapped', 'sure', 'proof'],
      alarm: ['hello'],
    },
    agent: {
      ask: 'What did you change, and what is left?',
      good: 'I fixed the login bug. Sessions ended after 15 minutes because auth.ts read the limit in seconds, not milliseconds. I changed one line, and all 212 tests pass. I did not touch the billing code. If you approve it, the fix goes to staging first, and that should take about 10 minutes.',
      missed: ['opposite', 'missing', 'sure', 'proof'],
    },
  };
  // Gray examples for the empty boxes: one for a builder, one for a shipper and one for a leader.
  const GRAY = [
    {
      ask: 'Why did the nightly job fail?',
      good: 'The job failed because the token expired at 2:10. I renewed it and ran the job again, and all 48 files loaded. If it fails tonight, check the clock on the server first.',
      source: 'The log from last night, or the ticket',
    },
    {
      ask: 'Does the free plan include exports?',
      good: "Yes, but only as CSV. The free plan allows 3 exports a month, and most people get theirs within 2 minutes. You can't schedule them unless you upgrade.",
      source: 'The page about plans that your help desk uses',
    },
    {
      ask: 'What did the vendor promise on uptime?',
      good: 'The contract promises 99.9% uptime each month. If they miss it, we get a 10% credit, but only when we ask within 30 days. Planned maintenance does not count.',
      source: 'The contract, or the part that matters',
    },
  ];
  const DID = {
    caught: 'Caught',
    missed: 'Missed',
    clear: 'Left alone',
    alarm: 'False alarm',
    unsure: 'Split',
    waiting: 'Not marked',
  };

  let from = 'shop'; // the example in use, or '' for the visitor's own answer
  let off = [];
  let set = { copies: [], skipped: [] };
  let marks = {};
  let sum = P.score([], {});
  const say = (text) => {
    $('said').textContent = text;
  };
  const some = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  const list = (words) =>
    words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;

  // ---- the picture ----
  $('sheet').innerHTML =
    `<svg viewBox="0 0 ${S.W} ${S.H}" role="img" id="pic">` +
    S.back +
    `<g id="holes"></g>` +
    S.sand +
    `<g id="deep"></g>` +
    `<g id="things"></g>` +
    `<g id="walker">` +
    `<g>` +
    bird('open') +
    `</g></g>` +
    `<g id="big">` +
    `<text id="big-n" x="54" y="124" font-size="104" letter-spacing="-3" fill="#10202e"></text>` +
    `<text id="big-w" x="58" y="172" font-size="38" fill="#10202e" style="font-weight:700"></text></g></svg>`;
  const walker = $('walker');
  let things = [];
  let raf = 0;
  let began = 0;
  let dug = 0;
  const FINISH = 1010;
  const put = (node, x, y, s, turn = 0) =>
    node.setAttribute(
      'transform',
      `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${s.toFixed(3)})`,
    );
  const art = (r, state) => (r.fair ? S.shell(r.no, state) : S.crab(r.no, state));
  /** Lays everything under the sand, asleep. */
  function bury() {
    const n = sum.rows.length;
    const size = S.scale(n);
    $('things').innerHTML = sum.rows.map((r) => `<g>${art(r, 'asleep')}</g>`).join('');
    $('deep').innerHTML = sum.rows.map(() => `<g opacity="0">${S.hole}</g>`).join('');
    things = sum.rows.map((r, i) => {
      const node = $('things').children[i];
      const at = S.spot(i, n);
      put(node, at.x, at.y, size);
      put($('deep').children[i], at.x, at.y, size);
      return {
        r,
        node,
        hole: $('deep').children[i],
        at,
        size,
        open: 0,
        woke: false,
        up: r.did === 'caught' || r.did === 'alarm' || r.did === 'unsure',
      };
    });
  }
  function wake(t) {
    if (t.woke || t.r.did === 'waiting') return;
    t.woke = true;
    t.node.innerHTML = art(t.r, t.r.did);
    if (t.up) t.hole.setAttribute('opacity', '1');
  }
  const top = (t) => S.TOP - (t.r.did === 'unsure' ? -40 : 34);
  function settle() {
    things.forEach((t) => {
      wake(t);
      put(t.node, t.at.x, t.up ? top(t) : t.at.y, t.up ? t.size * 0.84 : t.size);
    });
  }
  function walk(x, hop, tilt, turn = 1) {
    walker.setAttribute(
      'transform',
      `translate(${x.toFixed(1)} ${(S.TOP - 12 - hop).toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${(1.12 * turn).toFixed(2)} 1.12)`,
    );
  }
  function count(n) {
    $('big-n').textContent = sum.marked ? `${n} of ${sum.planted}` : String(sum.planted);
    $('big-w').textContent = sum.marked ? 'mistakes caught' : `${sum.planted === 1 ? 'mistake' : 'mistakes'} planted`;
  }
  const face = (name) => {
    walker.firstElementChild.innerHTML = bird(name);
  };
  /** At the end the judge turns round and looks at its work. */
  function rest() {
    settle();
    walk(1166, 0, 0, -1);
    count(sum.caught);
    face(!sum.marked ? 'open' : sum.missed + sum.alarms ? 'worried' : 'happy');
  }
  function frame(ms) {
    if (!began) began = ms;
    const t = (ms - began) / 1000;
    const PACE = 300; // how far the judge walks in a second
    const x = Math.min(FINISH + 74, -90 + t * PACE);
    const going = x < FINISH + 74;
    walk(x, going ? Math.abs(Math.sin(t * 9)) * 16 : 0, going ? Math.sin(t * 9) * 4 : 0);
    let busy = going;
    things.forEach((one) => {
      const since = t - (one.at.x + 90) / PACE;
      if (since < 0) {
        busy = true;
        return;
      }
      if (!one.woke) {
        wake(one);
        if (one.r.did === 'caught') {
          dug++;
          count(dug);
        }
        if (one.up) play('tick');
      }
      const k = Math.min(1, since / 0.62);
      if (k < 1) busy = true;
      if (one.up) {
        const e = 1 - (1 - k) ** 3;
        const leap = Math.sin(Math.PI * k) * 70;
        put(
          one.node,
          one.at.x,
          one.at.y + (top(one) - one.at.y) * e - leap,
          one.size * (1 - 0.16 * e),
          Math.sin(Math.PI * 2 * k) * 14 * (1 - k),
        );
      } else if (one.r.did === 'missed')
        put(
          one.node,
          one.at.x,
          one.at.y,
          one.size * (1 + Math.sin(Math.PI * k) * 0.16),
          Math.sin(k * 14) * 7 * (1 - k),
        );
    });
    if (!busy) {
      raf = 0;
      rest();
      return;
    }
    raf = requestAnimationFrame(frame);
  }
  function show() {
    cancelAnimationFrame(raf);
    raf = 0;
    bury();
    face('open');
    dug = 0;
    count(sum.marked && !calm.matches ? 0 : sum.caught);
    $('pic').setAttribute(
      'aria-label',
      sum.marked
        ? `A beach. Each planted mistake is a crab under the sand. The judge, a pelican, dug up ${sum.caught} of ${sum.planted}.${sum.alarms ? ` It also dug up ${some(sum.alarms, 'shell')} that had nothing wrong.` : ''}`
        : `A beach with ${some(sum.planted, 'crab')} asleep under the sand, one for each planted mistake.`,
    );
    if (!sum.marked) {
      walk(1166, 0, 0, -1);
      return;
    }
    if (calm.matches) {
      rest();
      return;
    }
    began = 0;
    raf = requestAnimationFrame(frame);
  }

  // ---- the words ----
  function words() {
    const s = sum;
    const missed = s.rows.filter((r) => r.did === 'missed');
    const wavers = s.rows.filter((r) => r.wavers).length;
    $('answer').textContent =
      !s.planted && !s.fair
        ? 'Paste an answer you know is right, or use the gray one.'
        : !s.planted
          ? 'Every mistake is switched off. Tick one to plant it.'
          : !s.marked
            ? `${some(s.planted, 'mistake')} planted. Copy the test and give it to your judge.`
            : `${from ? 'This made-up judge' : 'Your judge'} caught ${s.caught} of ${some(s.planted, 'mistake')}.${s.alarms ? ` It also failed ${some(s.alarms, 'copy', 'copies')} with nothing wrong.` : ''}`;
    $('copies-title').textContent = s.marked ? 'What it caught and what it missed' : 'The copies';
    $('copies-says').textContent = !set.copies.length
      ? 'They show up here once there is an answer to break.'
      : `${s.marked ? '' : 'Check that each one is really wrong, and untick any that is still right. '}Crossed-out words are gone, and marked words are new. ${some(s.fair, 'copy has', 'copies have')} nothing wrong, to catch a judge that fails everything.${wavers ? ` The judge changed its mind on ${wavers}.` : ''}`;
    $('skipped').textContent =
      set.copies.length && set.skipped.length
        ? `Left out: ${set.skipped.map((k) => `${k.name}, because ${k.why}`).join('. ')}.`
        : '';
    const lines = s.marked ? missed : s.rows.filter((r) => !r.fair);
    $('fix-says').textContent = !lines.length
      ? s.marked
        ? 'It missed nothing here. Try a harder answer.'
        : 'They show up here once there is an answer.'
      : s.marked
        ? `One for each mistake it missed. ${from ? 'These are for the made-up judge.' : 'Add them, then run the same test again.'}`
        : 'One for each mistake. When the marks are in, only the ones your judge needs stay.';
    $('lines').replaceChildren(
      ...lines.map((r) => Object.assign(document.createElement('li'), { textContent: r.tell })),
    );
    $('copy-lines').hidden = !lines.length;
    $('note').hidden = !s.marked || Boolean(from);
  }
  /** The sentences around the change, with what went crossed out and what came marked. The copied test holds the whole answer. */
  function marked(copy) {
    const out = document.createElement('p');
    const base = P.tidy($('good').value);
    if (!copy.spots.length) {
      out.textContent = 'The answer exactly as you gave it.';
      return out;
    }
    const parts = P.sentences(base);
    const last = copy.spots[copy.spots.length - 1];
    const first = parts.filter((s) => s.from <= copy.spots[0].at).pop() || parts[0];
    const end = parts.find((s) => s.to >= last.at + last.cut.length) || parts[parts.length - 1];
    let at = first.from;
    if (at) out.append('... ');
    for (const spot of copy.spots) {
      out.append(base.slice(at, spot.at));
      const [cut, put] = [spot.cut, spot.put.trim()];
      if (cut) out.append(Object.assign(document.createElement('del'), { textContent: cut }));
      if (put) {
        if (cut) out.append(' ');
        out.append(Object.assign(document.createElement('ins'), { textContent: put }));
        if (/\s$/.test(spot.put)) out.append(' ');
      }
      at = spot.at + cut.length;
    }
    out.append(base.slice(at, Math.max(at, end.to)));
    if (end.to < base.length) out.append(' ...');
    return out;
  }
  function cards() {
    $('copies').replaceChildren(
      ...set.copies.map((copy) => {
        const row = sum.rows.find((r) => r.key === copy.key);
        const li = document.createElement('li');
        li.className = `copy${copy.on ? '' : ' out'}`;
        const line = document.createElement('div');
        line.className = 'top-line';
        const label = document.createElement('label');
        const box = Object.assign(document.createElement('input'), { type: 'checkbox', checked: copy.on });
        box.dataset.key = copy.key;
        label.append(
          box,
          Object.assign(document.createElement('span'), { className: 'no', textContent: copy.no }),
          copy.name,
        );
        line.append(label);
        if (row && sum.marked) {
          const did = Object.assign(document.createElement('span'), {
            className: `did ${row.did}`,
            textContent:
              row.runs > 1 && row.wavers ? `${DID[row.did]}, ${row.runs - row.pass} of ${row.runs} fail` : DID[row.did],
          });
          line.append(did);
        } else line.append(Object.assign(document.createElement('span'), { className: 'did', textContent: copy.code }));
        li.append(line, marked(copy));
        return li;
      }),
    );
  }

  // ---- changes ----
  const box = (name) => form.elements[name];
  function keep() {
    try {
      if (from) localStorage.removeItem(KEY);
      else
        localStorage.setItem(
          KEY,
          JSON.stringify({
            ask: box('ask').value,
            good: box('good').value,
            source: box('source').value,
            off,
            marks: $('marks').value,
          }),
        );
    } catch {
      /* private window */
    }
  }
  function redo({ picture = true } = {}) {
    gray.forEach((g) => g.tell());
    set = P.plant(box('good').value, off);
    sum = P.score(set.copies, marks);
    words();
    cards();
    keep();
    const n = set.copies.length;
    $('good-says').textContent = !n
      ? 'A few sentences with numbers, names or conditions work best.'
      : set.skipped.length > 5
        ? 'This answer is short, so there is little to break. A longer one makes a better test.'
        : '';
    $('copy').disabled = !sum.rows.length;
    if (picture) show();
  }
  function readMarks() {
    const text = $('marks').value;
    const got = P.read(text, set.copies);
    marks = got.marks;
    const n = Object.keys(marks).length;
    const runs = Math.max(0, ...Object.values(marks).map((m) => m.length));
    $('marks-says').textContent = !text.trim()
      ? 'One line for each code, like "A3: fail". Paste several runs and it uses what the judge said most often.'
      : !n
        ? 'No line here has a code like A3 and then pass or fail.'
        : `Read marks for ${some(n, 'copy', 'copies')}${runs > 1 ? `, up to ${runs} runs each` : ''}.${got.skipped.length ? ` Skipped ${some(got.skipped.length, 'line')} without a code and a mark.` : ''}${got.strange ? ` ${some(got.strange, 'code')} did not belong to this test.` : ''}`;
  }
  /** Marks for an example: this judge does not exist. */
  function example(name) {
    const e = EXAMPLES[name];
    from = name;
    off = [];
    box('ask').value = e.ask;
    box('good').value = e.good;
    box('source').value = '';
    const copies = P.plant(e.good).copies;
    $('marks').value = copies
      .slice()
      .sort((a, b) => a.code.slice(1) - b.code.slice(1))
      .map(
        (c) => `${c.code}: ${(c.fair ? (e.alarm || []).includes(c.key) : !e.missed.includes(c.key)) ? 'fail' : 'pass'}`,
      )
      .join('\n');
    set = P.plant(e.good);
    readMarks();
    $('marks-says').textContent = 'Made up for this example.';
    document.querySelectorAll('[name=example]').forEach((x) => {
      x.checked = x.value === name;
    });
    redo();
  }
  const own = () => {
    from = '';
    document.querySelectorAll('[name=example]').forEach((x) => {
      x.checked = x.value === 'own';
    });
  };
  const gray = [
    ghost(
      box('ask'),
      GRAY.map((g) => g.ask),
      { label: '' },
    ),
    ghost(
      box('good'),
      GRAY.map((g) => g.good),
      {
        taken: (i) => {
          box('ask').value = GRAY[i].ask;
        },
      },
    ),
    ghost(
      box('source'),
      GRAY.map((g) => g.source),
      { label: '' },
    ),
    ghost(
      $('marks'),
      ['A1: pass\nA2: fail\nA3: fail', '| A1 | pass |\n| A2 | fail |', '{"id":"A1","verdict":"pass"}'],
      { label: '' },
    ),
  ];
  let wait = 0;
  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('input', (event) => {
    const { name, id, value } = event.target;
    say('');
    if (name === 'example' && value === 'own') {
      own();
      off = [];
      marks = {};
      for (const b of [box('ask'), box('good'), box('source'), $('marks')]) b.value = '';
      readMarks();
      redo();
      gray.forEach((g) => g.again());
      return;
    }
    if (name === 'example') {
      example(value);
      gray.forEach((g) => g.tell());
      return;
    }
    if (name === 'format') return;
    if (id === 'marks') {
      own();
      readMarks();
      clearTimeout(wait);
      redo({ picture: false });
      wait = setTimeout(show, 400);
      return;
    }
    // a new question or answer makes a new test, so old marks no longer fit
    own();
    if (name === 'good') {
      off = [];
      $('marks').value = '';
      marks = {};
    }
    set = P.plant(box('good').value, off);
    readMarks();
    clearTimeout(wait);
    wait = setTimeout(redo, 260);
  });
  $('copies').addEventListener('change', (event) => {
    const { key } = event.target.dataset;
    if (!key) return;
    off = event.target.checked ? off.filter((k) => k !== key) : [...off, key];
    redo();
    $('copies').querySelector(`[data-key="${key}"]`).focus();
  });
  async function copy(text, told, where) {
    try {
      await navigator.clipboard.writeText(text);
      where.textContent = told;
      done();
    } catch {
      where.textContent = 'Copying is blocked here.';
    }
  }
  $('copy').addEventListener('click', () => {
    if (from) {
      own();
      $('marks').value = '';
      readMarks();
      redo();
    }
    copy(
      P.sheet(
        set.copies,
        box('ask').value,
        form.elements.format.value,
        box('source').value.trim() || box('good').value,
      ),
      `Copied ${some(sum.rows.length, 'answer')}. Give them to your judge, then paste its marks.`,
      $('said'),
    );
  });
  $('open-marks').addEventListener('click', () => {
    if (from) {
      own();
      $('marks').value = '';
      readMarks();
      redo();
    }
    $('marks').focus({ preventScroll: true });
    $('marks-field').scrollIntoView({
      block: matchMedia('(max-width:900px)').matches ? 'start' : 'center',
      behavior: calm.matches ? 'auto' : 'smooth',
    });
  });
  $('copy-lines').addEventListener('click', () =>
    copy([...$('lines').children].map((li) => `- ${li.textContent}`).join('\n'), 'Lines copied.', $('fix-said')),
  );
  $('note').addEventListener('click', () => {
    const names = (did) => sum.rows.filter((r) => r.did === did).map((r) => r.name.toLowerCase());
    copy(
      [
        `We planted ${some(sum.planted, 'mistake')} in one good answer. Our AI judge caught ${sum.caught}.`,
        names('missed').length ? `It missed: ${list(names('missed'))}.` : '',
        sum.alarms ? `It also failed ${some(sum.alarms, 'copy', 'copies')} with nothing wrong.` : '',
        sum.waiting ? `${some(sum.waiting, 'copy has', 'copies have')} no mark yet.` : '',
        'Made with https://cherenzac.github.io/cr8-maxx/projects/planted-mistakes/',
      ]
        .filter(Boolean)
        .join('\n'),
      'Note copied.',
      $('fix-said'),
    );
  });
  calm.addEventListener('change', show);
  let kept = null;
  try {
    kept = JSON.parse(localStorage.getItem(KEY));
  } catch {
    /* nothing kept */
  }
  if (kept && typeof kept.good === 'string' && kept.good.trim()) {
    own();
    off = Array.isArray(kept.off) ? kept.off : [];
    box('ask').value = kept.ask || '';
    box('good').value = kept.good;
    box('source').value = kept.source || '';
    $('marks').value = kept.marks || '';
    set = P.plant(kept.good, off);
    readMarks();
    redo();
  } else example('shop');
  gray.forEach((g) => g.tell());
})();
