/* Turns a list of notes into an open book: a picture on one page, the note on the other, and a page that turns between them. */
(function () {
  'use strict';
  const { calm, play } = globalThis.Cr8;
  const book = document.getElementById('book');
  const notes = [...book.querySelectorAll('.pages li')].map((li) => ({
    text: li.querySelector('article').innerHTML,
    pic: li.dataset.pic,
  }));
  const [ahead, back] = ['ahead', 'back'].map((id) => document.getElementById(id));
  const page = (kind, i) => {
    const el = Object.assign(document.createElement('div'), { className: `sheetlet ${kind}` });
    if (kind === 'pic') el.append(Object.assign(new Image(1200, 800), { src: notes[i].pic, alt: '' }));
    else el.innerHTML = notes[i].text;
    return el;
  };
  let at = 0;
  let busy = false;
  const live = Object.assign(document.createElement('p'), { className: 'hush' });
  live.setAttribute('role', 'status');
  function lay() {
    book.replaceChildren(page('pic', at), page('say', at));
  }
  function turn(by) {
    if (busy) return;
    const next = (at + by + notes.length) % notes.length;
    play('page');
    live.textContent = `Page ${next + 1} of ${notes.length}`;
    if (calm.matches) {
      at = next;
      lay();
      return;
    }
    busy = true;
    const [low, high] = by > 0 ? [at, next] : [next, at]; // low lies on the left when the page is over, high on the right
    const leaf = Object.assign(document.createElement('div'), { className: `turning ${by > 0 ? 'over' : 'return'}` });
    leaf.append(page('say', low), page('pic', high));
    leaf.setAttribute('aria-hidden', 'true');
    leaf.inert = true;
    const [left, right] = [page('pic', low), page('say', high)];
    book.replaceChildren(left, right, leaf);
    const end = () => {
      if (!busy) return;
      busy = false;
      at = next;
      lay();
    };
    leaf.addEventListener('animationend', end);
    setTimeout(end, 1100);
  }
  book.classList.add('open');
  document.getElementById('turn').hidden = false;
  document.getElementById('turn').append(live);
  ahead.addEventListener('click', () => turn(1));
  back.addEventListener('click', () => turn(-1));
  let from = null;
  book.addEventListener('pointerdown', (event) => {
    from = event.clientX;
  });
  book.addEventListener('pointerup', (event) => {
    if (from === null || event.target.closest('a')) return;
    const far = event.clientX - from;
    from = null;
    if (Math.abs(far) > 40) turn(far < 0 ? 1 : -1);
    else if (String(getSelection()) === '')
      turn(event.clientX > book.getBoundingClientRect().left + book.clientWidth / 2 || innerWidth <= 640 ? 1 : -1);
  });
  lay();
})();
