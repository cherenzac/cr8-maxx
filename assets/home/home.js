/* The front page: a live sea, a sun you can drag, a radio and a lamp that work, and what a typed word does outside.
   Without this script the page is whole: a still picture, a list of projects and a list of insights. */
(function () {
  'use strict';
  const { calm, play, surf, sound, toast } = globalThis.Cr8;
  const $ = (id) => document.getElementById(id);
  const two = (v) => String(v).padStart(2, '0');

  const now = new Date();
  const { Scenery } = globalThis;

  // ---- light: four color tables, mixed by the time of day ----
  const LIGHT = globalThis.OfficeLight;
  const read = (color) => {
    if (color === 'transparent') return null;
    if (color[0] === '#') return [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)).concat(1);
    const list = color.match(/[\d.]+/g);
    return list ? list.map(Number).concat(1).slice(0, 4) : null;
  };
  const tables = Object.fromEntries(
    Object.entries(LIGHT).map(([hour, table]) => [
      hour,
      Object.fromEntries(
        Object.entries(table)
          .filter(([k]) => k !== 'sun-y')
          .map(([k, v]) => [k, read(v)]),
      ),
    ]),
  );
  const names = Object.keys(tables.sunset);
  // hour of the day, and the table it shows. Between two of them the colors mix.
  const STOPS = [
    [0, 'night'],
    [5, 'night'],
    [6.2, 'sunset'],
    [7.4, 'morning'],
    [9.4, 'morning'],
    [11, 'day'],
    [15.6, 'day'],
    [17.4, 'sunset'],
    [18.3, 'sunset'],
    [19.6, 'night'],
    [24, 'night'],
  ];
  const mix = (a, b, t) => {
    const from = a || (b ? [...b.slice(0, 3), 0] : [0, 0, 0, 0]);
    const to = b || [...from.slice(0, 3), 0];
    return from.map((v, i) => v + (to[i] - v) * t);
  };
  const write = ([r, g, b, a]) =>
    a >= 0.999 ? `rgb(${r | 0} ${g | 0} ${b | 0})` : `rgb(${r | 0} ${g | 0} ${b | 0}/${a.toFixed(3)})`;
  const lightAt = (time) => {
    let i = 0;
    while (STOPS[i + 1][0] < time) i++;
    const t = (time - STOPS[i][0]) / (STOPS[i + 1][0] - STOPS[i][0]);
    const [a, b] = [tables[STOPS[i][1]], tables[STOPS[i + 1][1]]];
    return {
      colors: Object.fromEntries(names.map((k) => [k, mix(a[k], b[k], t)])),
      main: STOPS[t < 0.5 ? i : i + 1][1],
      night: (STOPS[i][1] === 'night' ? 1 - t : 0) + (STOPS[i + 1][1] === 'night' ? t : 0),
    };
  };

  const office = $('office');
  const root = document.documentElement;
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const sun = office.querySelector('.sun');
  const moon = office.querySelector('.moon');
  const slider = $('hour');
  const orb = $('orb');
  const track = slider.parentElement;
  const HORIZON = 372;
  let time = 12; // hours, 0 to 24
  let colors = {};
  let lamp = null; // null follows the light outside
  // The sun is up from 6 to 18.6. The moon has the rest.
  const sunAt = (t) => ({
    x: 330 + ((t - 6) / 12.6) * 410,
    y: HORIZON - Math.sin(((t - 6) / 12.6) * Math.PI) * 214 + (t < 6 || t > 18.6 ? 80 : 0),
  });
  const moonAt = (t) => {
    const p = ((t < 12 ? t + 24 : t) - 18.9) / 11;
    return { x: 330 + p * 410, y: HORIZON + 50 - Math.sin(p * Math.PI) * 226, up: p > 0 && p < 1 };
  };
  let star = { x: 592, y: 200, up: true };

  function paint() {
    const light = lightAt(time);
    colors = light.colors;
    if (dark.matches) {
      colors.roof = [255, 107, 53, 1];
      colors['roof-line'] = [201, 67, 26, 1];
    }
    if (lamp !== null) colors['lamp-glow'] = lamp ? [255, 220, 130, 0.42] : null;
    for (const k of names) office.style.setProperty(`--${k}`, colors[k] ? write(colors[k]) : 'transparent');
    office.dataset.hour = light.main;
    root.dataset.hour = light.main;
    if (dark.matches) root.style.removeProperty('--roof');
    else root.style.setProperty('--roof', write(colors.roof));
    const s = sunAt(time);
    const m = moonAt(time);
    // The sun turns orange as it gets close to the water.
    const low = Math.max(0, 1 - (HORIZON - s.y) / 90);
    sun.style.fill = write(mix(read(LIGHT.day.sun), [255, 170, 84, 1], Math.min(1, low * 0.8)));
    sun.setAttribute('cx', s.x);
    sun.style.cy = `${s.y}px`;
    moon.style.opacity = m.up ? Math.min(1, light.night * 1.4) : 0;
    moon.setAttribute('transform', `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)})`);
    star =
      s.y < HORIZON + 40 && time >= 6 && time <= 18.6
        ? { ...s, up: true, sun: true }
        : { x: m.x, y: m.y, up: m.up, sun: false };
    const isOn = !!(colors['lamp-glow'] && colors['lamp-glow'][3] > 0.05);
    $('lamp').setAttribute('aria-pressed', String(isOn));
    if (!moving) still();
    place();
  }
  const height = (t) => 46 - 32 * Math.sin(((t - 6) / 24) * 2 * Math.PI);
  function place() {
    const wide = track.clientWidth - 44;
    orb.style.setProperty('--x', `${(time / 24) * wide}px`);
    orb.style.setProperty('--y', `${height(time) - 22}px`);
    orb.style.setProperty('--orb', star.sun ? '#ffd23f' : '#dfe6ee');
    slider.value = Math.round(time * 60);
    const near = document.querySelector('.hours [aria-current]');
    if (near) near.removeAttribute('aria-current');
    const main = office.dataset.hour;
    const button = [...document.querySelectorAll('.hours button')].find((b) => b.textContent.toLowerCase() === main);
    if (button && !(main === 'sunset' && time < 12)) button.setAttribute('aria-current', 'true');
  }
  let line = '';
  for (let i = 0; i <= 96; i++) line += `${i ? 'L' : 'M'}${i * 10} ${height(i / 4).toFixed(1)}`;
  track.querySelector('.arc').setAttribute('d', line);
  track.querySelector('.under').setAttribute('d', `${line}V46H0Z`.replace('V46H0Z', 'L960 46L0 46Z'));

  // ---- the clock in Hawaii, until someone picks a time ----
  const clock = $('clock');
  const back = $('now');
  let picked = false;
  const spoken = (t) => {
    const at = Math.round(t * 60) % 1440;
    const h = Math.floor(at / 60);
    return `${h % 12 || 12}:${two(at % 60)} ${h < 12 ? 'AM' : 'PM'}`;
  };
  const hawaii = () => {
    const [h, m] = new Date()
      .toLocaleTimeString('en-GB', { timeZone: 'Pacific/Honolulu', hour: '2-digit', minute: '2-digit' })
      .split(':')
      .map(Number);
    return (h % 24) + m / 60;
  };
  const tell = () => {
    clock.textContent =
      picked || lent !== null
        ? `It is ${spoken(time)} in the office now. In Hawaii it is ${spoken(hawaii())}.`
        : `This office is in Hawaii, where it is ${spoken(time)}. Drag the sun to change the time.`;
    slider.setAttribute('aria-valuetext', spoken(time));
  };
  let glide = 0;
  function setTime(next, smooth, slow = 1) {
    cancelAnimationFrame(glide);
    const to = ((next % 24) + 24) % 24;
    if (!smooth || calm.matches) {
      time = to;
      paint();
      tell();
      return;
    }
    const from = time;
    const start = performance.now();
    const long = (500 + Math.abs(to - from) * 90) * slow;
    (function step(at) {
      const t = Math.max(0, Math.min(1, (at - start) / long)); // a slow frame can carry a time from before the start
      time = from + (to - from) * (1 - (1 - t) ** 3);
      paint();
      if (t < 1) glide = requestAnimationFrame(step);
      else tell();
    })(start);
  }
  const pick = (t, smooth, slow) => {
    picked = true;
    lent = null;
    back.hidden = false;
    lamp = null;
    setTime(t, smooth, slow);
  };
  let lent = null; // the time to go back to, after the sun came out to smile
  function tick() {
    if (!picked && lent === null) setTime(hawaii());
    else tell();
  }
  $('light').hidden = false;
  slider.addEventListener('input', () => pick(slider.value / 60));
  document.querySelectorAll('.hours button').forEach((b) => {
    b.style.setProperty('--at', `${(b.dataset.hour / 1440) * 100}%`);
    b.addEventListener('click', () => pick(b.dataset.hour / 60, true));
  });
  back.addEventListener('click', () => {
    picked = false;
    lent = null;
    back.hidden = true;
    lamp = null;
    setTime(hawaii(), true);
  });

  // ---- where a point on the screen is in the picture ----
  function spot(event) {
    const box = office.getBoundingClientRect();
    const k = Math.max(box.width / 1600, box.height / 720);
    return {
      x: (event.clientX - box.left - box.width / 2) / k + 800,
      y: (event.clientY - box.top - box.height) / k + 720,
      k,
    };
  }
  const onStar = (p) => star.up && Math.hypot(p.x - star.x, p.y - star.y) < 84;
  let hold = null;
  office.addEventListener('pointerdown', (event) => {
    const p = spot(event);
    if (event.target.closest('a,.press') || event.button) return;
    if (onStar(p)) {
      hold = { x: p.x, time };
      cancelAnimationFrame(glide);
      office.setPointerCapture(event.pointerId);
      office.classList.add('holding');
      event.preventDefault();
    }
  });
  office.addEventListener('pointermove', (event) => {
    const p = spot(event);
    if (hold) {
      pick(hold.time + ((p.x - hold.x) / 410) * 12.6);
      return;
    }
    if (event.pointerType === 'mouse') {
      office.classList.toggle('near-sun', !event.target.closest('a,.press') && onStar(p));
      if (!calm.matches) {
        office.style.setProperty('--px', (-(p.x - 800) / 800).toFixed(3));
        office.style.setProperty('--py', (-(p.y - 360) / 720).toFixed(3));
      }
    }
  });
  const letGo = () => {
    if (hold) {
      hold = null;
      office.classList.remove('holding');
      play('tick');
    }
  };
  office.addEventListener('pointerup', letGo);
  office.addEventListener('pointercancel', letGo);
  office.addEventListener('click', (event) => {
    if (event.target.closest('a,.press')) return;
    const p = spot(event);
    if (p.y > HORIZON + 6 && p.y < 560 && !onStar(p)) {
      rings.push({ x: p.x, y: p.y, at: performance.now() });
      play('drop');
      if (!moving) still();
    }
  });

  // ---- the radio and the lamp ----
  const button = (el, act) => {
    el.addEventListener('click', act);
    el.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        act();
      }
    });
  };
  button($('radio'), () => sound.set(!sound.on));
  button($('lamp'), () => {
    lamp = $('lamp').getAttribute('aria-pressed') !== 'true';
    paint();
  });
  let sea = null;
  let tune = 0;
  let touched = false;
  function listen() {
    const wanted = sound.on && touched && seen && !document.hidden;
    if (wanted && !sea) {
      sea = surf();
      tune = setInterval(() => {
        if (Math.random() < 0.75) play('pluck');
      }, 1700);
    }
    if (!wanted && sea) {
      sea.stop();
      sea = null;
      clearInterval(tune);
    }
  }
  sound.watch((on) => {
    $('radio').setAttribute('aria-pressed', String(on));
    listen();
  });
  // Browsers allow sound only after a press, so a remembered "on" waits for one.
  addEventListener(
    'pointerdown',
    () => {
      touched = true;
      setTimeout(listen, 0);
    },
    { passive: true },
  );
  addEventListener('keydown', () => {
    touched = true;
    setTimeout(listen, 0);
  });

  // ---- the sea: three bands of water, each the sum of two waves ----
  const water = $('water');
  const font = getComputedStyle(document.querySelector('h1')).fontFamily;
  const pen = water.getContext('2d');
  const rings = [];
  let moving = false;
  let seen = true;
  let view = { k: 1, x: 0, y: 0 };
  let middle = 700; // the middle of the open sea
  function fit() {
    const [w, h] = [office.clientWidth, office.clientHeight];
    const sharp = Math.min(devicePixelRatio || 1, w < 700 ? 1.5 : 1.25);
    water.width = Math.round(w * sharp);
    water.height = Math.round(h * sharp);
    const k = Math.max(w / 1600, h / 720) * sharp;
    view = { k, x: water.width / 2 - 800 * k, y: water.height - 720 * k };
    const wide = water.width / k; // how much of the picture is on the screen
    middle = wide > 1250 ? 700 : 760;
    place();
    if (!moving) still();
  }
  const spread = (seed) => {
    let s = seed;
    return () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
  };
  const rng = spread(41);
  const swells = Array.from({ length: 24 }, () => ({
    x: rng() * 1700,
    y: HORIZON + 16 + rng() ** 0.8 * 190,
    go: 6 + rng() * 10,
    of: rng() * 9,
  }));
  const lens = (x, y, half, tall) => {
    pen.moveTo(x - half, y);
    pen.quadraticCurveTo(x, y - tall, x + half, y);
    pen.quadraticCurveTo(x, y + tall, x - half, y);
  };
  const TOPS = [
    { y: 44, a: 9, k: 0.0076, w: 0.55 },
    { y: 104, a: 13, k: 0.0058, w: 0.8 },
  ];
  const lift = (b, x, t) =>
    b.a * (Math.sin(x * b.k + t * b.w) * 0.65 + Math.sin(x * b.k * 2.3 - t * b.w * 1.4 + 1) * 0.35);
  // Humpback whales winter in Hawaii, so from December to April one shows its tail now and then.
  const whales = [11, 0, 1, 2, 3].includes(now.getMonth());
  function draw(t) {
    if (!colors['sea-far']) return;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, water.width, water.height);
    pen.setTransform(view.k, 0, 0, view.k, view.x, view.y);
    const [left, right] = [-view.x / view.k, (water.width - view.x) / view.k];
    pen.fillStyle = write(colors['sea-far']);
    pen.fillRect(left, HORIZON, right - left, 240);
    if (whales && !Scenery.busy) {
      const beat = (t + 24) % 38;
      if (beat < 5) {
        const up = Math.sin((beat / 5) * Math.PI) * 30;
        pen.save();
        pen.beginPath();
        pen.rect(left, HORIZON - 60, right, 60 + 44 + lift(TOPS[0], 640, t));
        pen.clip();
        pen.translate(640 + beat * 3, HORIZON + 62 - up);
        pen.rotate(-0.12 + beat * 0.05);
        pen.fillStyle = write(mix(colors['sea-near'], [16, 24, 40, 1], 0.55));
        pen.beginPath();
        pen.moveTo(-5, 40);
        pen.quadraticCurveTo(-4, 12, -5, 6);
        pen.quadraticCurveTo(-24, 6, -34, -10);
        pen.quadraticCurveTo(-16, -12, 0, -1);
        pen.quadraticCurveTo(16, -12, 34, -10);
        pen.quadraticCurveTo(24, 6, 5, 6);
        pen.quadraticCurveTo(4, 12, 5, 40);
        pen.fill();
        pen.restore();
      }
    }
    TOPS.forEach((b, i) => {
      pen.fillStyle = write(colors[i ? 'sea-near' : 'sea-mid']);
      pen.beginPath();
      pen.moveTo(left, 612);
      for (let x = left; x <= right + 16; x += 16) pen.lineTo(x, HORIZON + b.y + lift(b, x, t));
      pen.lineTo(right + 16, 612);
      pen.fill();
    });
    pen.fillStyle = write(colors.swell);
    pen.beginPath();
    for (const s of swells) {
      const x = left - 60 + ((s.x + t * s.go) % (right - left + 120));
      const grow = 0.55 + 0.45 * Math.sin(t * 0.7 + s.of);
      const half = (12 + (s.y - HORIZON) * 0.26) * grow;
      if (half > 2) lens(x, s.y + Math.sin(t * 0.9 + s.of) * 3, half, 2.6);
    }
    pen.fill();
    if (star.up && star.y < HORIZON + 20) {
      pen.fillStyle = write(mix(colors.glint, star.sun ? [255, 222, 150, 1] : colors.glint, 0.35));
      pen.beginPath();
      const reach = star.sun ? 1 : 0.62;
      for (let i = 0; i < 19; i++) {
        const y = HORIZON + 5 + i * 8.4;
        const half = ((50 - i * 1.3) * (0.62 + 0.38 * Math.sin(t * (1.1 + (i % 4) * 0.23) + i * 2.1)) + i * 2) * reach;
        lens(star.x + Math.sin(t * 0.8 + i * 1.7) * (4 + i * 0.7), y, half, 4.4);
      }
      pen.fill();
    }
    // Everything out there takes some color from the light, so it belongs to the same hour.
    const tint = (color, k) => write(mix(read(color), colors.cloud, Math.min(0.7, k + (star.sun ? 0 : 0.12))));
    Scenery.draw(pen, t, {
      left,
      right,
      middle,
      tint,
      calm: calm.matches,
      cloud: write(colors.cloud),
      foam: write(mix(colors.foam, [255, 255, 255, 1], 0.6)),
      font,
    });
    face(Scenery.smile(t, calm.matches));
    for (let i = rings.length - 1; i >= 0; i--) {
      const age = (performance.now() - rings[i].at) / 1000;
      if (age > 2.2) {
        rings.splice(i, 1);
        continue;
      }
      for (const late of [0, 0.22, 0.44]) {
        const a = age - late;
        if (a <= 0 || a > 1.7) continue;
        pen.strokeStyle = `rgb(255 255 255/${(0.75 * (1 - a / 1.7)).toFixed(2)})`;
        pen.lineWidth = 3;
        pen.beginPath();
        pen.ellipse(rings[i].x, rings[i].y, 14 + a * 64, 4 + a * 17, 0, 0, 7);
        pen.stroke();
      }
    }
  }
  const still = () => {
    draw(12);
  };
  // ---- the smile: a face on the sun, or on the moon ----
  const smile = office.querySelector('.smile');
  function face(much) {
    if (much)
      smile.setAttribute(
        'transform',
        `translate(${star.x.toFixed(1)} ${star.y.toFixed(1)}) scale(${star.sun ? 1 : 0.76})`,
      );
    smile.style.opacity = much;
    if (!much && lent !== null && !Scenery.busy) giveBack();
  }
  function giveBack() {
    const to = lent;
    lent = null;
    setTime(to === 'now' ? hawaii() : to, true, 2.4);
  }
  /** A new word: some words also ask for another time of day. */
  globalThis.Outside = {
    begin(one) {
      if (lent !== null && one.act !== 'smile') giveBack();
      if (one.hour) pick(one.hour, true, 2);
      // The palm or a window post can hide the sun. To smile, it comes out where everyone can see it, and later goes back.
      if (one.act === 'smile' && !(star.sun && star.x > 575 && star.x < 690)) {
        if (lent === null) lent = picked ? time : 'now';
        setTime(15.3, true, 2.4);
      }
      if (!moving) still();
    },
  };
  let last = 0;
  function loop(at) {
    if (!moving) return;
    requestAnimationFrame(loop);
    if (at - last < (Scenery.busy ? 12 : 31)) return; // water needs about 30 pictures a second, things that move need more
    last = at;
    draw(at / 1000);
    if (sea) sea.height(0.5 + 0.5 * Math.sin((at / 1000) * TOPS[1].w));
  }
  function run() {
    const should = seen && !document.hidden && !calm.matches;
    if (should && !moving) {
      moving = true;
      requestAnimationFrame(loop);
    } else if (!should) {
      moving = false;
      still();
    }
    listen();
  }
  new ResizeObserver(fit).observe(office);
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    run();
  }).observe(office);
  document.addEventListener('visibilitychange', run);
  calm.addEventListener('change', run);
  dark.addEventListener('change', paint);
  tick();
  tell();
  setInterval(tick, 20000);

  // ---- a link that carries the word ----
  const send = $('send');
  send.hidden = false;
  send.addEventListener('click', async () => {
    const word = ($('word').value || $('word').placeholder).trim() || 'aloha';
    const link = `${location.origin}${location.pathname}#word=${encodeURIComponent(word)}`;
    try {
      await navigator.clipboard.writeText(link);
      toast(`Link copied. Whoever opens it sees what "${word}" does outside.`);
      play('done');
    } catch {
      toast('Copying is blocked here, so the link is in your address bar.');
      history.replaceState(null, '', link);
    }
  });

  // ---- show the projects for one group. The cards that stay slide to their new places. ----
  const kinds = $('kinds');
  kinds.hidden = false;
  kinds.addEventListener('change', () => {
    const kind = kinds.elements.kind.value;
    const items = [...document.querySelectorAll('.projects li')];
    const apply = () =>
      items.forEach((li) => {
        li.hidden = !!kind && !li.dataset.for.split(' ').includes(kind);
      });
    if (calm.matches || !items[0].animate) {
      apply();
      return;
    }
    const before = new Map(items.filter((li) => !li.hidden).map((li) => [li, li.getBoundingClientRect()]));
    apply();
    const spring = getComputedStyle(root).getPropertyValue('--spring').trim() || 'ease-out';
    items
      .filter((li) => !li.hidden)
      .forEach((li) => {
        const was = before.get(li);
        const is = li.getBoundingClientRect();
        const from = was
          ? {
              transform: `translate(${was.left - is.left}px,${was.top - is.top}px) scale(${was.width / is.width})`,
              transformOrigin: '0 0',
            }
          : { transform: 'scale(.9)', opacity: 0 };
        li.animate([from, { transform: 'none', transformOrigin: was ? '0 0' : '50% 50%', opacity: 1 }], {
          duration: 620,
          easing: spring,
        });
      });
  });
})();
