/* The live pieces on the Patterns page. Each block stands alone, so any of them can be copied out. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const { calm, play, roll, toast, done } = globalThis.Cr8;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // ---- numbers that roll ----
  let people = 1240;
  document.querySelectorAll('[data-add]').forEach((b) =>
    b.addEventListener('click', () => {
      people = clamp(people + Number(b.dataset.add), 0, 99999);
      roll($('number'), people);
    }),
  );
  roll($('number'), people);

  // ---- the curve: handles in, one line of CSS out ----
  let ease = [0.22, 1, 0.36, 1];
  const X = (v) => 50 + v * 220;
  const Y = (v) => 280 - v * 200;
  const short = (v) => String(Math.round(v * 100) / 100).replace(/^(-?)0\./, '$1.');
  const css = () => `cubic-bezier(${ease.map(short).join(', ')})`;
  const boat = $('boat');
  const bead = $('bead');
  let sailing = [];
  function curve() {
    const [a, b, c, d] = ease;
    $('line').setAttribute('d', `M50 280C${X(a)} ${Y(b)} ${X(c)} ${Y(d)} 270 80`);
    $('arms').setAttribute('d', `M50 280L${X(a)} ${Y(b)}M270 80L${X(c)} ${Y(d)}`);
    [
      [$('k1'), a, b],
      [$('k2'), c, d],
    ].forEach(([k, x, y]) => {
      k.style.left = `${(X(x) / 320) * 100}%`;
      k.style.top = `${(Y(y) / 330) * 100}%`;
      k.title = `${short(x)}, ${short(y)}`;
    });
    $('css').textContent = css();
  }
  function sail() {
    sailing.forEach((s) => s.cancel());
    const across = boat.parentElement.clientWidth - 90;
    if (calm.matches) {
      boat.style.transform = `translateX(${across}px)`;
      return;
    }
    const options = { duration: 1500, fill: 'forwards' };
    // The dot goes right at a steady pace, because that is time, and up by the curve, because that is distance.
    sailing = [
      boat.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${across}px)` }], {
        ...options,
        easing: css(),
      }),
      bead.animate([{ cx: '50px' }, { cx: '270px' }], options),
      bead.animate([{ cy: '280px' }, { cy: '80px' }], { ...options, easing: css() }),
    ];
  }
  [
    ['k1', 0],
    ['k2', 2],
  ].forEach(([id, at]) => {
    const knob = $(id);
    const set = (x, y) => {
      ease[at] = clamp(x, 0, 1);
      ease[at + 1] = clamp(y, -0.2, 1.36);
      document.querySelectorAll('[name=ease]').forEach((r) => {
        r.checked = false;
      });
      curve();
    };
    knob.addEventListener('pointerdown', (e) => {
      knob.setPointerCapture(e.pointerId);
      e.preventDefault();
      knob.focus();
    });
    knob.addEventListener('pointermove', (e) => {
      if (!knob.hasPointerCapture(e.pointerId)) return;
      const box = $('graph').getBoundingClientRect();
      set(
        (((e.clientX - box.left) / box.width) * 320 - 50) / 220,
        (280 - ((e.clientY - box.top) / box.height) * 330) / 200,
      );
    });
    knob.addEventListener('pointerup', sail);
    knob.addEventListener('keydown', (e) => {
      const move = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] }[e.key];
      if (!move) return;
      e.preventDefault();
      set(ease[at] + move[0], ease[at + 1] + move[1]);
      sail();
    });
  });
  document.querySelectorAll('[name=ease]').forEach((r) =>
    r.addEventListener('change', () => {
      ease = r.value.split(',').map(Number);
      curve();
      sail();
    }),
  );
  $('sail').addEventListener('click', sail);
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(css());
      done();
      toast('Copied the CSS.');
    } catch {
      toast('This browser did not allow the copy.');
    }
  });
  curve();
  new IntersectionObserver(
    (seen, eye) => {
      if (seen[0].isIntersecting) {
        sail();
        eye.disconnect();
      }
    },
    { threshold: 0.9 },
  ).observe(boat.parentElement);

  // ---- cards that make room ----
  const tiles = $('tiles');
  const nameOf = (li) => li.querySelector('img').alt;
  const tell = (li) => {
    $('tiles-say').textContent =
      `${nameOf(li)} is number ${[...tiles.children].indexOf(li) + 1} of ${tiles.children.length}.`;
  };
  tiles.addEventListener('pointerdown', (e) => {
    const li = e.target.closest('li');
    if (!li || e.button) return;
    const all = [...tiles.children];
    const from = all.indexOf(li);
    const pitch = all[1].offsetLeft - all[0].offsetLeft;
    let to = from;
    li.classList.add('held');
    play('tick');
    li.firstChild.setPointerCapture(e.pointerId);
    const move = (m) => {
      const dx = m.clientX - e.clientX;
      li.style.transform = `translate(${dx}px,${clamp(m.clientY - e.clientY, -60, 60)}px)`;
      const next = clamp(Math.round(from + dx / pitch), 0, all.length - 1);
      if (next === to) return;
      to = next;
      play('tick');
      all.forEach((other, i) => {
        if (other !== li)
          other.style.transform =
            i > from && i <= to ? `translateX(${-pitch}px)` : i < from && i >= to ? `translateX(${pitch}px)` : '';
      });
    };
    const drop = () => {
      li.firstChild.removeEventListener('pointermove', move);
      ['pointerup', 'pointercancel'].forEach((name) => li.firstChild.removeEventListener(name, drop));
      const was = li.getBoundingClientRect();
      li.classList.remove('held');
      all.forEach((other) => {
        other.style.transition = 'none';
        other.style.transform = '';
      });
      if (to !== from) tiles.insertBefore(li, to > from ? all[to].nextSibling : all[to]);
      const now = li.getBoundingClientRect();
      void tiles.offsetWidth;
      all.forEach((other) => {
        other.style.transition = '';
      });
      if (!calm.matches)
        li.animate(
          [
            { transform: `translate(${was.left - now.left}px,${was.top - now.top}px)`, zIndex: 2 },
            { transform: 'none', zIndex: 2 },
          ],
          { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' },
        );
      li.firstChild.focus({ preventScroll: true });
      tell(li);
      if (to !== from) play('drop');
    };
    li.firstChild.addEventListener('pointermove', move);
    ['pointerup', 'pointercancel'].forEach((name) => li.firstChild.addEventListener(name, drop));
  });
  tiles.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    const li = e.target.closest('li');
    if (!by || !li) return;
    e.preventDefault();
    const other = by < 0 ? li.previousElementSibling : li.nextElementSibling;
    if (!other) {
      play('no');
      return;
    }
    const before = [li, other].map((x) => x.offsetLeft);
    tiles.insertBefore(by < 0 ? li : other, by < 0 ? other : li);
    if (!calm.matches)
      [li, other].forEach((x, i) =>
        x.animate([{ transform: `translateX(${before[i] - x.offsetLeft}px)` }, { transform: 'none' }], {
          duration: 380,
          easing: 'cubic-bezier(.22,1,.36,1)',
        }),
      );
    li.firstChild.focus();
    play('tick');
    tell(li);
  });

  // ---- the same picture, bigger ----
  $('wall').addEventListener('click', (e) => {
    const small = e.target.closest('button');
    if (!small) return;
    const stage = $('wall').parentElement;
    const big = Object.assign(document.createElement('button'), { type: 'button', className: 'open-pic' });
    big.setAttribute('aria-label', 'Close the picture');
    big.append(Object.assign(new Image(), { src: small.dataset.pic, alt: '' }));
    const way = () => {
      const a = small.getBoundingClientRect();
      const b = stage.getBoundingClientRect();
      const cut = (t, r, l, u) => `inset(${t}px ${r}px ${u}px ${l}px round 8px)`;
      // Scale the whole picture down onto the small one, and cut it to the small one's shape.
      const scale = Math.max(a.width / b.width, a.height / b.height);
      const x = a.left + a.width / 2 - (b.left + b.width / 2);
      const y = a.top + a.height / 2 - (b.top + b.height / 2);
      const trimX = (b.width - a.width / scale) / 2;
      const trimY = (b.height - a.height / scale) / 2;
      return [
        { transform: `translate(${x}px,${y}px) scale(${scale})`, clipPath: cut(trimY, trimX, trimX, trimY) },
        { transform: 'none', clipPath: cut(0, 0, 0, 0) },
      ];
    };
    const options = { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' };
    stage.append(big);
    small.style.visibility = 'hidden';
    if (!calm.matches) big.animate(way(), options);
    big.focus({ preventScroll: true });
    const close = () => {
      const end = () => {
        big.remove();
        small.style.visibility = '';
        small.focus({ preventScroll: true });
      };
      if (calm.matches) end();
      else big.animate(way().reverse(), { ...options, fill: 'forwards' }).finished.then(end);
    };
    big.addEventListener('click', close, { once: true });
    big.addEventListener('keydown', (k) => {
      if (k.key === 'Escape') big.click();
    });
  });

  // ---- show the work, then ask ----
  const job = [...$('job').children];
  const wait = (ms) =>
    new Promise((ok) => {
      setTimeout(ok, ms);
    });
  const state = (i, name) => {
    job[i].className = name;
    if (name)
      job[i].setAttribute(
        'aria-label',
        `${job[i].textContent}: ${{ on: 'working', wait: 'needs your yes', done: 'done', off: 'skipped' }[name]}`,
      );
  };
  const work = async (i) => {
    state(i, 'on');
    await wait(900);
    state(i, 'done');
    play('tick');
  };
  $('start').addEventListener('click', async () => {
    job.forEach((li) => {
      li.className = '';
      li.removeAttribute('aria-label');
    });
    $('start').hidden = true;
    await work(0);
    await work(1);
    state(2, 'wait');
    $('yes').hidden = false;
    $('ok').focus({ preventScroll: true });
    play('pluck');
  });
  const answer = async (yes) => {
    $('yes').hidden = true;
    if (yes) await work(2);
    else state(2, 'off');
    await work(3);
    done();
    $('start').textContent = 'Give it the job again';
    $('start').hidden = false;
    $('start').focus({ preventScroll: true });
  };
  $('ok').addEventListener('click', () => answer(true));
  $('no').addEventListener('click', () => answer(false));

  // ---- undo ----
  $('notes').addEventListener('click', (e) => {
    const li = e.target.closest('button') && e.target.closest('li');
    if (!li || !li.isConnected) return;
    const list = $('notes');
    const slide = (change) => {
      // the rest move up, or down, to their new places
      const before = [...list.children].map((x) => [x, x.offsetTop]);
      change();
      if (!calm.matches)
        before.forEach(([x, top]) => {
          if (x.isConnected && x.offsetTop !== top)
            x.animate([{ transform: `translateY(${top - x.offsetTop}px)` }, { transform: 'none' }], {
              duration: 420,
              easing: 'cubic-bezier(.22,1,.36,1)',
            });
        });
    };
    const next = li.nextElementSibling;
    list.style.minHeight = `${list.offsetHeight}px`;
    slide(() => li.remove());
    play('page');
    toast(`Removed "${li.firstChild.textContent}"`, {
      undo: () => {
        slide(() => list.insertBefore(li, next && next.isConnected ? next : null));
        if (!calm.matches)
          li.animate(
            [
              { transform: 'scale(.9)', opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 380, easing: 'cubic-bezier(.34,1.56,.64,1)' },
          );
        li.querySelector('button').focus();
      },
    });
  });

  // ---- glass: the same picture again, a little bigger, cut to a circle ----
  const lens = $('lens');
  const view = $('glass-ground');
  let spot = [0.55, 0.42];
  function look() {
    const w = view.clientWidth;
    const h = view.clientHeight;
    const size = lens.offsetWidth;
    const cover = Math.max(w / 1600, h / 720); // the picture fills the box, so the lens has to do the same sum
    const zoom = 1.45;
    const x = clamp(spot[0] * w, size / 2, w - size / 2);
    const y = clamp(spot[1] * h, size / 2, h - size / 2);
    lens.style.transform = `translate(${x - size / 2}px,${y - size / 2}px)`;
    const px = x - (w - 1600 * cover) / 2;
    const py = y - (h - 720 * cover) / 2;
    lens.style.backgroundSize = `${1600 * cover * zoom}px ${720 * cover * zoom}px`;
    lens.style.backgroundPosition = `${size / 2 - px * zoom}px ${size / 2 - py * zoom}px`;
  }
  lens.addEventListener('pointerdown', (e) => {
    lens.setPointerCapture(e.pointerId);
  });
  lens.addEventListener('pointermove', (e) => {
    if (!lens.hasPointerCapture(e.pointerId)) return;
    spot = [
      clamp(spot[0] + e.movementX / view.clientWidth, 0, 1),
      clamp(spot[1] + e.movementY / view.clientHeight, 0, 1),
    ];
    look();
  });
  lens.addEventListener('keydown', (e) => {
    const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!m) return;
    e.preventDefault();
    spot = [clamp(spot[0] + m[0] * 0.04, 0, 1), clamp(spot[1] + m[1] * 0.06, 0, 1)];
    look();
  });
  addEventListener('resize', look);
  look();

  // ---- words that arrive, a button that answers ----
  const line = $('arrive');
  const words = line.textContent;
  function arrive() {
    line.textContent = '';
    line.append(Object.assign(document.createElement('span'), { className: 'hush', textContent: words }));
    [...words].forEach((c, i) => {
      const b = document.createElement('i');
      b.setAttribute('aria-hidden', 'true');
      b.textContent = c;
      b.style.setProperty('--i', i);
      line.append(b);
    });
  }
  arrive();
  new IntersectionObserver(
    (seen, eye) => {
      if (seen[0].isIntersecting) {
        arrive();
        eye.disconnect();
      }
    },
    { threshold: 1 },
  ).observe(line);
  $('say').addEventListener('click', arrive);
  const save = $('save');
  const label = (text) => {
    const s = Object.assign(document.createElement('span'), { textContent: text });
    s.setAttribute('role', 'status');
    save.replaceChildren(s);
  };
  save.addEventListener('click', async () => {
    if (save.classList.contains('busy')) return;
    save.classList.add('busy');
    label('Saving');
    await wait(950);
    save.classList.remove('busy');
    save.classList.add('saved');
    label('Saved ✓');
    play('done');
    await wait(1700);
    save.classList.remove('saved');
    label('Save the postcard');
  });

  // ---- tiny sounds, with a line that shows their shape ----
  const SHAPES = {
    tap: [3, 14, 0.2],
    tick: [9, 10, 0.08],
    page: [40, 9, 0.5],
    drop: [4, 24, 0.35],
    pluck: [6, 22, 1],
    done: [8, 20, 0.7],
    no: [2, 22, 0.4],
  };
  const scope = $('scope').firstElementChild;
  let ring = 0;
  $('keys').addEventListener('click', (e) => {
    const key = e.target.closest('button');
    if (!key) return;
    play(key.dataset.sound, true);
    const [waves, high, long] = SHAPES[key.dataset.sound];
    const from = performance.now();
    cancelAnimationFrame(ring);
    const go = (now) => {
      const t = (now - from) / 1000;
      const left = calm.matches ? 0 : Math.max(0, 1 - t / (long + 0.4));
      let d = 'M0 30';
      for (let x = 4; x <= 400; x += 4)
        d += `L${x} ${(30 + Math.sin((x / 400) * waves * 6.283 - t * 18) * high * left * left * Math.sin((x / 400) * 3.1416)).toFixed(1)}`;
      scope.setAttribute('d', d);
      if (left > 0) ring = requestAnimationFrame(go);
    };
    ring = requestAnimationFrame(go);
  });
});
