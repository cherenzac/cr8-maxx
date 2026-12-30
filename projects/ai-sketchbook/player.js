/* Plays a sketch one step at a time, and runs the small things on the first page. */
(function () {
  'use strict';
  const all = (selector, from = document) => [...from.querySelectorAll(selector)];
  const find = (selector) => document.querySelector(selector);

  // The first page's drawing draws itself once.
  for (const g of all('.hello .s')) g.classList.add('new');

  // ---- a lesson's sketch ----
  const player = find('.player');
  if (player) {
    const count = Number(player.dataset.steps);
    const words = all('.steps li', player);
    const [back, next] = all('[data-go]', player);
    const parts = all('.s', player);
    let step = 0;
    player.classList.add('ready');
    player.querySelector('.sk').classList.add('live');
    player.querySelector('.steps').setAttribute('aria-live', 'polite');
    const show = (to) => {
      const forward = to > step;
      step = to;
      for (const g of parts) {
        const on = step >= Number(g.dataset.from) && step <= Number(g.dataset.until || count);
        const was = g.classList.contains('on');
        g.classList.toggle('on', on);
        g.classList.toggle('new', on && (forward ? !was : step === 1));
      }
      words.forEach((li, i) => {
        li.classList.toggle('now', i === step - 1);
        li.setAttribute('aria-hidden', String(i !== step - 1));
      });
      back.disabled = step === 1;
      next.textContent = step === count ? 'Play again' : 'Next';
      player.querySelector('.at').textContent = `${step} of ${count}`;
    };
    for (const button of [back, next])
      button.addEventListener('click', () =>
        show(button === next && step === count ? 1 : step + Number(button.dataset.go)),
      );
    all('.turn, .keep').forEach((row) => {
      row.hidden = false;
    });
    show(1);

    const say = (text) => {
      find('#said').textContent = text;
    };
    find('#link').addEventListener('click', () => Save.copyLink(say));
    find('#png').addEventListener('click', (event) => {
      const image = new Image();
      const failed = () => say('The picture could not be made.');
      image.onerror = failed;
      image.onload = () => {
        const canvas = Object.assign(document.createElement('canvas'), { width: 2400, height: 1260 });
        canvas.getContext('2d').drawImage(image, 0, 0, 2400, 1260);
        canvas.toBlob(
          (blob) => (blob ? Save.download(blob, `${document.body.dataset.lesson}.png`, say) : failed()),
          'image/png',
        );
      };
      image.src = event.currentTarget.dataset.card;
    });
  }

  // ---- remember which lessons were opened, in this browser only ----
  const KEY = 'ai-sketchbook';
  let seen = [];
  try {
    seen = JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    /* storage is off: nothing is remembered */
  }
  if (!Array.isArray(seen)) seen = [];
  const slug = document.body.dataset.lesson;
  if (slug && !seen.includes(slug)) {
    try {
      localStorage.setItem(KEY, JSON.stringify([...seen, slug]));
    } catch {
      /* same */
    }
  }
  const cards = all('.parts li');
  for (const li of cards)
    if (seen.includes(li.dataset.lesson)) {
      li.classList.add('seen');
      li.querySelector('a').append(
        Object.assign(document.createElement('span'), { className: 'skip', textContent: '(opened)' }),
      );
    }
  const ahead = cards.find((li) => !seen.includes(li.dataset.lesson));
  const start = find('.hello .button');
  if (start && ahead && ahead !== cards[0]) {
    start.href = ahead.querySelector('a').getAttribute('href');
    start.textContent = `Go on with lesson ${ahead.querySelector('.n').textContent}`;
  }

  // ---- the word list ----
  const box = find('#find');
  if (box) {
    find('.find').hidden = false;
    const rows = all('.words dl div');
    box.addEventListener('input', () => {
      const want = box.value.trim().toLowerCase();
      let left = 0;
      for (const row of rows) {
        row.hidden = !row.textContent.toLowerCase().includes(want);
        left += row.hidden ? 0 : 1;
      }
      find('#found').textContent = !want
        ? ''
        : left
          ? `${left} found`
          : 'Nothing found. It may be in a lesson that is still to come.';
    });
  }
})();
