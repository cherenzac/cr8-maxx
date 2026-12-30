/* The poster for the visitor's own date. */
(function () {
  'use strict';
  const press = globalThis.NightPress;
  const now = new Date();
  const two = (v) => String(v).padStart(2, '0');
  const print = press.forDate(`${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`);
  const link = `../projects/night-press/${press.toHash(print)}`;
  const picture = document.getElementById('print');
  picture.src = `data:image/svg+xml,${encodeURIComponent(press.render(print))}`;
  picture.alt = 'An abstract poster in two inks';
  document.getElementById('poster').href = link;
  document.getElementById('open').href = link;
  document.getElementById('date').textContent =
    `The poster for ${now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`;
})();
