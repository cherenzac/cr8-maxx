/* The page: a race for every run of the test, a dot for every race, and what the pile says. */
(function () {
  'use strict';
  const R = globalThis.Rerun;
  const { calm, play, done, ghost } = globalThis.Cr8;
  const $ = (id) => document.getElementById(id);
  const form = $('controls');
  const EXAMPLES = {
    small: { n: 50, a: 41, b: 43 },
    big: { n: 400, a: 328, b: 344 },
    clear: { n: 200, a: 120, b: 150 },
  };
  const RUNS = 1000;
  let now = R.clean(EXAMPLES.small);
  let pasted = null;
  let known = false;
  let seed = 1;
  const say = (text) => {
    $('said').textContent = text;
  };
  const points = (v) => `${v} ${v === 1 ? 'point' : 'points'}`;
  const share = (v) => {
    const p = (v / now.n) * 100;
    return Math.abs(p - Math.round(p)) < 0.05 ? String(Math.round(p)) : p.toFixed(1);
  };
  const gap = () => {
    const p = (Math.abs(now.b - now.a) / now.n) * 100;
    return Number(p.toFixed(1));
  };
  const comma = (v) => v.toLocaleString('en-US');

  // ---- the picture ----
  const canvas = $('race');
  const pen = canvas.getContext('2d');
  const W = 1200;
  const H = 800;
  const C = {
    first: '#ff7a45',
    second: '#46d3c0',
    tie: '#f4f1e4',
    ink: '#0b2c46',
    deep: '#0b3a5c',
    water: ['#17618f', '#125179', '#0e4568'],
  };
  const SEA = 330; // where the race ends and the pile begins
  const FLOOR = 716;
  let list = [];
  let bins = [];
  let shown = 0; // runs already in the pile
  let started = 0;
  let boats = { a: 0, b: 0, wa: 0, wb: 0 };
  let raf = 0;

  function lay() {
    const gaps = list.map(([a, b]) => b - a);
    const far = Math.max(4, ...gaps.map(Math.abs));
    const step = Math.max(1, Math.ceil((far * 2 + 1) / 41));
    const side = Math.ceil(far / step);
    const wide = 1100 / (side * 2 + 1);
    const at = gaps.map((g) => Math.round(g / step));
    const most = Math.max(
      ...Object.values(
        at.reduce((c, k) => {
          c[k] = (c[k] || 0) + 1;
          return c;
        }, {}),
      ),
    );
    let dot = 14; // as large as fits
    while (dot > 2.2 && Math.ceil(most / Math.max(1, Math.floor((wide * 0.94) / dot))) * dot > FLOOR - SEA - 86)
      dot -= 0.25;
    const across = Math.max(1, Math.floor((wide * 0.94) / dot));
    const seen = {};
    bins = at.map((k, i) => {
      const nth = (seen[k] = (seen[k] || 0) + 1);
      const col = (nth - 1) % across;
      const row = Math.floor((nth - 1) / across);
      return {
        x: 600 + k * wide + (col - (across - 1) / 2) * dot,
        y: FLOOR - dot * (row + 0.5) - 3,
        r: dot * 0.44,
        color: gaps[i] === 0 ? C.tie : gaps[i] < 0 ? C.first : C.second,
        at: 0,
      };
    });
    // the first races are slow enough to watch, then they come faster and faster
    let t = 500;
    let pause = 480;
    bins.forEach((b) => {
      b.at = t;
      t += pause;
      pause = Math.max(2.4, pause * 0.85);
    });
    bins.last = t;
    const scores = list.flat();
    const [lo, hi] = [Math.min(...scores), Math.max(...scores)];
    boats = { a: 0.5, b: 0.5, va: 0, vb: 0, lo, hi: Math.max(hi, lo + 1) };
  }
  const label = (text, x, y, size, color, align = 'center', weight = 750) => {
    pen.font = `${weight} ${size}px "Bricolage Grotesque", sans-serif`;
    pen.textAlign = align;
    pen.fillStyle = color;
    pen.fillText(text, x, y);
  };

  function wave(y, tall, long, t, color) {
    pen.fillStyle = color;
    pen.beginPath();
    pen.moveTo(0, SEA + 40);
    for (let x = 0; x <= W; x += 20)
      pen.lineTo(x, y + Math.sin(x / long + t) * tall + Math.sin(x / (long * 0.43) - t * 1.3) * tall * 0.4);
    pen.lineTo(W, SEA + 40);
    pen.fill();
  }
  function boat(x, y, t, color, tilt) {
    pen.save();
    pen.translate(x, y + Math.sin(t * 1.6 + x / 90) * 4);
    pen.rotate(tilt + Math.sin(t * 1.3 + y) * 0.03);
    pen.fillStyle = 'rgba(255,255,255,.4)';
    pen.beginPath();
    pen.ellipse(-36, 13, 60, 5, 0, 0, 7);
    pen.fill();
    pen.fillStyle = '#fff8e8';
    pen.beginPath();
    pen.moveTo(-50, -4);
    pen.lineTo(56, -4);
    pen.quadraticCurveTo(40, 20, 16, 20);
    pen.lineTo(-26, 20);
    pen.quadraticCurveTo(-44, 18, -50, -4);
    pen.fill();
    pen.fillStyle = color;
    pen.fillRect(-46, 4, 90, 5);
    pen.strokeStyle = '#7a4d33';
    pen.lineWidth = 5;
    pen.beginPath();
    pen.moveTo(2, -4);
    pen.lineTo(2, -98);
    pen.stroke();
    pen.fillStyle = color;
    pen.beginPath();
    pen.moveTo(8, -98);
    pen.quadraticCurveTo(60, -54, 50, -14);
    pen.lineTo(8, -14);
    pen.fill();
    pen.fillStyle = 'rgba(255,255,255,.9)';
    pen.beginPath();
    pen.moveTo(-4, -84);
    pen.quadraticCurveTo(-34, -44, -40, -14);
    pen.lineTo(-4, -14);
    pen.fill();
    pen.restore();
  }
  function draw(ms) {
    const t = ms / 1000;
    pen.clearRect(0, 0, W, H);
    const sky = pen.createLinearGradient(0, 0, 0, 200);
    sky.addColorStop(0, '#79c8ea');
    sky.addColorStop(1, '#dff4f1');
    pen.fillStyle = sky;
    pen.fillRect(0, 0, W, 240);
    pen.fillStyle = '#fff6cf';
    pen.beginPath();
    pen.arc(930, 78, 40, 0, 7);
    pen.fill();
    pen.fillStyle = '#7fbf98';
    pen.beginPath();
    pen.moveTo(0, 140);
    pen.lineTo(0, 104);
    pen.quadraticCurveTo(80, 70, 130, 112);
    pen.quadraticCurveTo(190, 96, 260, 140);
    pen.fill();
    const wait = calm.matches ? 0 : t;
    wave(140, 5, 90, wait * 0.9, '#5cb9d6');
    // the race: how far a boat gets is its score in this run
    const [left, right] = [370, 1060];
    const place = (v) => left + v * (right - left);
    pen.strokeStyle = 'rgba(255,255,255,.55)';
    pen.lineWidth = 3;
    pen.setLineDash([4, 12]);
    pen.beginPath();
    pen.moveTo(right + 66, 128);
    pen.lineTo(right + 66, 300);
    pen.stroke();
    pen.setLineDash([]);
    boat(place(boats.a), 196, wait, C.first, boats.va * 0.4);
    wave(212, 6, 70, wait * 1.1 + 2, '#2f93bd');
    boat(place(boats.b), 276, wait, C.second, boats.vb * 0.4);
    wave(292, 7, 62, wait * 1.25 + 4, C.water[0]);
    const run = list[Math.max(0, Math.min(shown, RUNS) - 1)] || [now.a, now.b];
    const name = (text, y, score, color) => {
      pen.fillStyle = C.ink;
      pen.beginPath();
      pen.roundRect(22, y - 34, 290, 50, 25);
      pen.fill();
      pen.fillStyle = color;
      pen.beginPath();
      pen.arc(45, y - 9, 10, 0, 7);
      pen.fill();
      pen.font = '750 23px "Bricolage Grotesque", sans-serif';
      let short = text;
      while (short.length > 4 && pen.measureText(short).width > 142) short = short.slice(0, -1);
      label(short, 66, y - 1, 23, '#fff', 'left');
      label(`${Math.round((score / now.n) * 100)}%`, 296, y - 1, 26, color, 'right', 800);
    };
    name(now.first, 190, run[0], C.first);
    name(now.second, 268, run[1], C.second);

    // under water: the pile
    pen.fillStyle = C.deep;
    pen.fillRect(0, SEA + 38, W, H);
    const fade = pen.createLinearGradient(0, SEA - 20, 0, SEA + 150);
    fade.addColorStop(0, C.water[0]);
    fade.addColorStop(1, C.deep);
    pen.fillStyle = fade;
    pen.fillRect(0, SEA + 8, W, 170);
    pen.fillStyle = '#d9c08f';
    pen.beginPath();
    pen.moveTo(0, FLOOR + 4);
    for (let x = 0; x <= W; x += 40) pen.lineTo(x, FLOOR + Math.sin(x / 130) * 3);
    pen.lineTo(W, H);
    pen.lineTo(0, H);
    pen.fill();
    pen.strokeStyle = 'rgba(255,255,255,.35)';
    pen.lineWidth = 2;
    pen.setLineDash([3, 9]);
    pen.beginPath();
    pen.moveTo(600, SEA + 58);
    pen.lineTo(600, FLOOR);
    pen.stroke();
    pen.setLineDash([]);
    label(`${now.first} ahead`, 40, FLOOR + 52, 26, '#5b2a10', 'left');
    label('Tie', 600, FLOOR + 52, 26, '#3b3322');
    label(`${now.second} ahead`, W - 40, FLOOR + 52, 26, '#0c4a45', 'right');

    const clock = ms - started;
    for (let i = 0; i < bins.length; i++) {
      const b = bins[i];
      const age = calm.matches ? 1e9 : clock - b.at;
      if (age <= 0) break;
      const fall = Math.min(1, age / 620);
      const y = SEA + 6 + (b.y - SEA - 6) * (fall < 1 ? fall * fall * (3 - 2 * fall) : 1);
      const x = b.x + (1 - fall) * Math.sin(i + fall * 9) * 16;
      pen.fillStyle = b.color;
      pen.beginPath();
      pen.arc(x, y, fall < 1 ? Math.max(b.r, 5 * (1 - fall) + b.r) : b.r, 0, 7);
      pen.fill();
    }
    const k = R.count(list.slice(0, shown));
    label(comma(k.first), 40, SEA + 96, 64, C.first, 'left', 800);
    label(comma(k.second), W - 40, SEA + 96, 64, C.second, 'right', 800);
    label('wins', 42, SEA + 126, 24, '#fff', 'left', 600);
    label('wins', W - 42, SEA + 126, 24, '#fff', 'right', 600);
    if (k.tie) label(`${comma(k.tie)} ${k.tie === 1 ? 'tie' : 'ties'}`, 600, SEA + 46, 22, '#fff', 'center', 600);
  }
  let before = 0;
  let heard = 0;
  function frame(ms) {
    if (!started) started = ms;
    const clock = ms - started;
    const dt = Math.min(0.05, (ms - before) / 1000 || 0.016);
    before = ms;
    const was = shown;
    while (shown < bins.length && bins[shown].at <= clock) shown++;
    if (shown !== was && ms - heard > 90 && shown < 40) {
      heard = ms;
      play('tick');
    }
    // each boat is pulled to its score in the newest run
    const [a, b] = list[Math.max(0, shown - 1)] || [now.a, now.b];
    const to = (v) => (v - boats.lo) / (boats.hi - boats.lo);
    for (const [key, speed, goal] of [
      ['a', 'va', shown ? to(a) : 0.1],
      ['b', 'vb', shown ? to(b) : 0.1],
    ]) {
      boats[speed] += ((goal - boats[key]) * 90 - boats[speed] * 13) * dt;
      boats[key] += boats[speed] * dt;
    }
    draw(ms);
    if (shown >= bins.length && !frame.told) {
      frame.told = true;
      tell();
      play('done');
    }
    if (clock < bins.last + 1600) raf = requestAnimationFrame(frame);
    else raf = 0;
  }
  function go() {
    cancelAnimationFrame(raf);
    list = R.runs(now, RUNS, seed);
    lay();
    started = 0;
    shown = 0;
    before = 0;
    frame.told = false;
    if (calm.matches) {
      shown = RUNS;
      const [a, b] = [now.a, now.b];
      boats.a = (a - boats.lo) / (boats.hi - boats.lo);
      boats.b = (b - boats.lo) / (boats.hi - boats.lo);
      draw(0);
      tell();
      return;
    }
    $('answer').textContent = 'Drawing 1,000 new sets of cases like yours';
    raf = requestAnimationFrame(frame);
  }

  // ---- the words ----
  const often = (v) => {
    // 231 of 1,000 is "about 1 time in 4"
    if (v === 0) return 'never';
    if (v > 450) return `${Math.round(v / 100)} times in 10`;
    const one = Math.round(1000 / v);
    return one > 100 ? 'almost never' : `about 1 time in ${one}`;
  };
  function tell() {
    const k = R.count(list);
    const up = now.b >= now.a;
    const [lead, other, wins] = up ? [now.second, now.first, k.first] : [now.first, now.second, k.second];
    $('answer').textContent =
      now.a === now.b
        ? `It was a tie. Over 1,000 new sets of cases, ${now.second} won ${comma(k.second)} and ${now.first} won ${comma(k.first)}.`
        : wins === 0
          ? `${lead} was ahead by ${points(gap())}, and ${other} never won on 1,000 new sets of cases.`
          : `${lead} was ahead by ${points(gap())}. On new cases like these, ${other} wins ${often(wins)}.`;
    canvas.setAttribute(
      'aria-label',
      `A pile of 1,000 dots, one for each new set of cases. ${now.first} wins ${k.first}, ${now.second} wins ${k.second}, and ${k.tie} are ties.`,
    );
  }
  function facts() {
    const p = R.luck(now);
    const need = R.needed(now);
    const what = R.verdict(now);
    const { onlyA, onlyB } = R.split(now);
    const percent = Math.round(p * 100);
    $('luck-big').textContent = '';
    $('luck-big').append(
      {
        level: 'A tie',
        close: p > 0.3 ? 'Yes, easily' : 'It could be',
        likely: 'Probably not',
        solid: 'Very unlikely',
      }[what],
    );
    $('luck-says').textContent =
      what === 'level'
        ? 'The two scored the same, so there is no gap to explain.'
        : `${now.first} alone got ${onlyA} ${onlyA === 1 ? 'case' : 'cases'} right, and ${now.second} alone got ${onlyB}. If the two were equally good, a split at least that uneven would turn up ${percent < 1 ? 'less than 1 time' : `${percent} ${percent === 1 ? 'time' : 'times'}`} in 100.`;
    const big = $('need-big');
    if (need === Infinity) {
      big.textContent = 'No gap yet';
      $('need-says').textContent = !now.m
        ? 'The two never disagreed, so these cases cannot tell them apart.'
        : `With ${comma(now.n)} cases, a gap has to be about ${points(Math.round(R.smallest(now)))} before a test like this usually finds it.`;
    } else {
      big.textContent = comma(need > 1000 ? Math.round(need / 10) * 10 : need);
      $('need-says').textContent =
        need <= now.n
          ? `You have ${comma(now.n)}, so this test is big enough for a gap of ${points(gap())}.`
          : `That is how many it takes to find a real gap of ${points(gap())}. You have ${comma(now.n)}, and those usually find only gaps of ${points(Math.round(R.smallest(now)))} or more.`;
    }
    const where =
      pasted && pasted.differ.length
        ? ` They are on ${pasted.differ.length === 1 ? 'line' : 'lines'} ${pasted.differ
            .slice(0, 12)
            .map((c) => c.line)
            .join(', ')}${pasted.differ.length > 12 ? ' and more' : ''}.`
        : '';
    const read = `Read the ${now.m} ${now.m === 1 ? 'case' : 'cases'} where only one was right.${where}`;
    const steps = {
      level: [
        read,
        'Keep the one that is cheaper, shorter or faster.',
        'Add harder cases. Ones that both get right tell you nothing.',
      ],
      close: [
        read,
        'Keep the old one, unless the new one also costs less or reads better.',
        `Add real cases${need !== Infinity && need < 3000 ? ` until you have about ${comma(Math.round(need / 10) * 10)}` : ''}, or look for a change that makes a bigger difference.`,
      ],
      likely: [
        read,
        'Run both on a fresh set of cases before you tell everyone.',
        'Check that the cases the better one lost are ones you can live with.',
      ],
      solid: [
        `Look at the ${now.b >= now.a ? onlyA : onlyB} ${(now.b >= now.a ? onlyA : onlyB) === 1 ? 'case' : 'cases'} the better one lost. Someone may care about ${(now.b >= now.a ? onlyA : onlyB) === 1 ? 'it' : 'them'}.`,
        'Switch over, and keep these cases to test the next change.',
        'Check the cost and the wait too. A better score can hide a bigger bill.',
      ],
    }[what];
    if (!now.m) steps.shift();
    if (what === 'solid' && !(now.b >= now.a ? onlyA : onlyB)) steps.shift();
    $('next').replaceChildren(
      ...steps.map((text) => Object.assign(document.createElement('li'), { textContent: text })),
    );
  }

  // ---- the form ----
  const box = (name) => form.elements[name];
  function fill() {
    for (const key of ['n', 'a', 'b', 'first', 'second'])
      if (document.activeElement !== box(key)) box(key).value = now[key];
    box('a').max = box('b').max = now.n;
    const [lo, hi] = R.range(now.n, now.a, now.b);
    Object.assign(box('m'), { min: lo, max: Math.max(hi, lo), step: 2, value: now.m, disabled: hi === lo });
    $('a-says').textContent = `${share(now.a)}%`;
    $('b-says').textContent = `${share(now.b)}%`;
    $('m-says').textContent = now.m;
    $('m-help').textContent = pasted
      ? 'Counted from the results you pasted.'
      : now.known
        ? 'These are the only cases that tell the two apart.'
        : 'A guess until you move it. Count them if you can, because these are the only cases that tell the two apart.';
  }
  let wait = 0;
  function update(raw, { slow = false, keep = true } = {}) {
    now = R.clean(raw);
    fill();
    facts();
    say('');
    if (keep) history.replaceState(null, '', R.toHash(now));
    clearTimeout(wait);
    if (slow) wait = setTimeout(go, 450);
    else go();
  }
  const read = () => ({
    n: box('n').value,
    a: box('a').value,
    b: box('b').value,
    m: known ? box('m').value : null,
    first: box('first').value,
    second: box('second').value,
  });
  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('input', (event) => {
    const from = event.target;
    if (from.name === 'example') {
      pasted = null;
      known = false;
      $('marks').value = '';
      gray.tell();
      seed = 1;
      update({ ...EXAMPLES[from.value], first: box('first').value, second: box('second').value });
      return;
    }
    if (from.id === 'marks') {
      const got = R.parse(from.value);
      if (got.n < 5) {
        $('marks-says').textContent = from.value.trim()
          ? `That is ${got.n} ${got.n === 1 ? 'case' : 'cases'}. It takes at least 5.`
          : 'Pass or fail, yes or no, 1 or 0. The last two marks on a line count.';
        return;
      }
      $('marks-says').textContent =
        `Read ${comma(got.n)} cases.${got.skipped.length ? ` Skipped ${got.skipped.length} ${got.skipped.length === 1 ? 'line' : 'lines'} without two marks (${got.skipped.slice(0, 5).join(', ')}).` : ''}`;
      pasted = got;
      known = true;
    } else {
      if (['n', 'a', 'b'].includes(from.name)) {
        if (from.value === '') return;
        known = false;
        pasted = null;
      }
      if (from.name === 'm') {
        known = true;
        pasted = null;
      }
    }
    document.querySelectorAll('[name=example]').forEach((r) => {
      if (from.name !== 'first' && from.name !== 'second') r.checked = false;
    });
    if (from.name === 'first' || from.name === 'second') {
      now = R.clean({ ...now, m: now.known ? now.m : null, first: box('first').value, second: box('second').value });
      facts();
      if (shown >= RUNS) tell();
      history.replaceState(null, '', R.toHash(now));
      if (!raf) draw(performance.now());
      return;
    }
    update(from.id === 'marks' ? { ...pasted, first: box('first').value, second: box('second').value } : read(), {
      slow: true,
    });
  });
  form.addEventListener('change', fill);
  const rerun = () => {
    seed++;
    say('');
    go();
  };
  $('again').addEventListener('click', rerun);
  canvas.addEventListener('click', rerun);
  $('note').addEventListener('click', async () => {
    const k = R.count(list);
    const need = R.needed(now);
    const what = {
      level: 'A tie.',
      close: 'Too close to call.',
      likely: 'Probably a real difference.',
      solid: 'A real difference.',
    }[R.verdict(now)];
    const p = Math.round(R.luck(now) * 100);
    const words = [
      `${what} ${now.second} got ${now.b} of ${now.n} right (${share(now.b)}%), ${now.first} got ${now.a} (${share(now.a)}%).`,
      `Over 1,000 new sets of cases like these, ${now.second} won ${comma(k.second)}, ${now.first} won ${comma(k.first)} and ${comma(k.tie)} were ties.`,
      now.a === now.b
        ? ''
        : `If they were equally good, a split at least this uneven would turn up ${p < 1 ? 'less than 1 time' : `${p} ${p === 1 ? 'time' : 'times'}`} in 100. A gap of ${points(gap())} needs about ${comma(need > 1000 ? Math.round(need / 10) * 10 : need)} cases.${now.known ? '' : ' (The number of cases where only one was right is a guess.)'}`,
      location.href,
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(words);
      say('Note copied.');
      done();
    } catch {
      say('Copying is blocked here. The link in your address bar holds the scores.');
    }
  });
  function open() {
    const link = new URLSearchParams(location.hash.slice(1));
    const from = link.has('n') ? R.fromHash(location.hash) : R.clean(EXAMPLES.small);
    known = from.known;
    pasted = null;
    document.querySelectorAll('[name=example]').forEach((r) => {
      const e = EXAMPLES[r.value];
      r.checked = !from.known && e.n === from.n && e.a === from.a && e.b === from.b;
    });
    update({ ...from, m: from.known ? from.m : null }, { keep: false });
  }
  const gray = ghost($('marks'), [
    'pass, pass\nfail, pass\npass, pass\nfail, fail\npass, fail\nfail, pass',
    '1, 1\n0, 1\n1, 1\n1, 0\n0, 1\n1, 1',
    'yes, yes\nno, yes\nyes, no\nyes, yes\nno, no\nno, yes',
  ]);
  addEventListener('hashchange', open);
  calm.addEventListener('change', go);
  (document.fonts ? document.fonts.load('750 20px "Bricolage Grotesque"') : Promise.resolve()).finally(open);
})();
