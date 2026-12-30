/* The big word on the front page. Letters come up out of the sea on springs, throw water, and can be pressed.
   assets/home.js owns the sea and calls draw() between two of its waves, so the letters stand in the water. */
(function () {
  'use strict';
  const { calm, play } = globalThis.Cr8;
  const { tidy, made, LONGEST } = globalThis.Made;
  const glyphs = globalThis.SignLetters;
  const $ = (id) => document.getElementById(id);
  const input = $('word');
  const office = $('office');
  const SEA = 372;
  const LINE = 442; // where the letters meet the water
  const CAP = 0.73; // height of a capital, in letter sizes
  // face, side
  const PAINT = [['#ff6b35', '#a9360f'], ['#ffd23f', '#b97a06'], ['#fffdf6', '#7fa3b5'], ['#ff8fa3', '#b23a58']];

  // ---- letters: each is a small weight on a spring ----
  let list = [];
  let leaving = [];
  let drops = [];
  let size = 300;
  let tall = 1; // small or long words grow taller, so every word fills the sky
  let middle = 800;
  let room = 1000;
  let word = '';
  const width = (text) => [...text].reduce((sum, ch) => sum + glyphs[ch][0], 0) / 1000;
  const shapes = {};
  const shape = (ch) => (shapes[ch] ||= new Path2D(glyphs[ch][1]));
  const fresh = (ch, i) => ({ ch, x: 0, to: 0, y: 330, v: 0, r: (i % 2 ? 1 : -1) * 0.22, w: 0, wait: i * 0.075, paint: PAINT[i % PAINT.length], of: i * 1.3, under: true, hop: 0 });
  function place(jump) {
    const text = list.map((l) => l.ch).join('');
    const fit = Math.min(330, room / Math.max(0.9, width(text)));
    size = fit;
    tall = Math.min(2.1, Math.max(1, 236 / (size * CAP)));
    let x = middle - (width(text) * size) / 2;
    for (const l of list) { l.wide = (glyphs[l.ch][0] / 1000) * size; l.to = x + l.wide / 2; if (jump || !l.seen) { l.x = l.to; l.seen = true; } x += l.wide; }
  }
  /** Change the word. Letters that stay keep their place, the others dive and new ones come up. */
  function set(next, { quick = false } = {}) {
    const text = [...next.toUpperCase()].filter((ch) => glyphs[ch]);
    const old = list;
    let late = 0;
    list = text.map((ch, i) => (old[i] && old[i].ch === ch ? old[i] : { ...fresh(ch, i), wait: quick ? 0 : late++ * 0.075 }));
    leaving.push(...old.filter((l) => !list.includes(l)).map((l) => ({ ...l, out: true, size, tall })));
    if (leaving.length > 24) leaving = leaving.slice(-24);
    word = text.join('');
    place(false);
    if (calm.matches) { list.forEach((l) => { l.y = 0; l.r = 0; l.x = l.to; l.wait = 0; l.under = false; }); leaving = []; }
  }
  function splash(l, force) {
    if (calm.matches) return;
    const many = Math.min(16, 7 + force / 70);
    for (let i = 0; i < many; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
      const go = force * (0.35 + Math.random() * 0.6);
      drops.push({ x: l.x + (Math.random() - 0.5) * l.wide * 0.9, y: LINE - 4, vx: Math.cos(a) * go * 0.8, vy: Math.sin(a) * go, r: 2 + Math.random() * 6 });
    }
    if (drops.length > 260) drops.splice(0, drops.length - 260);
    rings.push({ x: l.x, half: l.wide / 2, age: 0 });
    if (rings.length > 24) rings.shift();
  }
  let rings = [];

  const high = () => size * CAP * tall;
  function step(dt, t) {
    for (const l of [...list, ...leaving]) {
      if (l.wait > 0) { l.wait -= dt; continue; }
      const goal = l.out ? 420 : Math.sin(t * 1.15 + l.of) * 5;
      const pull = l.out ? 60 : 92;
      const drag = l.out ? 7 : 8.4;
      l.v += ((goal - l.y) * pull - l.v * drag) * dt;
      l.y += l.v * dt;
      l.w += ((Math.sin(t * 0.8 + l.of) * 0.022 - l.r) * 70 - l.w * 6.5) * dt;
      l.r += l.w * dt;
      l.x += (l.to - l.x) * Math.min(1, dt * 9);
      const dry = l.y < high() * 0.86;
      if (l.under && dry && l.v < -120) { l.under = false; splash(l, Math.min(560, -l.v)); play('drop'); }
      if (!l.under && l.y > high() * 0.95) { l.under = true; splash(l, 260); }
      if (l.up && l.y > -14 && l.v > 0) { l.up = false; splash(l, 380); play('drop'); }
    }
    leaving = leaving.filter((l) => l.y < high() + 90);
    for (const d of drops) { d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; }
    drops = drops.filter((d) => d.y < LINE + 6 || d.vy < 0);
    for (const r of rings) r.age += dt;
    rings = rings.filter((r) => r.age < 1.8);
  }

  // ---- drawing ----
  function letter(pen, l, night) {
    const k = (l.size || size) / 1000;
    const up = l.tall || tall;
    pen.save();
    pen.translate(l.x, LINE + 10 + l.y);
    pen.rotate(l.r);
    pen.scale(k, k * up);
    pen.translate(-glyphs[l.ch][0] / 2, 0);
    const p = shape(l.ch);
    pen.fillStyle = l.paint[1];
    for (let i = 9; i > 0; i--) { pen.save(); pen.translate(i * 7.5, (i * 6) / up); pen.fill(p); pen.restore(); } // its thickness, to the right and down
    if (night > 0.3) { pen.shadowColor = l.paint[0]; pen.shadowBlur = 60 * night; }
    pen.fillStyle = l.paint[0];
    pen.fill(p);
    pen.shadowBlur = 0;
    pen.save(); // light from the left, and a wet foot
    pen.clip(p);
    const g = pen.createLinearGradient(0, -760, 0, 20);
    g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(0.3, 'rgba(255,255,255,.05)'); g.addColorStop(0.72, 'rgba(10,50,80,0)'); g.addColorStop(1, 'rgba(10,50,80,.34)');
    pen.fillStyle = g; pen.fillRect(-60, -900, 1400, 1100);
    pen.restore();
    pen.restore();
  }
  let last = 0;
  /** t: seconds. wave(x): how high the water is there. foam and tint: colors as text. */
  function draw(pen, t, { left, right, wave, foam, night }) {
    const dt = Math.min(0.05, Math.max(0, t - last)); last = t;
    if (!calm.matches && dt) { const parts = Math.ceil(dt / 0.012); for (let i = 0; i < parts; i++) step(dt / parts, t); }
    const all = [...leaving, ...list];
    if (!all.length && !drops.length) return;
    // in the water: the same letters upside down, cut into bands that slide
    for (let i = 0; i < 6; i++) {
      const y = LINE + i * 13;
      pen.save();
      pen.beginPath(); pen.rect(left, y + wave(middle) * 0.3, right - left, 13.5); pen.clip();
      pen.globalAlpha = 0.42 - i * 0.055;
      pen.translate(Math.sin(t * 1.7 + i * 1.1) * (2 + i * 2.2), 0);
      for (const l of all) {
        const k = (l.size || size) / 1000;
        pen.save(); pen.translate(l.x, LINE + 6 - l.y * 0.55); pen.scale(k, -k * (l.tall || tall) * 0.5); pen.rotate(l.r); pen.translate(-glyphs[l.ch][0] / 2, 0);
        pen.fillStyle = l.paint[0]; pen.fill(shape(l.ch)); pen.restore();
      }
      pen.restore();
    }
    // above the water
    pen.save();
    pen.beginPath(); pen.moveTo(left, -200);
    for (let x = left; x <= right + 20; x += 20) pen.lineTo(x, LINE + wave(x) * 0.35);
    pen.lineTo(right + 20, -200); pen.clip();
    for (const l of all) letter(pen, l, night);
    pen.restore();
    // foam where each letter stands, rings and drops
    pen.lineCap = 'round';
    for (const l of all) {
      if (l.y > high() * 0.9) continue;
      const half = l.wide * 0.46;
      pen.strokeStyle = foam; pen.lineWidth = 4.5; pen.globalAlpha = 0.85;
      pen.beginPath();
      for (let i = 0; i <= 10; i++) { const x = l.x - half + (i / 10) * half * 2 + 8; const y = LINE + wave(x) * 0.35 + Math.sin(i * 1.4 + t * 2.4 + l.of) * 2 + 1; if (i) pen.lineTo(x, y); else pen.moveTo(x, y); }
      pen.stroke();
    }
    pen.lineWidth = 3;
    for (const r of rings) {
      pen.globalAlpha = 0.7 * (1 - r.age / 1.8); pen.strokeStyle = foam;
      pen.beginPath(); pen.ellipse(r.x, LINE + 8, r.half + r.age * 70, 7 + r.age * 15, 0, 0, 7); pen.stroke();
    }
    pen.globalAlpha = 0.95; pen.fillStyle = '#fff';
    pen.beginPath();
    for (const d of drops) { pen.moveTo(d.x + d.r, d.y); pen.ellipse(d.x, d.y, d.r, d.r * 1.15, 0, 0, 7); }
    pen.fill();
    pen.globalAlpha = 1;
  }
  const under = (p) => list.find((l) => !l.under && Math.abs(p.x - l.x) < l.wide * 0.5 && p.y < LINE && p.y > LINE - high() - 14 && p.y > LINE + l.y - high() - 14);
  /** A press on a letter throws it out of the water. */
  function poke(p) {
    const l = under(p);
    if (!l) return false;
    if (!calm.matches) { l.v = -1150; l.w += (Math.random() < 0.5 ? -1 : 1) * 5.5; l.up = true; splash(l, 420); }
    play('pluck');
    return true;
  }
  let near = null;
  /** A pointer passing by makes the letter bob. */
  function pass(p) {
    const l = under(p) || null;
    if (l && l !== near && !calm.matches) { l.v -= 190; l.w += (p.x < l.x ? 1 : -1) * 1.3; }
    near = l;
    return !!l;
  }

  // ---- the office makes four things with the word ----
  let asked = 0;
  function remake() {
    const turn = ++asked;
    const text = tidy(input.value || input.placeholder).trim() || 'aloha';
    const things = made(text);
    ['sign', 'poster', 'postcard', 'title'].forEach((key, i) => setTimeout(() => {
      if (turn !== asked) return;
      const box = $(`made-${key}`);
      const picture = box.querySelector('image');
      const url = `data:image/svg+xml,${encodeURIComponent(things[key].svg())}`;
      const next = picture.cloneNode();
      next.setAttribute('href', url);
      box.append(next);
      box.classList.remove('new'); void box.getBoundingClientRect(); box.classList.add('new');
      setTimeout(() => picture.remove(), 260);
      box.closest('a').setAttribute('href', things[key].href);
      const link = document.querySelector(`[data-made=${key}]`);
      if (link) link.setAttribute('href', things[key].href);
    }, calm.matches ? 0 : 240 + i * 130));
    office.setAttribute('data-word', text);
  }
  let later = 0;
  function change(quick) {
    const text = tidy(input.value);
    if (text !== input.value) input.value = text;
    set(text, { quick });
    clearTimeout(later); later = setTimeout(remake, quick ? 260 : 0);
    if (globalThis.Sea) globalThis.Sea.once();
  }

  // ---- a short show, until someone does something: three words, then it rests ----
  const WORDS = ['surf’s up', 'ship it', 'big idea', 'hello mom', 'why not', 'road trip', 'jelly', 'taco night', 'banana', 'moonshot', 'wahoo', 'good dog', 'zigzag', 'lift off', 'Friday', 'it works'].map(tidy);
  const button = $('surprise');
  let show = [];
  let pick = Math.floor(Math.random() * WORDS.length);
  const label = () => { button.textContent = show.length ? 'Stop the show' : 'Surprise me'; };
  function stop() {
    if (!show.length) return;
    show.forEach(clearTimeout); show = []; label();
    // a word that was half typed gets finished, so the gray word and the sea agree
    if (!input.value) { input.placeholder = goal; set(goal); remake(); }
  }
  let goal = 'aloha';
  function perform(words) {
    let at = 0;
    const then = (ms, act) => { at += ms; show.push(setTimeout(act, at)); };
    for (const next of words) {
      then(0, () => { goal = next; });
      then(3600, () => { input.placeholder = ''; set(''); });
      then(330, () => {});
      [...next].forEach((_, i) => then(105, () => { input.placeholder = next.slice(0, i + 1); set(input.placeholder, { quick: true }); if (i === next.length - 1) remake(); }));
    }
    then(300, () => { show = []; label(); });
    label();
  }
  input.addEventListener('input', () => { stop(); change(true); });
  input.addEventListener('focus', () => { if (show.length) stop(); if (input.value) input.select(); });
  input.form.addEventListener('submit', (event) => { event.preventDefault(); stop(); input.blur(); list.forEach((l, i) => setTimeout(() => poke({ x: l.x, y: LINE - 20 }), i * 70)); });
  button.addEventListener('click', () => {
    if (show.length) { stop(); return; }
    pick = (pick + 1 + Math.floor(Math.random() * (WORDS.length - 2))) % WORDS.length;
    input.value = WORDS[pick];
    change(false);
  });
  button.hidden = false;

  globalThis.BigWord = {
    draw, poke, pass, stop,
    /** middle and room: where the word may stand, in the picture's own units */
    fit(m, wide) { middle = m; room = wide; place(true); },
    start() {
      const link = new URLSearchParams(location.hash.slice(1)).get('word');
      input.value = tidy(link);
      input.placeholder = 'aloha';
      set(input.value || 'aloha');
      if (link) remake();
      else if (!calm.matches) perform(['ship it', 'why not', 'aloha']);
    },
    get busy() { return !!(drops.length || leaving.length || list.some((l) => l.wait > 0 || Math.abs(l.v) > 30)); },
    LONGEST, SEA,
  };
})();
