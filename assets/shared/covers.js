/* Each cover plays what the project does, once when it comes into view and again under a pointer. */
(function () {
  'use strict';
  const { calm } = globalThis.Cr8;
  let turn = 0;
  function start(cover) {
    if (calm.matches || cover.dataset.busy) return;
    cover.dataset.busy = 'yes';
    const film = Object.assign(new Image(), { className: 'play', alt: '' });
    film.onload = () => {
      cover.querySelectorAll('.play').forEach((old) => setTimeout(() => old.remove(), 400));
      cover.append(film);
      requestAnimationFrame(() => requestAnimationFrame(() => film.classList.add('on')));
      setTimeout(() => {
        delete cover.dataset.busy;
      }, 4600);
    };
    film.onerror = () => {
      delete cover.dataset.busy;
    };
    film.src = `${cover.dataset.play}?${++turn}`; // a new address starts the picture from its beginning
  }
  const covers = [...document.querySelectorAll('[data-play]')];
  const watch = new IntersectionObserver(
    (entries) => {
      entries
        .filter((e) => e.isIntersecting)
        .forEach((e, i) => {
          watch.unobserve(e.target);
          setTimeout(() => start(e.target), 250 + i * 450);
        });
    },
    { threshold: 0.65 },
  );
  covers.forEach((cover) => {
    watch.observe(cover);
    cover.closest('li').addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') start(cover);
    });
  });
})();
