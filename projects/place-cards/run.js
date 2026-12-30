(function () {
  'use strict';
  const cards = globalThis.PlaceCards;
  const { $, make, say, choice } = globalThis.Tool;
  const form = $('controls');
  const EXAMPLES = {
    Desk: {
      quiet: 5,
      steps: [
        'Fill a glass of water',
        'Plug in the laptop',
        'Put the phone face down',
        'Close every tab from yesterday',
        'Write down the one thing for this session',
        'Set a timer for 25 minutes and start it',
      ],
    },
    Car: {
      quiet: 0,
      steps: [
        'Seat belt, mirrors, phone on the mount',
        'Set the route',
        'Choose one thing to listen to',
        'Take three slow breaths before you pull out',
      ],
    },
    Café: {
      quiet: 1,
      steps: [
        'Order before you sit down',
        'Pick a seat facing a wall',
        'Open only the document you came for',
        'Decide what done looks like today',
      ],
    },
    Kitchen: {
      quiet: 0,
      steps: [
        'Clear one counter',
        'Put a pan of water on',
        'Take everything out of the fridge that you need',
        'Wash as you go',
      ],
    },
    Bedroom: {
      quiet: 3,
      steps: [
        'Put the phone on its charger, out of reach',
        'Lay out clothes for tomorrow',
        "Write tomorrow's first task on paper",
        'Lights off',
      ],
    },
    Blank: { quiet: 0, steps: [] },
  };

  for (const name of Object.keys(EXAMPLES)) choice('examples', 'example', name, name);
  for (const minutes of cards.QUIET) choice('quiet', 'quiet', String(minutes), minutes ? String(minutes) : 'None');

  let card;
  const read = () =>
    cards.clean({
      place: form.elements.place.value,
      quiet: form.elements.quiet.value,
      steps: form.elements.steps.value,
    });
  function fill(next) {
    form.elements.place.value = next.place;
    form.elements.quiet.value = String(next.quiet);
    form.elements.steps.value = next.steps.join('\n');
  }
  function show() {
    card = read();
    const list = make('ol');
    card.steps.slice(0, 2).forEach((step) => list.append(make('li', { textContent: step })));
    const minutes = card.quiet ? `${card.quiet} quiet ${card.quiet === 1 ? 'minute' : 'minutes'}, then ` : '';
    const count = `${card.steps.length} ${card.steps.length === 1 ? 'step' : 'steps'}`;
    $('preview').replaceChildren(
      make('b', { textContent: card.place || 'Your place' }),
      make('span', {
        textContent: card.steps.length ? minutes + count : 'Add a step to begin',
      }),
      list,
    );
    $('go').disabled = $('link').disabled = !card.steps.length;
    say('');
  }

  function change(event) {
    if (event.target.name === 'example') {
      const name = event.target.value;
      fill(cards.clean({ place: name === 'Blank' ? '' : name, ...EXAMPLES[name] }));
    }
    show();
  }
  $('go').addEventListener('click', () => {
    location.hash = cards.toHash(card, true);
  });
  $('link').addEventListener('click', async () => {
    const url = location.href.split('#')[0] + cards.toHash(card, true);
    try {
      await navigator.clipboard.writeText(url);
      say('Link copied. Opening it starts the card.');
    } catch {
      history.replaceState(null, '', cards.toHash(card));
      say('Copying is blocked here. Press Start now, then copy the address bar.');
    }
  });

  // ---- running a card ----
  let timer = 0;
  let at = 0; // the step being shown
  let undone = [];
  function move(text, act, plain) {
    const button = make('button', {
      type: 'button',
      textContent: text,
      className: plain ? 'button plain' : 'button',
    });
    button.addEventListener('click', act);
    return button;
  }
  function screen({ title, count, moves, up, focus = true }) {
    $('where').textContent = card.place;
    $('step').textContent = title;
    $('count').textContent = count;
    $('moves').replaceChildren(...moves);
    $('run').style.setProperty('--up', up.toFixed(3));
    document.title = `${title} · ${card.place || 'Place Cards'}`;
    if (focus) $('step').focus({ preventScroll: true });
  }
  function quiet() {
    const whole = card.quiet * 60;
    let left = whole;
    let last = performance.now();
    let paused = false;
    const pause = move(
      'Pause',
      () => {
        paused = !paused;
        last = performance.now();
        pause.textContent = paused ? 'Go on' : 'Pause';
      },
      true,
    );
    screen({
      title: 'Breathe slowly',
      count: cards.clock(left),
      up: 0,
      moves: [
        move('Go to the first step', () => {
          clearInterval(timer);
          step(0);
        }),
        pause,
      ],
    });
    timer = setInterval(() => {
      // measured from the clock, so a sleeping tab does not lose time
      const now = performance.now();
      if (!paused) left -= (now - last) / 1000;
      last = now;
      if (left <= 0) {
        clearInterval(timer);
        step(0);
        return;
      }
      $('count').textContent = cards.clock(Math.ceil(left));
      $('run').style.setProperty('--up', cards.progress(card, { quietDone: 1 - left / whole }).toFixed(3));
    }, 250);
  }
  function step(i) {
    at = i;
    if (i >= card.steps.length) return end();
    const moves = [
      move('Done', () => {
        undone = undone.filter((s) => s !== i);
        step(i + 1);
      }),
      move(
        'Skip',
        () => {
          if (!undone.includes(i)) undone.push(i);
          step(i + 1);
        },
        true,
      ),
    ];
    if (i > 0) moves.push(move('Back', () => step(i - 1), true));
    screen({
      title: card.steps[i],
      count: `Step ${i + 1} of ${card.steps.length}`,
      up: cards.progress(card, { quietDone: 1, stepsDone: i }),
      moves,
    });
  }
  function end() {
    const skipped = undone.length
      ? `You skipped ${undone.length}: ${undone
          .sort((a, b) => a - b)
          .map((i) => card.steps[i])
          .join(', ')}.`
      : 'Every step is done.';
    screen({
      title: 'That was the last step',
      count: skipped,
      up: 1,
      moves: [
        move('Run it again', start),
        move(
          'Change this card',
          () => {
            location.hash = cards.toHash(card);
          },
          true,
        ),
      ],
    });
  }
  function start() {
    undone = [];
    clearInterval(timer);
    if (card.quiet) quiet();
    else step(0);
  }

  function open() {
    clearInterval(timer);
    const from = cards.fromHash(location.hash);
    const first = cards.clean({ place: 'Desk', ...EXAMPLES.Desk });
    const known = location.hash.length > 1;
    fill(known ? from.card : first);
    show();
    if (!known) form.elements.example.value = 'Desk';
    const running = from.start && card.steps.length > 0;
    $('run').hidden = !running;
    $('make').hidden = $('note').hidden = running;
    if (running) start();
    else document.title = 'Place Cards: one step at a time';
    scrollTo(0, 0);
  }
  globalThis.Tool.start({ open, change, link: () => cards.toHash(card) });
})();
