/* The page: a plan in the box, the lanes above it, and a bar for each number of agents. */
(function () {
  'use strict';
  const C = globalThis.Crew;
  const S = globalThis.CrewScene;
  const { calm, play } = globalThis.Cr8;
  const { $, make, copy, start } = globalThis.Tool;
  const form = $('controls');
  const EXAMPLES = {
    feature: {
      check: 10,
      handoff: 5,
      plan: `Read the old code: 15 min
Agree on the design: 10 min, after Read the old code
Build the API: 40 min, after Agree on the design
Build the form: 30 min, after Agree on the design
Write the emails: 15 min, after Agree on the design
Move the old data: 35 min, after Read the old code
Write the tests: 25 min, after Build the API
Write the help page: 15 min, after Build the form
Try it all: 20 min, after Write the tests, Write the help page, Write the emails and Move the old data`,
    },
    research: {
      check: 2,
      handoff: 3,
      plan: `Pick the questions: 5 min
Read the filings: 30 min, after Pick the questions
Read the news: 20 min, after Pick the questions
Read the reviews: 25 min, after Pick the questions
Read the papers: 35 min, after Pick the questions
Compare the prices: 20 min, after Pick the questions
Talk to the forum: 15 min, after Pick the questions
Write it up: 20 min, after Read the filings, Read the news, Read the reviews, Read the papers, Compare the prices and Talk to the forum`,
    },
    small: {
      check: 12,
      handoff: 0,
      plan: `Fix the login bug: 10 min
Rename the button: 5 min
Update the price list: 8 min
Speed up the search: 25 min
Fix the typo: 3 min
Add the new logo: 6 min
Sort the orders by date: 12 min
Clean up the old tests: 15 min`,
    },
  };

  const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
  const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const write = (text, x, y, size, fill) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}">${escape(text)}</text>`;
  const pen = document.createElement('canvas').getContext('2d');
  /** As much of a name as fits in a width. */
  function fits(name, width, size) {
    pen.font = `750 ${size}px "Bricolage Grotesque", sans-serif`;
    if (width < size * 2.2) return '';
    if (pen.measureText(name).width <= width) return name;
    let cut = name;
    while (cut && pen.measureText(`${cut}...`).width > width) cut = cut.slice(0, -1);
    return cut.trim().length > 2 ? `${cut.trim()}...` : '';
  }

  let answer = null;
  let tasks = [];
  let left = 0; // lines that are not in the plan
  let shown = 0; // the number of agents in the picture
  let picked = 0; // the number someone asked for, or 0 for "enough"
  const settings = () => ({
    check: Number(form.elements.check.value) || 0,
    handoff: Number(form.elements.handoff.value) || 0,
  });

  // ---- the picture ----
  let raf = 0;
  function draw(animate) {
    const run = answer.runs[shown - 1];
    const { check } = settings();
    const words = `With ${plural(run.agents, 'agent')} the plan takes ${C.time(run.minutes)}.`;
    const part = (i, inside, from) => `<g data-from="${from}"><title>${escape(tasks[i].name)}</title>${inside}</g>`;
    $('sheet').innerHTML =
      `<svg viewBox="0 0 ${S.W} ${S.H}" role="img" aria-label="${words} One lane for each agent${check ? ', and one for you' : ''}.">` +
      S.pool(run, check, write) +
      S.clock(run, check, write, C.time) +
      tasks.map((_, i) => part(i, S.float(tasks, run, check, i, write, fits), run.blocks[i].start)).join('') +
      (check ? tasks.map((_, i) => part(i, S.tick(run, check, i), run.blocks[i].from)).join('') : '') +
      `</svg>`;
    cancelAnimationFrame(raf);
    if (!animate || calm.matches) return;
    // The plan runs in two seconds: each piece shows up when its turn comes.
    const pieces = [...$('sheet').querySelectorAll('[data-from]')].map((el) => ({ el, from: Number(el.dataset.from) }));
    pieces.forEach(({ el }) => (el.style.opacity = 0));
    let began = 0;
    const frame = (ms) => {
      began = began || ms;
      const now = ((ms - began) / 2000) * run.minutes;
      for (const { el, from } of pieces) {
        const age = Math.min(1, Math.max(0, ((now - from) / run.minutes) * 9));
        el.style.opacity = age;
        el.setAttribute('transform', `translate(${(1 - age) * -26} 0)`);
      }
      if (now < run.minutes * 1.15) raf = requestAnimationFrame(frame);
      else play('tick');
    };
    raf = requestAnimationFrame(frame);
  }

  // ---- a bar for each number of agents ----
  function bars() {
    const slowest = Math.max(...answer.runs.map((r) => r.minutes));
    $('bars').replaceChildren(
      ...answer.runs.slice(0, Math.max(4, answer.enough + 3, shown)).map((run) => {
        const input = make('input', {
          type: 'radio',
          name: 'agents',
          value: run.agents,
          checked: run.agents === shown,
        });
        const bar = make('i');
        bar.style.width = `${(run.minutes / slowest) * 100}%`;
        const line = make(
          'span',
          {},
          make('b', { textContent: run.agents }),
          make('span', { className: 'track' }, bar),
          make('em', { textContent: C.time(run.minutes) }),
        );
        const label = make('label', { className: run.agents === answer.enough ? 'enough' : '' }, input, line);
        return label;
      }),
    );
  }

  // ---- the words ----
  function words() {
    const { enough, runs, holds, chain, checking, changes } = answer;
    const now = runs[enough - 1].minutes;
    const next = runs[enough];
    $('answer').textContent = `${plural(enough, 'agent')} ${enough === 1 ? 'is' : 'are'} enough.${
      next && next.minutes > now + 0.5 ? ' One more makes it slower.' : next ? ' One more changes almost nothing.' : ''
    }${C.leftOut(left)}`;
    $('time-big').textContent = C.time(now);
    const alone = runs[0].minutes;
    $('time-says').textContent =
      enough === 1
        ? `One agent does it all. ${next ? 'Others would only wait.' : ''}`
        : `One agent alone takes ${C.time(alone)}, so ${enough} agents make it ${(alone / now).toFixed(1)} times as fast.`;
    $('hold-big').textContent = holds === 'you' ? 'You' : 'The longest chain';
    $('hold-says').textContent =
      holds === 'you'
        ? `${plural(tasks.length, 'check')} take ${C.time(checking)}, and you do them one at a time. No number of agents gets under that.`
        : `These have to follow each other, and that takes ${C.time(chain.minutes)}${settings().check ? ' with your checks' : ''}: ${chain.places.map((i) => tasks[i].name).join(', then ')}.`;
    $('changes').replaceChildren(
      ...changes.map((c) =>
        make(
          'li',
          {},
          make('b', { textContent: c.saves > 0.5 ? C.time(c.saves) : c.saves < -0.5 ? 'Slower' : 'Nothing' }),
          make('span', { textContent: c.what }),
        ),
      ),
    );
  }

  // ---- the form ----
  function update({ animate = true } = {}) {
    const got = C.read(form.elements.plan.value);
    $('problems').textContent = got.problems.slice(0, 3).join(' ');
    ({ tasks, left } = got);
    answer = C.plan(tasks, settings());
    $('work').hidden = !answer;
    if (!answer) {
      $('answer').textContent = got.problems.length
        ? 'Fix the line above to see the plan.'
        : 'Write a plan to see how many agents it needs.';
      $('sheet').innerHTML = '';
      $('bars').replaceChildren();
      return;
    }
    if (picked > answer.runs.length) picked = 0;
    shown = picked || answer.enough;
    bars();
    words();
    draw(animate);
  }
  const which = () => Object.keys(EXAMPLES).find((key) => EXAMPLES[key].plan === form.elements.plan.value.trim());
  function take(key) {
    const { plan, check, handoff } = EXAMPLES[key];
    form.elements.plan.value = plan;
    form.elements.check.value = check;
    form.elements.handoff.value = handoff;
    picked = 0;
  }
  let wait = 0;
  function change({ target }) {
    clearTimeout(wait);
    if (target.name === 'agents') {
      picked = shown = Number(target.value);
      draw(true);
      return;
    }
    if (target.name === 'example') {
      take(target.value);
      update();
      return;
    }
    const key = which();
    for (const input of form.elements.example) input.checked = input.value === key;
    wait = setTimeout(update, 350);
  }
  /** A link holds the two times and the plan, so a team can open the same one. */
  function link() {
    const { check, handoff } = settings();
    const key = which();
    const parts =
      key && EXAMPLES[key].check === check && EXAMPLES[key].handoff === handoff
        ? { example: key }
        : { check, handoff, plan: form.elements.plan.value };
    return `#${new URLSearchParams({ ...parts, ...(picked ? { agents: picked } : {}) })}`;
  }
  function open() {
    const from = new URLSearchParams(location.hash.slice(1));
    const key = from.get('example') in EXAMPLES ? from.get('example') : 'feature';
    take(key);
    if (from.has('plan')) {
      form.elements.plan.value = from.get('plan').slice(0, 6000);
      form.elements.check.value = Number(from.get('check')) || 0;
      form.elements.handoff.value = Number(from.get('handoff')) || 0;
    }
    for (const input of form.elements.example) input.checked = input.value === which();
    picked = Number(from.get('agents')) || 0;
    update();
  }
  const keep = start({ open, change, link });
  $('link').addEventListener('click', () => {
    keep();
    Save.copyLink(globalThis.Tool.say);
  });
  $('note').addEventListener('click', () => {
    if (!answer) return;
    const text = [
      $('answer').textContent,
      `It takes ${$('time-big').textContent}. ${$('time-says').textContent}`,
      `What holds it up: ${$('hold-says').textContent}`,
      ...answer.changes.map((c) => `- ${c.what}: ${c.saves > 0.5 ? `saves ${C.time(c.saves)}` : 'saves nothing'}`),
    ];
    copy(text.join('\n'), 'Note copied.', 'Copying is blocked here.');
  });
  document.fonts.ready.then(() => answer && draw(false));
  calm.addEventListener('change', () => answer && draw(false));
})();
