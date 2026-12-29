/* Sets the light outside by the clock in Hawaii, and puts today's print in its frame. */
(function () {
  'use strict';
  const press = globalThis.NightPress;
  const now = new Date();
  const iso = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  const today = press.forDate(iso);
  const frame = document.getElementById('office-print');
  if (frame) {
    frame.innerHTML = press.render(today).replace(/^<svg[^>]*>|<\/svg>$/g, '');
    frame.closest('a').setAttribute('href', 'projects/night-press/' + press.toHash(today));
  }

  const office = document.getElementById('office');
  const clock = document.getElementById('clock');
  const picks = document.getElementById('light');
  let chosen = false;
  const setLight = (name) => { office.dataset.hour = name; document.documentElement.dataset.hour = name; };
  function tick() {
    const at = new Date();
    const [hour, minute] = at.toLocaleTimeString('en-GB', { timeZone: 'Pacific/Honolulu', hour: '2-digit', minute: '2-digit' }).split(':').map(Number);
    const time = hour + minute / 60;
    const light = time >= 6 && time < 9.5 ? 'morning' : time >= 9.5 && time < 16.75 ? 'day' : time >= 16.75 && time < 19 ? 'sunset' : 'night';
    clock.textContent = `This office is in Hawaii, where it is ${at.toLocaleTimeString('en-US', { timeZone: 'Pacific/Honolulu', hour: 'numeric', minute: '2-digit' })}.`;
    if (chosen) return;
    setLight(light);
    picks.elements.light.value = light;
  }
  picks.hidden = false;
  picks.addEventListener('change', () => { chosen = true; setLight(picks.elements.light.value); });
  tick();
  setInterval(tick, 20000);
})();
