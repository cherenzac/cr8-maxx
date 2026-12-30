/* Draws each date's poster as it comes near the screen, opens the trail at its newest end, drives the van along it, and shows one kind of thing at a time. */
(function () {
  'use strict';
  const press = globalThis.NightPress;
  const draw = (frame) => {
    frame.innerHTML = press.render(press.forDate(frame.dataset.date));
  };
  const watch = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          draw(entry.target);
          watch.unobserve(entry.target);
        }
    },
    { rootMargin: '400px' },
  );
  document.querySelectorAll('.print').forEach((frame) => watch.observe(frame));

  const walk = document.getElementById('walk');
  const newest = [...walk.querySelectorAll('li:not(.ahead)')].pop();
  walk.scrollLeft = newest.offsetLeft;

  // ---- the van: it drives to the stop you look at, and that stop plays what its project does ----
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const trail = walk.querySelector('.trail');
  const stops = [...trail.querySelectorAll('li:not(.ahead)')];
  const van = document.createElement('div');
  van.className = 'van';
  van.setAttribute('aria-hidden', 'true');
  van.innerHTML =
    '<svg viewBox="0 0 96 62"><path class="beam" d="M86 38L190 26V66L86 46Z"/><path d="M6 14Q6 6 14 6H62Q70 6 74 13L83 28Q90 30 90 38V50H6Z" fill="#fff8ea"/><path d="M6 32H86Q90 34 90 38V50H6Z" fill="#d9532f"/><path d="M14 13H34V27H14ZM40 13H60Q65 13 67 17L73 27H40Z" fill="#8fd0e6"/><path d="M6 30H84" stroke="#1d1f26" stroke-width="2"/><path d="M18 5H52V1H18Z" fill="#8a5436"/><circle cx="87" cy="41" r="3" fill="#ffd23f"/><g class="wheel"><circle cx="24" cy="51" r="10" fill="#1d1f26"/><path d="M24 45V57M18 51H30" stroke="#d4dadd" stroke-width="3"/></g><g class="wheel"><circle cx="71" cy="51" r="10" fill="#1d1f26"/><path d="M71 45V57M65 51H77" stroke="#d4dadd" stroke-width="3"/></g></svg>';
  trail.append(van);
  const wheels = van.querySelectorAll('.wheel');
  const start = stops[0].offsetLeft; // the hill picture begins here and repeats every 520 pixels
  const middle = (li) => li.offsetLeft + li.offsetWidth / 2;
  const hill = (x) => 290 - 24 * Math.sin(((x - start) / 520) * 2 * Math.PI);
  const slope = (x) => Math.atan(-24 * ((2 * Math.PI) / 520) * Math.cos(((x - start) / 520) * 2 * Math.PI));
  let at = middle(newest) - 200;
  let speed = 0;
  let goal = newest;
  let frame = 0;
  let before = 0;
  let playing = null;
  function here(li) {
    if (playing === li) return;
    if (playing) {
      playing.classList.remove('here');
      const old = playing.querySelector('img');
      old.src = old.dataset.still || old.src;
    }
    playing = li;
    if (!li) return;
    li.classList.add('here');
    if (calm.matches) return;
    const image = li.querySelector('img');
    image.dataset.still = image.dataset.still || image.getAttribute('src');
    image.onerror = () => {
      image.onerror = null;
      image.src = image.dataset.still;
    };
    image.src = `${li.querySelector('a').getAttribute('href')}play.svg?${Date.now()}`;
    if (globalThis.Cr8) Cr8.play('tick');
  }
  function place() {
    van.style.transform = `translate(${at - 48}px,${hill(at) - 64}px) rotate(${slope(at)}rad)`;
    wheels.forEach((w) => {
      w.style.transform = `rotate(${at / 11}rad)`;
    });
  }
  function drive(now) {
    const time = Math.min(0.04, (now - before) / 1000 || 0.016);
    before = now;
    const gap = middle(goal) - at;
    speed += (gap * 14 - speed * 7.2) * time;
    at += speed * time;
    van.classList.toggle('back', speed < -30);
    if (Math.abs(gap) < 1 && Math.abs(speed) < 6) {
      at = middle(goal);
      speed = 0;
      frame = 0;
      van.classList.remove('back');
      place();
      return;
    }
    if (Math.abs(gap) < 70) here(goal);
    place();
    frame = requestAnimationFrame(drive);
  }
  function go(li) {
    if (!li || (li === goal && playing === li)) return;
    goal = li;
    if (playing !== li) here(null);
    if (calm.matches) {
      at = middle(li);
      place();
      here(li);
      return;
    }
    if (!frame) {
      before = performance.now();
      frame = requestAnimationFrame(drive);
    }
  }
  // Scrolling moves the goal: the first stop at one end, the newest at the other.
  let pointing = false;
  walk.addEventListener(
    'scroll',
    () => {
      if (pointing) return;
      const room = walk.scrollWidth - walk.clientWidth;
      const x = walk.scrollLeft + (room > 0 ? walk.scrollLeft / room : 1) * walk.clientWidth;
      go(stops.reduce((best, li) => (Math.abs(middle(li) - x) < Math.abs(middle(best) - x) ? li : best)));
    },
    { passive: true },
  );
  stops.forEach((li) => {
    li.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') {
        pointing = true;
        go(li);
      }
    });
    li.addEventListener('pointerleave', () => {
      pointing = false;
    });
    li.addEventListener('focusin', () => go(li));
  });
  place();
  goal = null;
  go(newest);

  const show = document.getElementById('show');
  show.hidden = false;
  show.addEventListener('change', () => {
    const kind = show.elements.kind.value;
    document.querySelectorAll('.night').forEach((night) => {
      night.hidden = !!kind && !night.dataset.has.split(' ').includes(kind);
    });
    document.querySelectorAll('[data-kind]').forEach((group) => {
      group.hidden = !!kind && group.dataset.kind !== kind;
    });
    document.querySelectorAll('.night details,.soon').forEach((part) => {
      part.hidden = !!kind;
    });
  });
})();
