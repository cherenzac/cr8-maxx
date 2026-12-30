/* Shared by every page: tiny sounds, short messages, digits that roll, and the link between a picture and its page.
   Nothing here is needed to use a page. Sound stays off until someone turns it on, and the choice stays in the browser. */
(function () {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const KEY = 'cr8-sound';
  const remember = (on) => {
    try {
      localStorage.setItem(KEY, on ? 'on' : 'off');
    } catch {
      /* private window */
    }
  };
  const remembered = () => {
    try {
      return localStorage.getItem(KEY) === 'on';
    } catch {
      return false;
    }
  };

  // ---- sound: every sound is made here from a few waves, so there is nothing to download ----
  let audio = null;
  let out = null;
  let on = remembered();
  const listeners = [];
  function start() {
    if (audio) {
      if (audio.state === 'suspended') audio.resume();
      return true;
    }
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return false;
    audio = new Audio();
    out = audio.createGain();
    out.gain.value = 0.5;
    out.connect(audio.destination);
    return true;
  }
  function note(hz, { at = 0, for: time = 0.18, loud = 0.12, shape = 'sine', slide = 1 } = {}) {
    const from = audio.currentTime + at;
    const wave = audio.createOscillator();
    const level = audio.createGain();
    wave.type = shape;
    wave.frequency.setValueAtTime(hz, from);
    if (slide !== 1) wave.frequency.exponentialRampToValueAtTime(hz * slide, from + time);
    level.gain.setValueAtTime(0.0001, from);
    level.gain.exponentialRampToValueAtTime(loud, from + 0.008);
    level.gain.exponentialRampToValueAtTime(0.0001, from + time);
    wave.connect(level).connect(out);
    wave.start(from);
    wave.stop(from + time + 0.02);
  }
  let hiss = null;
  function noise(seconds) {
    if (hiss) return hiss;
    hiss = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
    const data = hiss.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = (last + 0.03 * (Math.random() * 2 - 1)) / 1.03;
      data[i] = last * 6;
    }
    return hiss;
  }
  function sweep(low, high, time, loud) {
    const source = audio.createBufferSource();
    const band = audio.createBiquadFilter();
    const level = audio.createGain();
    source.buffer = noise(4);
    band.type = 'bandpass';
    band.Q.value = 0.8;
    const now = audio.currentTime;
    band.frequency.setValueAtTime(low, now);
    band.frequency.exponentialRampToValueAtTime(high, now + time);
    level.gain.setValueAtTime(0.0001, now);
    level.gain.exponentialRampToValueAtTime(loud, now + time * 0.35);
    level.gain.exponentialRampToValueAtTime(0.0001, now + time);
    source.connect(band).connect(level).connect(out);
    source.start(now, Math.random() * 3);
    source.stop(now + time + 0.05);
  }
  // Five notes that sound right in any order, so pressing around the page plays a small tune.
  const SCALE = [392, 440, 523.25, 587.33, 659.25, 784, 880];
  let step = 2;
  const wander = () => {
    step = Math.max(0, Math.min(SCALE.length - 1, step + [-2, -1, 1, 1, 2][Math.floor(Math.random() * 5)]));
    return SCALE[step];
  };
  const SOUNDS = {
    tap: () => note(wander(), { for: 0.14, loud: 0.07 }),
    done: () => {
      note(659.25, { for: 0.16, loud: 0.1, shape: 'triangle' });
      note(880, { at: 0.09, for: 0.34, loud: 0.1, shape: 'triangle' });
    },
    page: () => sweep(900, 3200, 0.26, 0.5),
    drop: () => note(620, { for: 0.2, loud: 0.16, slide: 0.32 }),
    tick: () => note(1800, { for: 0.03, loud: 0.05, shape: 'triangle' }),
    pluck: () => {
      const hz = wander() / 2;
      note(hz, { for: 1.1, loud: 0.09, shape: 'triangle' });
      note(hz * 2, { for: 0.6, loud: 0.03 });
    },
    no: () => note(196, { for: 0.22, loud: 0.1, shape: 'triangle', slide: 0.84 }),
  };
  /** Play one sound. force plays it even with the switch off, for a button whose whole job is to play it. */
  function play(name, force) {
    if ((on || force) && SOUNDS[name] && start()) SOUNDS[name]();
  }
  /** The sea on the front page. Its loudness follows the height of the drawn wave. */
  function surf() {
    if (!start()) return null;
    const source = audio.createBufferSource();
    const low = audio.createBiquadFilter();
    const level = audio.createGain();
    source.buffer = noise(4);
    source.loop = true;
    low.type = 'lowpass';
    low.frequency.value = 520;
    level.gain.value = 0;
    source.connect(low).connect(level).connect(out);
    source.start();
    return {
      height: (h) => {
        level.gain.setTargetAtTime(0.05 + 0.16 * h * h, audio.currentTime, 0.12);
        low.frequency.setTargetAtTime(360 + 900 * h, audio.currentTime, 0.15);
      },
      stop: () => {
        level.gain.setTargetAtTime(0, audio.currentTime, 0.2);
        setTimeout(() => source.stop(), 900);
      },
    };
  }
  const buttons = () => document.querySelectorAll('.sound');
  function show() {
    buttons().forEach((b) => {
      b.hidden = false;
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('span').textContent = on ? 'Sound on' : 'Sound off';
    });
    listeners.forEach((tell) => tell(on));
  }
  function setSound(next) {
    on = next;
    remember(on);
    if (on && start()) SOUNDS.done();
    show();
  }

  // ---- short messages ----
  let shelf = null;
  function toast(text, { undo, act = 'Undo', stay = 4200 } = {}) {
    if (!shelf) {
      shelf = Object.assign(document.createElement('div'), { className: 'toasts' });
      shelf.setAttribute('role', 'status');
      document.body.append(shelf);
    }
    while (shelf.children.length > 1) shelf.firstChild.remove();
    const box = Object.assign(document.createElement('div'), { className: 'toast' });
    box.append(Object.assign(document.createElement('span'), { textContent: text }));
    let timer;
    const leave = () => {
      box.classList.add('gone');
      setTimeout(() => box.remove(), calm.matches ? 0 : 260);
    };
    const wait = () => {
      timer = setTimeout(leave, stay);
    };
    if (undo) {
      const button = Object.assign(document.createElement('button'), { type: 'button', textContent: act });
      button.addEventListener('click', () => {
        clearTimeout(timer);
        undo();
        leave();
      });
      box.append(button);
    }
    // It waits while someone is reading it or about to press Undo.
    box.addEventListener('pointerenter', () => clearTimeout(timer));
    box.addEventListener('pointerleave', wait);
    box.addEventListener('focusin', () => clearTimeout(timer));
    box.addEventListener('focusout', wait);
    shelf.append(box);
    wait();
    return box;
  }

  // ---- digits that roll ----
  function roll(el, value) {
    const text = String(value);
    let reels = el.querySelectorAll('.reel');
    if (
      !el.querySelector('.hush') ||
      reels.length !== text.replace(/\D/g, '').length ||
      el.dataset.shape !== text.replace(/\d/g, '0')
    ) {
      const before = (
        el.querySelector('.hush') ? el.querySelector('.hush').textContent : el.dataset.from || ''
      ).replace(/\D/g, '');
      const digits = text.replace(/\D/g, '');
      el.dataset.shape = text.replace(/\d/g, '0');
      el.textContent = '';
      el.append(Object.assign(document.createElement('span'), { className: 'hush' }));
      let i = 0;
      for (const c of text) {
        if (!/\d/.test(c)) {
          const mark = document.createElement('span');
          mark.setAttribute('aria-hidden', 'true');
          mark.textContent = c;
          el.append(mark);
          continue;
        }
        const reel = Object.assign(document.createElement('span'), { className: 'reel' });
        reel.setAttribute('aria-hidden', 'true');
        const strip = document.createElement('span');
        for (let d = 0; d < 10; d++) strip.append(Object.assign(document.createElement('b'), { textContent: d }));
        strip.style.setProperty('--d', before[before.length - digits.length + i] || 0);
        reel.append(strip);
        el.append(reel);
        i++;
      }
      reels = el.querySelectorAll('.reel');
      void el.offsetWidth;
    }
    el.querySelector('.hush').textContent = text;
    [...text.replace(/\D/g, '')].forEach((d, i) => {
      reels[i].firstChild.style.setProperty('--d', d);
      reels[i].style.setProperty('--w', `${reels[i].firstChild.children[d].offsetWidth}px`);
    });
  }

  // ---- presses ----
  let pressed = null;
  document.addEventListener('click', (event) => {
    const hit = event.target.closest('a,button,summary,label,[role=button]');
    if (!hit) return;
    if (hit.matches('.sound')) {
      setSound(!on);
      return;
    }
    pressed = hit.closest('.button');
    if (!hit.matches('label,[data-quiet]')) play('tap');
    // The picture you pressed becomes the picture on the next page.
    const card = hit.closest('a') && hit.closest('[data-thing]');
    if (card && !calm.matches) {
      document.querySelectorAll('[data-thing] .cover').forEach((c) => {
        c.style.viewTransitionName = '';
      });
      const cover = card.querySelector('.cover');
      if (cover) cover.style.viewTransitionName = 'thing';
    }
  });
  addEventListener('pageshow', () =>
    document.querySelectorAll('[data-thing] .cover').forEach((c) => {
      c.style.viewTransitionName = '';
    }),
  );
  document.addEventListener('change', (event) => {
    if (event.target.matches('input[type=radio],input[type=checkbox],select')) play('tick');
  });
  /** Something finished: a file was saved or a link was copied. The button that did it shows a tick. */
  function done() {
    play('done');
    if (!pressed || !pressed.isConnected) return;
    const b = pressed;
    b.classList.remove('did');
    void b.offsetWidth;
    b.classList.add('did');
    setTimeout(() => b.classList.remove('did'), 1800);
  }

  // ---- Find: everything on the site, from any page. The list and its box load the first time someone asks. ----
  const base = document.currentScript ? document.currentScript.src.replace(/site\.js.*$/, '') : 'assets/shared/';
  let finding = null;
  function find() {
    const load = (name) =>
      new Promise((yes, no) =>
        document.head.append(
          Object.assign(document.createElement('script'), { src: base + name, onload: yes, onerror: no }),
        ),
      );
    finding ||= load('find-list.js').then(() => load('find.js'));
    finding.then(
      () => globalThis.Cr8Find.open(new URL('../..', base).href),
      () => {
        finding = null;
        location.href = new URL('../../#projects', base).href;
      },
    );
  }
  document.querySelectorAll('.find,.finder').forEach((b) => {
    b.hidden = false;
    b.setAttribute('aria-keyshortcuts', '/ Control+K');
    b.addEventListener('click', find);
  });
  addEventListener('keydown', (event) => {
    const typing =
      event.target.closest &&
      event.target.closest('input:not([type=range]):not([type=radio]):not([type=checkbox]),textarea,select');
    if (
      (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) ||
      (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey))
    ) {
      event.preventDefault();
      find();
    }
  });

  // ---- gray examples that type themselves in an empty box ----
  // They are the box's placeholder, never its value. Each is typed once and the last one stays. Typing stops them, and so does pressing into the box.
  function ghost(box, examples, { taken, label = 'Use this example', live = false } = {}) {
    let at = 0;
    let timer = 0;
    let seen = false;
    const whole = () => {
      clearTimeout(timer);
      timer = 0;
      box.placeholder = examples[at];
    };
    const resting = () =>
      box.value || document.hidden || !seen || calm.matches || (!live && document.activeElement === box);
    function type(n) {
      if (resting()) {
        whole();
        return;
      }
      const text = examples[at];
      box.placeholder = text.slice(0, n);
      if (n < text.length) {
        timer = setTimeout(type, 34, n + Math.ceil(text.length / 60));
        return;
      }
      if (at < examples.length - 1)
        timer = setTimeout(() => {
          if (resting()) {
            whole();
            return;
          }
          at++;
          type(1);
        }, 2600);
    }
    const button = Object.assign(document.createElement('button'), {
      type: 'button',
      className: 'take',
      textContent: label,
    });
    const tell = () => {
      button.hidden = !!box.value;
    };
    button.addEventListener('click', () => {
      whole();
      box.value = examples[at];
      if (taken) taken(at);
      box.dispatchEvent(new Event('input', { bubbles: true }));
      box.focus();
      play('pluck');
    });
    if (label) (box.closest('.with') || box).after(button);
    // a button or a link can fill the box too
    addEventListener('click', () => setTimeout(tell));
    addEventListener('hashchange', () => setTimeout(tell));
    box.addEventListener('input', () => {
      if (timer) whole();
      tell();
    });
    box.addEventListener('focus', () => {
      if (!live) whole();
    });
    whole();
    tell();
    new IntersectionObserver(
      (entries, watch) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        seen = true;
        watch.disconnect();
        if (!box.value) type(1);
      },
      { threshold: 0.6 },
    ).observe(box);
    return {
      tell,
      again() {
        at = 0;
        tell();
        clearTimeout(timer);
        if (box.value) whole();
        else type(1);
      },
    };
  }

  // ---- a tool opens with an example already in it ----
  // <form data-example="This poster is an example."> says so at the top, and one press empties the boxes. It goes when someone types.
  // <input data-gray="first|second"> types gray examples while that box is empty, and data-take="Use this word" adds a button for them.
  const grays = new WeakMap();
  const gray = (box) => {
    if (!grays.has(box))
      grays.set(
        box,
        ghost(
          box,
          box.dataset.gray.split('|').map((t) => t.replace(/\\n/g, '\n')),
          { label: box.dataset.take || '' },
        ),
      );
    return grays.get(box);
  };
  function example(form) {
    const boxes = () =>
      [...form.querySelectorAll('input[type=text],textarea')].filter((b) => !b.hasAttribute('data-keep'));
    const line = Object.assign(document.createElement('p'), {
      className: 'sample',
      textContent: `${form.dataset.example} `,
    });
    const fill = (values) =>
      boxes().forEach((b, i) => {
        b.value = values[i] || '';
        b.dispatchEvent(new Event('input', { bubbles: true }));
      });
    if (boxes().length) {
      const button = Object.assign(document.createElement('button'), {
        type: 'button',
        textContent: 'Clear it and use your own',
      });
      button.addEventListener('click', () => {
        const before = boxes().map((b) => b.value);
        fill([]);
        line.hidden = true;
        form.querySelectorAll('[data-gray]').forEach((b) => gray(b).again());
        boxes()[0].focus();
        toast('Example cleared', {
          undo: () => {
            fill(before);
            line.hidden = false;
          },
          act: 'Put it back',
        });
      });
      line.append(button);
    }
    line.hidden = location.hash.length > 1; // a link holds someone's own work
    form.addEventListener('input', (event) => {
      if (event.isTrusted) line.hidden = true;
    });
    form.prepend(line);
  }
  addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-gray]').forEach(gray);
    document.querySelectorAll('form[data-example]').forEach(example);
  });

  globalThis.Cr8 = {
    calm,
    ghost,
    play,
    surf,
    toast,
    roll,
    done,
    sound: {
      get on() {
        return on;
      },
      set: setSound,
      watch: (tell) => {
        listeners.push(tell);
        tell(on);
      },
    },
  };
  show();
})();
