/* Pick your path: a door shows one group's skills, and a skill shows the projects for it. Without scripts all three lists are open. */
(function () {
  'use strict';
  const { calm, play, toast, done } = globalThis.Cr8;
  const KEY = 'cr8-path';
  const main = document.querySelector('.paths');
  const doors = [...document.querySelectorAll('.doorway a')];
  const groups = [...document.querySelectorAll('.group')];
  const every = document.getElementById('every');
  const kept = document.getElementById('kept');
  const store = {
    get() {
      try {
        return localStorage.getItem(KEY);
      } catch {
        return null;
      }
    },
    set(v) {
      try {
        if (v) localStorage.setItem(KEY, v);
        else localStorage.removeItem(KEY);
      } catch {
        /* private window */
      }
    },
  };

  groups.forEach((group) => {
    const list = group.querySelector('.asked');
    const asks = [...list.querySelectorAll('h3')].map((h, i) => {
      const match = h.nextElementSibling;
      match.id = `${group.id}-${i}`;
      const button = Object.assign(document.createElement('button'), { type: 'button' });
      button.append(...h.childNodes);
      button.setAttribute('aria-controls', match.id);
      h.replaceChildren(button);
      button.addEventListener('click', () => {
        // on a phone a second press closes it again
        const close = button.getAttribute('aria-expanded') === 'true' && matchMedia('(max-width:760px)').matches;
        show(close ? -1 : i);
        play('page');
        if (!close && matchMedia('(max-width:760px)').matches)
          h.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
      });
      return { button, match };
    });
    function show(n) {
      asks.forEach(({ button, match }, i) => {
        button.setAttribute('aria-expanded', String(i === n));
        match.classList.toggle('shown', i === n);
      });
    }
    list.classList.add('on');
    show(matchMedia('(max-width:760px)').matches ? -1 : 0);
    group.querySelector('.share').hidden = false;
    group.querySelector('.share').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(`${location.href.split('#')[0]}#${group.id}`);
        toast('Link copied');
        done();
      } catch {
        toast('Copying is blocked here');
      }
    });
  });

  function choose(id, { move = true } = {}) {
    const group = groups.find((g) => g.id === id);
    if (!group) return;
    main.classList.remove('all');
    every.textContent = 'Show me everything';
    groups.forEach((g) => g.classList.toggle('chosen', g === group));
    doors.forEach((d) => {
      if (d.hash === `#${id}`) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    document.querySelector('.doorway').classList.add('picked');
    store.set(id);
    kept.hidden = false;
    if (!move) return;
    play('drop');
    const title = group.querySelector('h2');
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
    group.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
  }
  function none() {
    groups.forEach((g) => g.classList.remove('chosen'));
    doors.forEach((d) => d.removeAttribute('aria-current'));
    document.querySelector('.doorway').classList.remove('picked');
  }
  doors.forEach((d) =>
    d.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      if (location.hash !== d.hash) history.pushState(null, '', d.hash);
      choose(d.hash.slice(1));
    }),
  );
  addEventListener('popstate', () => {
    const id = location.hash.slice(1);
    if (id) choose(id, { move: false });
    else none();
  });
  every.hidden = false;
  every.addEventListener('click', () => {
    const all = main.classList.toggle('all');
    every.textContent = all ? 'Show one path' : 'Show me everything';
    if (all) groups[0].scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
  });
  document.getElementById('forget').addEventListener('click', () => {
    store.set('');
    kept.hidden = true;
    none();
    if (location.hash) history.pushState(null, '', location.pathname);
    toast('Forgotten');
  });
  const asked = location.hash.slice(1);
  if (groups.some((g) => g.id === asked)) choose(asked);
  else if (store.get()) choose(store.get(), { move: false });
})();
