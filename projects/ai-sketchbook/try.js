/* The "try it" box in a lesson: a few numbers to change, bars to compare and one sentence that says what it means. */
(function () {
  'use strict';
  const box = document.querySelector('#try');
  if (!box) return;
  const money = (v) =>
    `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: v < 0.1 ? 4 : 2 })}`;
  const whole = (v) => Math.round(v).toLocaleString('en-US');
  const percent = (v) => `${Math.round(v * 100)}%`;
  const times = (v) => (v >= 10 ? Math.round(v) : Math.round(v * 10) / 10);
  const make = (tag, set = {}, ...inside) => {
    const el = Object.assign(document.createElement(tag), set);
    el.append(...inside);
    return el;
  };

  // [name, label, first value, least, most, step, how to show it]
  const KINDS = {
    tokens: {
      title: 'Try it: cut a sentence, then price it',
      type: 'How does a pelican decide what to eat for breakfast?',
      fields: [
        ['sent', 'Tokens in, each request', 6000, 100, 100000, 100, whole],
        ['back', 'Tokens out, each request', 400, 10, 10000, 10, whole],
        ['sentPrice', 'Price of a million tokens in', 3, 0.1, 10, 0.1, money],
        ['backPrice', 'Price of a million tokens out', 15, 0.5, 50, 0.5, money],
        ['calls', 'Requests a day', 1000, 10, 100000, 10, whole],
      ],
      work(v) {
        const cost = Sums.tokens(v);
        const total = cost.sent + cost.back;
        return {
          say: `${money(total)} a day. ${percent(cost.sent / total)} of it is what you send.`,
          bars: [
            ['Tokens in', cost.sent, money(cost.sent), 'sea'],
            ['Tokens out', cost.back, money(cost.back), 'coral'],
          ],
        };
      },
      note: 'The prices are examples. Put in the ones from your provider, the company that runs the model.',
    },
    loop: {
      title: 'Try it: watch the bill grow',
      fields: [
        ['turns', 'Turns', 20, 1, 60, 1, whole],
        ['start', 'Tokens on the first turn', 4000, 500, 40000, 500, whole],
        ['more', 'Tokens added each turn', 1500, 100, 10000, 100, whole],
      ],
      work(v) {
        const { total, last, saved } = Sums.loop(v);
        const double = Sums.loop({ ...v, turns: v.turns * 2 }).total;
        return {
          say: `The last turn sends ${whole(last)} tokens, but the whole job sends ${whole(total)}. Twice as many turns would send ${times(double / total)} times as many.`,
          bars: [
            ['Last turn', last, whole(last), 'sea'],
            ['Whole job', total, whole(total), 'coral'],
            ['Whole job when repeats are cheaper', saved, whole(saved), 'leaf'],
          ],
        };
      },
      note: 'The last bar uses caching, which has its own lesson. New tokens count 1.25 times and repeats a tenth, close to what many providers charge. Tokens out are not counted.',
    },
    caching: {
      title: 'Try it: where does the clock go?',
      fields: [
        ['shared', 'Tokens that are the same every time', 20000, 1000, 200000, 1000, whole],
        ['question', 'New tokens in each call', 300, 50, 10000, 50, whole],
        ['calls', 'Calls, close together', 100, 1, 1000, 1, whole],
        ['price', 'Price of a million tokens in', 3, 0.1, 10, 0.1, money],
      ],
      work(v) {
        const cost = Sums.caching(v);
        const say =
          cost.end < cost.none
            ? `Moving the time to the end makes this ${times(cost.top / cost.end)} times cheaper. Nothing else changed.`
            : 'With a single call there is nothing to reuse, so saving the start costs a little extra.';
        return {
          say,
          bars: [
            ['No caching', cost.none, money(cost.none), 'stone'],
            ['Caching on, time at the top', cost.top, money(cost.top), 'coral'],
            ['Caching on, time at the end', cost.end, money(cost.end), 'leaf'],
          ],
        };
      },
      note: 'Saving the start counts 1.25 times the normal price and reading it back a tenth. Providers differ, and saved work expires.',
    },
    routing: {
      title: 'Try it: how much would routing save?',
      fields: [
        ['requests', 'Requests a day', 10000, 100, 100000, 100, whole],
        ['easy', 'Share that is easy', 70, 0, 100, 1, (v) => `${v}%`],
        ['strong', 'Strong model, each request', 0.04, 0.005, 0.2, 0.005, money],
        ['small', 'Small model, each request', 0.004, 0.001, 0.05, 0.001, money],
        ['failed', 'Easy ones that fail and move up', 10, 0, 100, 1, (v) => `${v}%`],
      ],
      work(v) {
        const { all, routed } = Sums.routing(v);
        const saved = 1 - routed / all;
        return {
          say:
            saved > 0.005
              ? `Routing takes ${percent(saved)} off the bill.`
              : 'Here routing saves nothing. Keep the one strong model.',
          bars: [
            ['Strong model for everything', all, money(all), 'coral'],
            ['Easy ones to the small model', routed, money(routed), 'leaf'],
          ],
        };
      },
      note: 'This counts only failures you notice. The ones you miss cost more, so check a sample.',
    },
    evals: {
      title: 'Try it: how sure is your score?',
      fields: [
        ['asked', 'Questions in your test', 20, 5, 1000, 1, whole],
        ['score', 'Share that passed', 80, 0, 100, 1, (v) => `${v}%`],
      ],
      work(v) {
        const passed = Math.round((v.asked * v.score) / 100);
        const p = passed / v.asked;
        const [low, high] = Sums.range(passed, v.asked);
        return {
          say: `${passed} of ${v.asked} is ${percent(p)}. The true score is likely between ${percent(low)} and ${percent(high)}.`,
          bars: [
            ['Your score', p, percent(p), 'sun', 1],
            ['Where the true score may be', high - low, `${percent(low)} to ${percent(high)}`, 'sea', 1, low],
            ['Three good answers in a row', p ** 3, percent(p ** 3), 'coral', 1],
          ],
        };
      },
      note: 'The range holds 19 times out of 20 if your questions are like the real ones. Add questions and watch it shrink.',
    },
    finished: {
      title: 'Try it: which model is cheaper?',
      fields: [
        ['aPrice', 'Small model, each task', 0.02, 0.001, 1, 0.001, money],
        ['aFinish', 'Small model finishes', 60, 0, 100, 1, (v) => `${v}%`],
        ['bPrice', 'Strong model, each task', 0.1, 0.001, 2, 0.001, money],
        ['bFinish', 'Strong model finishes', 95, 0, 100, 1, (v) => `${v}%`],
        ['fix', 'A person fixes a failure for', 4, 0, 50, 0.5, money],
      ],
      work(v) {
        const a = Sums.finished({ price: v.aPrice, finish: v.aFinish, fix: v.fix });
        const b = Sums.finished({ price: v.bPrice, finish: v.bFinish, fix: v.fix });
        const [low, high] = [Math.min(a, b), Math.max(a, b)];
        return {
          say:
            high / low < 1.05
              ? 'They cost about the same. Pick the faster one.'
              : `The ${a < b ? 'small' : 'strong'} model is ${times(high / low)} times cheaper for each finished task.`,
          bars: [
            ['Small model', a, money(a), 'leaf'],
            ['Strong model', b, money(b), 'coral'],
          ],
        };
      },
      note: 'Set the cost of a person to zero and see what changes.',
    },
    saving: {
      title: 'Try it: take the bill apart',
      ticks: [
        ['less', 'Send 40% less', true],
        ['reuse', 'Reuse the start from the cache', true],
        ['shorter', 'Ask for answers half as long'],
        ['wait', 'Send it as a batch, at half price'],
        ['small', 'Use a model at a fifth of the price'],
      ],
      work(v) {
        const today = Sums.saving({});
        const after = Sums.saving(v);
        return {
          say:
            after === today
              ? `1,000 jobs cost ${money(today)} today. Tick a step.`
              : `${money(today)} becomes ${money(after)}. That is ${percent(1 - after / today)} off.`,
          bars: [
            ['Today', today, money(today), 'coral'],
            ['After', after, money(after), 'leaf'],
          ],
        };
      },
      note: 'An example job: 20,000 tokens in, of which 15,000 are the same each time, and 800 out, at $3 and $15 for a million tokens.',
    },
  };

  const kind = box.dataset.kind;
  box.hidden = false;
  if (kind === 'system') {
    system();
    return;
  }
  const { title, type, fields = [], ticks = [], work, note } = KINDS[kind];
  const say = make('p', { className: 'say' });
  say.setAttribute('role', 'status');
  const bars = make('div', { className: 'bars' });
  const form = make('form', { autocomplete: 'off' });
  form.addEventListener('submit', (event) => event.preventDefault());
  const inputs = {};
  for (const [name, label, value, min, max, step, show] of fields) {
    // A long slider moves by equal steps of size, not of number, so small values stay easy to pick.
    const long = max / Math.max(min, step) > 500 && min > 0;
    const input = make('input', { type: 'range', id: `try-${name}` });
    Object.assign(
      input,
      long
        ? { min: 0, max: 200, step: 1, value: (200 * Math.log(value / min)) / Math.log(max / min) }
        : { min, max, step, value },
    );
    let touched = false;
    input.addEventListener('input', () => {
      touched = true;
    });
    const read = () => {
      if (!touched) return value;
      if (!long) return Number(input.value);
      const raw = min * (max / min) ** (input.value / 200);
      const size = 10 ** Math.max(0, Math.floor(Math.log10(raw)) - 1);
      return Math.round(raw / size) * size;
    };
    const out = make('output', { htmlFor: input.id });
    inputs[name] = { input, out, show, read };
    form.append(
      make(
        'div',
        { className: 'field' },
        make('div', { className: 'row' }, make('label', { htmlFor: input.id, textContent: label }), out),
        input,
      ),
    );
  }
  for (const [name, label, checked = false] of ticks) {
    const input = make('input', { type: 'checkbox', checked });
    inputs[name] = { input, read: () => input.checked };
    form.append(make('label', { className: 'tick' }, input, label));
  }
  function draw() {
    const v = Object.fromEntries(Object.entries(inputs).map(([name, field]) => [name, field.read()]));
    const result = work(v);
    for (const [name, { input, out, show }] of Object.entries(inputs))
      if (out) {
        out.textContent = show(v[name]);
        input.setAttribute('aria-valuetext', show(v[name]));
      }
    say.textContent = result.say;
    const most = Math.max(...result.bars.map((b) => b[4] || b[1])) || 1;
    result.bars.forEach(([name, size, shown, fill, , from = 0], i) => {
      const row =
        bars.children[i] ||
        bars.appendChild(
          make(
            'div',
            {},
            make('div', { className: 'row' }, make('span'), make('b')),
            make('div', { className: 'bar' }, make('i')),
          ),
        );
      row.querySelector('span').textContent = name;
      row.querySelector('b').textContent = shown;
      const bar = row.querySelector('i');
      bar.style.setProperty('--wide', `${(100 * size) / most}%`);
      bar.style.setProperty('--from', `${(100 * from) / most}%`);
      bar.style.setProperty('--fill', `var(--sk-${fill})`);
    });
  }
  form.addEventListener('input', draw);
  const answer = make('div', { className: 'answer' }, say, bars, make('p', { className: 'soft', textContent: note }));
  box.append(make('h2', { textContent: title }));
  if (type) {
    const text = make('input', { type: 'text', id: 'try-text', value: type, maxLength: 200 });
    const count = make('p', { className: 'soft' });
    count.setAttribute('role', 'status');
    const row = make('div', { className: 'bars' }, make('div', { className: 'pieces' }));
    const cut = () => {
      const list = Sums.pieces(text.value);
      row.firstChild.replaceChildren(
        ...list.map((piece, i) => {
          const el = make('span', { textContent: piece.replace(/^\s+/, '\u00b7') });
          el.style.background = `var(--sk-${['sun', 'sea', 'coral', 'leaf'][i % 4]})`;
          return el;
        }),
      );
      count.textContent = `About ${list.length} ${list.length === 1 ? 'token' : 'tokens'}. This is a rough cut, and every model cuts in its own way. A dot is a space.`;
    };
    text.addEventListener('input', cut);
    box.append(
      make('div', { className: 'field' }, make('label', { htmlFor: 'try-text', textContent: 'Your sentence' }), text),
      row,
      count,
    );
    cut();
  }
  box.append(make('div', { className: 'sum' }, form, answer));
  draw();

  /** The last lesson: tap a part and read why it is there. */
  function system() {
    const PARTS = [
      [
        'question',
        'Question',
        'Everything starts with what the person wants. Collect real ones, because they become your test.',
        'evals',
        'Evals',
      ],
      [
        'router',
        'Router',
        'Without it, you pay the strong model\'s price for "what are your hours?"',
        'model-routing',
        'Choosing a model',
      ],
      [
        'context',
        'Context',
        'Without it, the model guesses. Everything it knows about this job has to be in here.',
        'context-engineering',
        'Context engineering',
      ],
      [
        'cache',
        'Steady part first',
        'Without this order, you pay full price for the same rules on every call.',
        'prompt-caching',
        'Prompt caching',
      ],
      [
        'search',
        'Search',
        "Without it, the model cannot know your handbook, your prices or yesterday's news.",
        'retrieval',
        'Retrieval',
      ],
      [
        'model',
        'Model',
        'It reads tokens and writes tokens. You can swap it when a better one comes out. Run your evals again each time you do.',
        'tokens',
        'Tokens',
      ],
      [
        'tools',
        'Tools',
        'Without them, it can only talk. With them it needs a limit, because every turn sends the whole story again.',
        'agents',
        'Agents',
      ],
      [
        'check',
        'Check',
        'Without it, a smooth wrong answer goes straight out. Start with plain code: is the format right, is the number real?',
        'evals',
        'Evals',
      ],
      [
        'person',
        'A person',
        'Without one, a rare mistake can become a costly one. Ask where it would hurt, not everywhere.',
        'cost-per-outcome',
        'Cost per finished task',
      ],
      [
        'answer',
        'Answer',
        'The finish line. Decide what "done" means before you count anything.',
        'cost-per-outcome',
        'Cost per finished task',
      ],
      [
        'evals',
        'Evals',
        'Without them, every change is a guess, and you are afraid to touch anything.',
        'evals',
        'Evals',
      ],
      [
        'cost',
        'Cost per finished task',
        'Without it, you can cut the bill and raise the cost at the same time.',
        'cost-per-outcome',
        'Cost per finished task',
      ],
    ];
    const sketch = document.querySelector('.player .sk').cloneNode(true);
    sketch.classList.remove('live');
    sketch.classList.add('pick');
    for (const g of sketch.querySelectorAll('.new')) g.classList.remove('new');
    const title = make('h3');
    const words = make('p', { className: 'say' });
    const link = make('a');
    const reply = make('div', { className: 'answer' }, title, words, make('p', {}, link));
    reply.setAttribute('aria-live', 'polite');
    const buttons = PARTS.map(([id, name, why, slug, lesson]) => {
      const button = make('button', { type: 'button', textContent: name });
      button.addEventListener('click', () => {
        for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
        for (const part of sketch.querySelectorAll('.part'))
          part.classList.toggle('now', part.classList.contains(`p-${id}`));
        title.textContent = name;
        words.textContent = why;
        link.textContent = `The lesson: ${lesson}`;
        link.href = `../${slug}/`;
      });
      return button;
    });
    box.append(
      make('h2', { textContent: 'Try it: why is this box here?' }),
      make('div', { className: 'partlist' }, ...buttons),
      make('div', { className: 'system' }, make('div', { className: 'paper' }, sketch), reply),
    );
    buttons[2].click();
  }
})();
