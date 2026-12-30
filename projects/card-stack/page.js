/* The page: show today's cards, move them with a button, a key or a finger, and save after every change. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const KEY = 'cr8-maxx card-stack';
  const form = $('controls');
  const paper = $('paper');
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const today = () => {
    const d = new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  };
  const many = (n, one, more = `${one}s`) => `${n.toLocaleString('en-US')} ${n === 1 ? one : more}`;
  const put = (tag, props, ...children) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...children);
    return el;
  };

  let stack;
  let before = [];
  let saving = true;

  function read() {
    try {
      return Stack.load(localStorage.getItem(KEY));
    } catch {
      return null;
    }
  }
  function write() {
    try {
      localStorage.setItem(KEY, JSON.stringify(stack));
      saving = true;
    } catch {
      saving = false;
    }
    $('unsaved').hidden = saving;
  }
  const say = (text) => {
    $('said').textContent = text;
    $('undo').hidden = !before.length;
  };
  function change(next, text) {
    before.push(stack);
    stack = next;
    write();
    show();
    say(text);
  }

  // ---- drawing ----
  function words(text) {
    const parts = Stack.links(text);
    const link = (part, inside) => put('a', { href: part.url, target: '_blank', rel: 'noopener noreferrer' }, inside);
    if (parts.length === 1 && parts[0].url) {
      const [part] = parts;
      return [
        put('p', { className: 'site' }, link(part, part.site)),
        ...(part.rest ? [put('p', { className: 'path' }, part.rest)] : []),
      ];
    }
    return [put('p', {}, ...parts.map((part) => (part.url ? link(part, part.text) : part.text)))];
  }
  function show() {
    const card = Stack.top(stack);
    const waiting = Stack.pile(stack).length;
    const kept = Stack.kept(stack);
    const done = stack.kept + stack.gone;
    const total = done + stack.hand.length;
    paper.style.transform = '';
    paper.classList.toggle('done', !card);
    $('under').dataset.left = Math.min(2, Math.max(0, stack.hand.length - 1));
    for (const id of ['go', 'keep']) $(id).hidden = !card;
    if (card) {
      const long = card.text.length;
      $('count').textContent = `Card ${done + 1} of ${total}`;
      $('text').className = `text ${long > 240 || card.text.split('\n').length > 6 ? 'long' : long > 70 ? 'some' : ''}`;
      $('text').replaceChildren(...words(card.text));
    } else {
      const [head, line] = done
        ? [
            'That’s it for today',
            `You kept ${stack.kept} and let go of ${stack.gone}.${waiting ? ` ${many(waiting, 'card')} left in the pile.` : ' The pile is empty.'}`,
          ]
        : ['No cards yet', 'Paste some notes or links and press Add cards.'];
      $('count').textContent = done ? 'Done' : '';
      $('text').className = 'text';
      $('text').replaceChildren(put('p', {}, head), put('p', { className: 'path' }, line));
    }
    $('text').scrollTop = 0;
    $('more').hidden = !!card || !waiting;
    $('more').textContent = waiting === 1 ? 'See the last one' : `See ${Math.min(Stack.HAND, waiting)} more`;
    $('again').hidden = !!card || !!waiting || !kept.length;
    $('examples').hidden = !!card || !!stack.cards.length;
    $('tally').textContent = Stack.isExample(stack)
      ? 'The cards here are examples. They leave when you add your own.'
      : stack.cards.length
        ? `${many(waiting, 'card')} in the pile, ${kept.length.toLocaleString('en-US')} kept.`
        : '';
    $('kept').hidden = !stack.cards.length;
    $('kept-title').textContent = kept.length ? `Kept (${kept.length.toLocaleString('en-US')})` : 'Your cards';
    $('none').hidden = !!kept.length;
    $('list').replaceChildren(
      ...kept
        .slice()
        .reverse()
        .map((item) => {
          const drop = put('button', { type: 'button', className: 'drop' }, 'Let go');
          drop.setAttribute('aria-label', `Let go of ${item.text.slice(0, 60)}`);
          drop.addEventListener('click', () => {
            change(Stack.remove(stack, item.id), 'Let go.');
            $('undo').focus();
          });
          return put('li', {}, put('div', {}, ...words(item.text)), drop);
        }),
    );
    $('copy').hidden = !kept.length;
  }

  // ---- moving a card ----
  let moving = false;
  async function decide(keep) {
    if (moving || !Stack.top(stack)) return;
    moving = true;
    if (!calm.matches && paper.animate) {
      const from = paper.style.transform || 'none';
      const side = keep ? 1 : -1;
      try {
        await paper.animate(
          [
            { transform: from, opacity: 1 },
            { transform: `translateX(${side * 75}%) rotate(${side * 9}deg)`, opacity: 0 },
          ],
          { duration: 170, easing: 'ease-in' },
        ).finished;
      } catch {
        /* the page was hidden, so go straight to the next card */
      }
    }
    moving = false;
    const inside = $('moves').contains(document.activeElement);
    change(Stack.decide(stack, keep), keep ? 'Kept.' : 'Let go.');
    if (inside && !Stack.top(stack)) [...$('moves').children].find((b) => !b.hidden)?.focus();
  }
  $('keep').addEventListener('click', () => decide(true));
  $('go').addEventListener('click', () => decide(false));
  addEventListener('keydown', (event) => {
    if (
      !/^Arrow(Left|Right)$/.test(event.key) ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.target.closest?.('input,textarea')
    )
      return;
    if (!Stack.top(stack)) return;
    event.preventDefault();
    if (!event.repeat) decide(event.key === 'ArrowRight');
  });

  let grip = null;
  paper.addEventListener('pointerdown', (event) => {
    if (moving || event.button || event.target.closest('a') || !Stack.top(stack) || event.pointerType === 'mouse')
      return;
    grip = { id: event.pointerId, x: event.clientX, by: 0 };
  });
  paper.addEventListener('pointermove', (event) => {
    if (!grip || event.pointerId !== grip.id) return;
    grip.by = event.clientX - grip.x;
    if (Math.abs(grip.by) > 8 && !paper.hasPointerCapture(grip.id)) paper.setPointerCapture(grip.id);
    paper.style.transform = `translateX(${grip.by}px) rotate(${grip.by / 40}deg)`;
  });
  function drop(event) {
    if (!grip || event.pointerId !== grip.id) return;
    const by = grip.by;
    grip = null;
    if (event.type === 'pointerup' && Math.abs(by) > Math.min(110, paper.offsetWidth * 0.28)) decide(by > 0);
    else paper.style.transform = '';
  }
  paper.addEventListener('pointerup', drop);
  paper.addEventListener('pointercancel', drop);

  // ---- the other buttons ----
  const onCard = () => (Stack.top(stack) ? $('keep') : paper).focus();
  $('undo').addEventListener('click', () => {
    stack = Stack.deal(before.pop(), today());
    write();
    show();
    say('Put back.');
    onCard();
  });
  $('more').addEventListener('click', () => {
    change(Stack.more(stack, today()), '');
    onCard();
  });
  $('again').addEventListener('click', () => {
    change(Stack.again(stack, today()), 'Every kept card is back in the pile.');
    onCard();
  });
  $('examples').addEventListener('click', () => {
    change(Stack.examples(today()), '');
    onCard();
  });

  const pasted = () => Stack.split(form.elements.notes.value, form.elements.by.value);
  function label() {
    const n = pasted().length;
    $('add').textContent = n ? `Add ${many(n, 'card')}` : 'Add cards';
  }
  form.addEventListener('input', label);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const texts = pasted();
    if (!texts.length) {
      $('added').textContent = 'Paste or type something first.';
      form.elements.notes.focus();
      return;
    }
    const { stack: next, added, same } = Stack.add(stack, texts, today());
    if (added) {
      change(next, '');
      form.elements.notes.value = '';
      label();
    }
    $('added').textContent = [
      added ? `Added ${many(added, 'card')}.` : '',
      same ? `${many(same, 'card was', 'cards were')} already here.` : '',
    ]
      .join(' ')
      .trim();
  });

  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(Stack.toText(Stack.kept(stack)));
      $('did').textContent = 'Copied the kept cards.';
    } catch {
      $('did').textContent = 'Copying is blocked here. Download them instead.';
    }
  });
  $('save').addEventListener('click', () =>
    Save.download(
      new Blob([Stack.toText(stack.cards)], { type: 'text/plain;charset=utf-8' }),
      'card-stack.txt',
      (text) => {
        $('did').textContent = text;
      },
    ),
  );
  $('clear').addEventListener('click', () => {
    change(Stack.deal(Stack.empty(), today()), 'Deleted every card.');
    $('undo').focus();
  });

  // ---- a new day, or the same stack open in another tab ----
  function open() {
    stack = Stack.deal(read() || Stack.examples(today()), today());
    show();
  }
  addEventListener('storage', (event) => {
    if (event.key === KEY || event.key === null) {
      before = [];
      open();
      say('');
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && stack.day !== today()) {
      stack = Stack.deal(stack, today());
      before = [];
      write();
      show();
      say('');
    }
  });
  open();
  label();
})();
