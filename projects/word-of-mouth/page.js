/* Word of Mouth: the crowd on the canvas, the steps beside it and the puzzle. The rules live in crowd.js. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const { spread, crowd, brings, puzzle, close, share, squares, TRIES, FIRST: STARTERS } = globalThis.Crowd;
  const { calm, play, toast, roll, done } = globalThis.Cr8;
  const people = crowd('town');
  const SIZE = people.length;
  const canvas = $('crowd');
  const pen = canvas.getContext('2d');
  const wide = matchMedia('(min-width:901px)');
  const OFF = '#2f6a96';
  const ON = '#ffd23f';
  const FIRST = '#ff8f66';

  // ---- the crowd: one story, drawn at any moment ----
  let story = spread(people, { tells: 0 });
  let began = 0;
  let each = 600;
  let shown = 0;
  let frame = 0;
  let after = null;
  const spring = (t) => (t >= 1 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(9 * t));
  function fit() {
    const scale = Math.min(3, devicePixelRatio || 1);
    const w = Math.round(canvas.clientWidth * scale) || 1000;
    if (canvas.width !== w) {
      canvas.width = w;
      canvas.height = Math.round(w * 0.64);
    }
  }
  function draw(at) {
    // at: 0 is the start, 2.5 is half way through the third round
    const small = canvas.clientWidth < 520;
    const r = small ? 11 : 8.5;
    const k = Math.floor(at);
    const part = at - k;
    pen.setTransform(canvas.width / 1000, 0, 0, canvas.width / 1000, 0, 0);
    pen.clearRect(0, 0, 1000, 640);
    pen.lineCap = 'round';
    pen.lineWidth = small ? 2.6 : 1.8;
    pen.strokeStyle = ON;
    pen.globalAlpha = 0.45;
    pen.beginPath();
    story.when.forEach((w, i) => {
      if (w > 0 && w <= k) {
        pen.moveTo(people[story.from[i]].x, people[story.from[i]].y);
        pen.lineTo(people[i].x, people[i].y);
      }
    });
    pen.stroke();
    const talks = story.asks[k + 1] || [];
    const reach = Math.min(1, part / 0.6);
    for (const [i, j, yes] of talks) {
      const a = people[i];
      const b = people[j];
      const x = a.x + (b.x - a.x) * reach;
      const y = a.y + (b.y - a.y) * reach;
      pen.globalAlpha = yes ? 0.75 : 0.5 * (1 - Math.max(0, part - 0.6) / 0.4);
      pen.strokeStyle = yes ? ON : '#8fc1de';
      pen.beginPath();
      pen.moveTo(a.x, a.y);
      pen.lineTo(x, y);
      pen.stroke();
    }
    pen.globalAlpha = 1;
    people.forEach((p, i) => {
      const w = story.when[i];
      const landing = w === k + 1 ? (part - 0.6) / 0.4 : 0;
      const has = w >= 0 && (w <= k || landing > 0);
      pen.fillStyle = w === 0 ? FIRST : has ? ON : OFF;
      pen.beginPath();
      pen.arc(
        p.x,
        p.y,
        w === 0 ? r * 1.5 : landing > 0 ? r * (0.5 + 0.75 * spring(landing)) : has ? r * 1.15 : r,
        0,
        7,
      );
      pen.fill();
    });
  }
  const so = (k) => story.rounds.slice(0, k + 1).reduce((sum, x) => sum + x.length, 0);
  function meters(k) {
    roll($('count'), so(k));
    const most = Math.max(...story.rounds.map((x) => x.length), 6);
    const bars = $('bars');
    for (let i = bars.children.length; i <= k && i < story.rounds.length; i++) {
      const bar = document.createElement('i');
      bar.style.setProperty('--h', story.rounds[i].length / most);
      bars.append(bar);
    }
  }
  function finish() {
    const last = story.rounds.length - 1;
    draw(last);
    meters(last);
    const text = `${story.total} of ${SIZE} people have it after ${last} ${last === 1 ? 'round' : 'rounds'}.`;
    canvas.setAttribute('aria-label', `${SIZE} people, shown as dots. ${text}`);
    $('told').textContent = text;
    const tell = after;
    after = null;
    if (tell) tell(story);
  }
  function step(now) {
    frame = 0;
    const at = (now - began) / each;
    const last = story.rounds.length - 1;
    const talksAfter = story.asks.length - 1; // the last round of asking, when nobody new says yes
    if (at >= talksAfter) {
      finish();
      return;
    }
    if (Math.floor(at) > shown) {
      shown = Math.floor(at);
      meters(Math.min(shown, last));
      if (shown <= last) play('tick');
    }
    draw(at);
    frame = requestAnimationFrame(step);
  }
  function run(options, then = null) {
    cancelAnimationFrame(frame);
    frame = 0;
    story = spread(people, options);
    after = then;
    shown = 0;
    $('bars').textContent = '';
    fit();
    if (calm.matches) {
      finish();
      return;
    }
    each = Math.max(230, Math.min(900, 7500 / story.asks.length));
    meters(0);
    draw(0);
    began = performance.now() + 250;
    const wait = (now) => {
      if (now < began) frame = requestAnimationFrame(wait);
      else step(now);
    };
    frame = requestAnimationFrame(wait);
  }

  // ---- the two sliders ----
  const tells = $('tells');
  const joins = $('joins');
  function says() {
    const t = Number(tells.value);
    const j = Number(joins.value);
    $('tells-says').textContent = t === 1 ? '1 person' : `${t} people`;
    $('joins-says').textContent = `${j} in 10`;
    tells.setAttribute('aria-valuetext', $('tells-says').textContent);
    joins.setAttribute('aria-valuetext', $('joins-says').textContent);
    roll($('brings'), brings(t, j).toFixed(1));
  }
  let sliding = 0;
  function slide(t, j) {
    // the sliders move by themselves when a step sets them
    cancelAnimationFrame(sliding);
    const a = [Number(tells.value), Number(joins.value)];
    if (calm.matches) {
      tells.value = t;
      joins.value = j;
      says();
      return;
    }
    const from = performance.now();
    const go = (now) => {
      const p = Math.min(1, (now - from) / 450);
      const e = 1 - (1 - p) ** 3;
      tells.value = Math.round(a[0] + (t - a[0]) * e);
      joins.value = Math.round(a[1] + (j - a[1]) * e);
      says();
      if (p < 1) sliding = requestAnimationFrame(go);
    };
    sliding = requestAnimationFrame(go);
  }

  const date = new Date();
  const iso = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');

  // ---- the steps: the one in the middle of the screen sets the crowd ----
  const steps = [...document.querySelectorAll('.steps>li')];
  let now = null;
  let picked = -1;
  let turn = 0;
  const free = () =>
    run({ tells: Number(tells.value), joins: Number(joins.value), start: picked, seed: `free ${turn++}` });
  const empty = () => run({ tells: 0, first: STARTERS, seed: iso });
  function enter(li) {
    if (now === li) return;
    now = li;
    steps.forEach((s) => s.classList.toggle('now', s === li));
    document.querySelector('.stage').classList.toggle('playing-free', !('puzzle' in li.dataset));
    if ('puzzle' in li.dataset) {
      empty();
      return;
    }
    if ('free' in li.dataset) {
      picked = -1;
      free();
      return;
    }
    const d = li.dataset;
    slide(Number(d.tells), Number(d.joins));
    run(
      { tells: Number(d.tells), joins: Number(d.joins), seed: d.seed, limit: Number(d.limit || 99) },
      li.querySelector('#runs') ? tallied : null,
    );
  }
  let settle = 0;
  let watcher = null;
  function watch() {
    if (watcher) watcher.disconnect();
    watcher = new IntersectionObserver(
      (seen) =>
        seen.forEach((e) => {
          if (e.isIntersecting) {
            clearTimeout(settle);
            settle = setTimeout(() => enter(e.target), now ? 140 : 0);
          }
        }),
      { rootMargin: wide.matches ? '-48% 0px -48%' : '-72% 0px -24%' },
    );
    steps.forEach((s) => watcher.observe(s));
  }
  wide.addEventListener('change', watch);

  $('dials').addEventListener('submit', (e) => e.preventDefault());
  let soon = 0;
  $('dials').addEventListener('input', () => {
    cancelAnimationFrame(sliding);
    says();
    if (now && 'puzzle' in now.dataset) return;
    clearTimeout(soon);
    soon = setTimeout(free, 180);
  });
  canvas.addEventListener('click', (e) => {
    if (now && 'puzzle' in now.dataset) return;
    const box = canvas.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 1000;
    const y = ((e.clientY - box.top) / box.height) * 640;
    picked = people.map((p, i) => [(p.x - x) ** 2 + (p.y - y) ** 2, i]).sort((a, b) => a[0] - b[0])[0][1];
    play('drop');
    free();
  });
  $('other').addEventListener('click', () => {
    picked = Math.floor(Math.random() * SIZE);
    free();
  });
  $('many').addEventListener('click', () => {
    slide(4, 2);
    run({ tells: 4, joins: 2, first: 40, seed: `many ${turn++}` });
  });
  const tallied = (s) => {
    const chip = Object.assign(document.createElement('span'), { textContent: s.total });
    $('runs').append(chip);
    while ($('runs').children.length > 12) $('runs').firstChild.remove();
  };
  $('again').addEventListener('click', () => {
    slide(4, 3);
    run({ tells: 4, joins: 3, seed: `again ${Math.random()}` }, tallied);
  });

  // ---- the puzzle ----
  const { target } = puzzle(iso, people);
  const KEY = 'cr8-word-of-mouth';
  let tries = [];
  try {
    const kept = JSON.parse(localStorage.getItem(KEY));
    if (kept && kept.iso === iso && Array.isArray(kept.tries))
      tries = kept.tries
        .slice(0, TRIES)
        .map((t) => ({ tells: Number(t.tells), joins: Number(t.joins), total: Number(t.total) }));
  } catch {
    /* private window */
  }
  $('target').textContent = target;
  const won = () => tries.some((t) => close(t.total, target, SIZE));
  function row(t) {
    const li = document.createElement('li');
    const marks = document.createElement('span');
    marks.className = 'marks';
    marks.setAttribute('aria-hidden', 'true');
    [...squares(t.total, target, SIZE)].forEach((c, i) => {
      const m = document.createElement('i');
      m.className = { '🟩': 'hit', '🟧': 'over', '🟦': 'under' }[c];
      m.style.setProperty('--i', i);
      marks.append(m);
    });
    const off = t.total - target;
    const words =
      off === 0
        ? 'exactly right'
        : close(t.total, target, SIZE)
          ? `${t.total}, close enough`
          : `${t.total}, ${Math.abs(off)} too ${off > 0 ? 'many' : 'few'}`;
    li.append(marks, Object.assign(document.createElement('span'), { textContent: words }));
    return li;
  }
  function board() {
    const over = won() || tries.length >= TRIES;
    $('send').disabled = over;
    $('send').textContent = won()
      ? 'Solved. Back tomorrow'
      : over
        ? 'No tries left today'
        : tries.length
          ? `Try again, ${TRIES - tries.length} left`
          : 'Send it out';
    $('share').hidden = !over;
  }
  $('send').addEventListener('click', () => {
    const t = { tells: Number(tells.value), joins: Number(joins.value) };
    if (tries.some((x) => x.tells === t.tells && x.joins === t.joins)) {
      play('no');
      toast('You tried those two. Move a slider first.');
      return;
    }
    $('send').disabled = true;
    run({ ...t, first: STARTERS, seed: iso }, (s) => {
      tries.push({ ...t, total: s.total });
      try {
        localStorage.setItem(KEY, JSON.stringify({ iso, tries }));
      } catch {
        /* private window */
      }
      $('tries').append(row(tries[tries.length - 1]));
      board();
      if (won()) done();
      else if (tries.length >= TRIES) play('no');
    });
  });
  $('share').addEventListener('click', async () => {
    const text = share(iso, tries, target, SIZE, location.href.split('#')[0]);
    try {
      await navigator.clipboard.writeText(text);
      done();
      toast('Copied. Paste it to a friend.');
    } catch {
      toast('This browser did not allow the copy.');
    }
  });
  tries.forEach((t) => $('tries').append(row(t)));
  board();

  // ---- the seven drawings ----
  const scenes = new IntersectionObserver(
    (seen) =>
      seen.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('go');
          scenes.unobserve(e.target);
        }
      }),
    { threshold: 0.45 },
  );
  document.querySelectorAll('.way').forEach((way) => {
    way.classList.add('set');
    scenes.observe(way);
    way.querySelector('.scene').addEventListener('click', () => {
      way.classList.remove('set', 'go');
      void way.offsetWidth;
      way.classList.add('set', 'go');
      play('pluck');
    });
  });

  addEventListener('resize', () => {
    fit();
    if (!frame) draw(story.rounds.length - 1);
  });
  fit();
  says();
  watch();
});
