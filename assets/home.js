/* Swap the print built into the page for today's, by the visitor's own calendar. */
(function () {
  'use strict';
  const press = globalThis.NightPress;
  const now = new Date();
  const iso = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  const today = press.forDate(iso);
  const studio = 'projects/night-press/';
  document.getElementById('today-print').innerHTML = press.render(today);
  document.getElementById('today-print').setAttribute('aria-label', `${press.PATTERNS[today.pattern].name} in ${press.INKS[today.inks].name.toLowerCase()}`);
  document.getElementById('today-date').textContent = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  document.getElementById('today-what').textContent = `${press.PATTERNS[today.pattern].name} in ${press.INKS[today.inks].name.toLowerCase()}.`;
  document.getElementById('today-open').href = studio + press.toHash(today);
})();
