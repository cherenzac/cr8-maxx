/* Draws each date's poster as it comes near the screen, opens the trail at its newest end, and shows one kind of thing at a time. */
(function () {
  'use strict';
  const press = globalThis.NightPress;
  const draw = (frame) => { frame.innerHTML = press.render(press.forDate(frame.dataset.date)); };
  const watch = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) { draw(entry.target); watch.unobserve(entry.target); }
  }, { rootMargin: '400px' });
  document.querySelectorAll('.print').forEach((frame) => watch.observe(frame));

  const walk = document.getElementById('walk');
  const newest = [...walk.querySelectorAll('li:not(.ahead)')].pop();
  walk.scrollLeft = newest.offsetLeft;

  const show = document.getElementById('show');
  show.hidden = false;
  show.addEventListener('change', () => {
    const kind = show.elements.kind.value;
    document.querySelectorAll('.night').forEach((night) => { night.hidden = !!kind && !night.dataset.has.split(' ').includes(kind); });
    document.querySelectorAll('[data-kind]').forEach((group) => { group.hidden = !!kind && group.dataset.kind !== kind; });
    document.querySelectorAll('.night details,.soon').forEach((part) => { part.hidden = !!kind; });
  });
})();
