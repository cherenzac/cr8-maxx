/* The Find box. assets/shared/site.js loads this and find-list.js the first time someone presses Find. */
(function () {
  'use strict';
  const list = globalThis.Cr8List;
  const plain = (text) =>
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f’']/g, '');
  const ready = list.map((item) => ({
    ...item,
    name: plain(item.n),
    all: plain(`${item.n} ${item.w} ${item.k} ${item.r}`),
  }));
  /** Every word has to be somewhere. Names count most, and the start of a word counts more than the middle. */
  function search(text) {
    const words = plain(text)
      .split(/[^a-z0-9+/]+/)
      .filter(
        (w) =>
          w &&
          !['a', 'an', 'the', 'my', 'is', 'it', 'to', 'of', 'for', 'and', 'i', 'how', 'do', 'what', 'why'].includes(w),
      );
    if (!words.length) return ready.filter((i) => i.r === 'Room').concat(ready.slice(0, 4));
    return ready
      .map((item, n) => {
        let score = 0;
        for (const w of words) {
          const at = item.all.indexOf(w);
          if (at < 0) return null;
          const start = (where) => new RegExp(`(^|[^a-z0-9])${w.replace(/[+/]/g, '\\$&')}`).test(where);
          score += start(item.name) ? 12 : item.name.includes(w) ? 6 : start(item.all) ? 4 : 1;
        }
        return { item, score: score + (/not built/.test(item.r) ? -5 : 0) - n / 1000 };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 9)
      .map((r) => r.item);
  }

  const box = document.createElement('dialog');
  box.className = 'findbox';
  box.setAttribute('aria-label', 'Find anything on this site');
  box.innerHTML =
    '<div class="ask"><input type="text" role="combobox" aria-expanded="true" aria-controls="found" aria-autocomplete="list" aria-label="Find" spellcheck="false" autocomplete="off" enterkeyhint="go"><button type="button" class="shut" aria-label="Close">Close</button></div><ul id="found" role="listbox" aria-label="Results"></ul><p class="nothing" role="status"></p>';
  document.body.append(box);
  const input = box.querySelector('input');
  const found = box.querySelector('ul');
  const nothing = box.querySelector('p');
  const gray = globalThis.Cr8.ghost(
    input,
    ['trust an AI judge', 'is the new score luck', 'the bill went up', 'wrong tool', 'postcard'],
    { live: true, label: 'Try it' },
  );
  let home = '';
  let at = 0;
  function mark(next) {
    const items = [...found.children];
    if (!items.length) {
      input.removeAttribute('aria-activedescendant');
      return;
    }
    at = (next + items.length) % items.length;
    items.forEach((li, i) => li.setAttribute('aria-selected', String(i === at)));
    input.setAttribute('aria-activedescendant', items[at].id);
    items[at].scrollIntoView({ block: 'nearest' });
  }
  function show() {
    const hits = search(input.value);
    found.replaceChildren(
      ...hits.map((item, i) => {
        const li = Object.assign(document.createElement('li'), { id: `hit${i}` });
        li.setAttribute('role', 'option');
        const a = Object.assign(document.createElement('a'), { href: home + item.p, tabIndex: -1 });
        const words = document.createElement('span');
        words.append(
          Object.assign(document.createElement('b'), { textContent: item.n }),
          Object.assign(document.createElement('small'), { textContent: item.w }),
        );
        a.append(
          Object.assign(new Image(), { src: home + item.i, alt: '', width: 72, height: 48 }),
          words,
          Object.assign(document.createElement('i'), { textContent: item.r }),
        );
        li.append(a);
        li.addEventListener('pointermove', () => {
          if (at !== i) mark(i);
        });
        return li;
      }),
    );
    nothing.textContent = hits.length ? '' : `Nothing here matches "${input.value}". Try one word, like cost or sign.`;
    mark(0);
  }
  input.addEventListener('input', show);
  box.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      mark(at + 1);
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      mark(at - 1);
    }
    if (event.key === 'Enter' && event.target === input) {
      event.preventDefault();
      const a = found.children[at] && found.children[at].querySelector('a');
      if (a) a.click();
    }
  });
  box.addEventListener('click', (event) => {
    if (event.target === box || event.target.closest('.shut,a')) box.close();
  });
  globalThis.Cr8Find = {
    search,
    open(where) {
      home = where;
      if (box.open) return;
      input.value = '';
      show();
      box.showModal();
      input.focus();
      gray.again();
    },
  };
})();
