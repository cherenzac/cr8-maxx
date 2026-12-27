/* Draws each date's print as it comes near the screen. */
(function () {
  'use strict';
  const press = globalThis.NightPress;
  const draw = (frame) => { frame.innerHTML = press.render(press.forDate(frame.dataset.date)); };
  const watch = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) { draw(entry.target); watch.unobserve(entry.target); }
  }, { rootMargin: '400px' });
  document.querySelectorAll('.print').forEach((frame) => watch.observe(frame));
})();
