/* How Many Agents?: how long a plan takes with 1, 2, 3 or more agents, when one person checks what they make.
   One file, no dependencies. It runs in a browser (globalThis.Crew), in Node (require) and by itself:

     node crew.js plan.txt --check 10 --handoff 5

   README.md explains the rules it follows. */
(function (root) {
  'use strict';
  const MOST_TASKS = 60;
  const MOST_AGENTS = 12;

  // ---- reading a plan: one task on each line, such as "Write the tests: 20 min, after Build the form" ----
  const LINE =
    /^(.+?)\s*[:,\t]\s*(\d+(?:\.\d+)?)\s*(h|hr|hrs|hours?|m|min|mins|minutes?)?\s*(?:[,;]?\s*after\s+(.+))?$/i;
  // Without the colon the time needs its unit, so "Write chapter 3" is not a task of 3 minutes.
  const LOOSE = /^(.+?)\s+(\d+(?:\.\d+)?)\s*(h|hr|hrs|hours?|m|min|mins|minutes?)\b\s*(?:[,;]?\s*after\s+(.+))?$/i;
  const same = (text) => text.toLowerCase().replace(/\s+/g, ' ').trim();

  /**
   * Gives { tasks: [{ name, minutes, after: [places in the list] }], problems: ['Line 3 ...'], left }.
   * left is how many lines are not in the plan, so an answer can say that it is about less than the whole.
   */
  function read(text) {
    const problems = [];
    let left = 0;
    const leave = (problem) => {
      left++;
      problems.push(problem);
    };
    const rows = [];
    String(text)
      .split(/\r?\n/)
      .forEach((raw, i) => {
        const line = raw.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim();
        if (!line || line.startsWith('#')) return;
        const got = line.match(LINE) || line.match(LOOSE);
        if (!got) return leave(`Line ${i + 1} needs a name and a time, like "Write the tests: 20 min".`);
        const minutes = Number(got[2]) * (/^h/i.test(got[3] || '') ? 60 : 1);
        if (!(minutes > 0)) return leave(`Line ${i + 1} needs a time above 0.`);
        if (rows.some((row) => same(row.name) === same(got[1])))
          return leave(`Line ${i + 1} uses the name "${got[1]}" again.`);
        rows.push({ line: i + 1, name: got[1], minutes, waits: got[4] || '' });
      });
    if (rows.length > MOST_TASKS) {
      problems.push(`It reads the first ${MOST_TASKS} tasks.`);
      left += rows.length - MOST_TASKS;
    }
    const kept = rows.slice(0, MOST_TASKS);
    const tasks = kept.map(({ line, name, minutes, waits }, me) => ({
      name,
      minutes,
      after: findAll(waits, kept, (missing) =>
        problems.push(`Line ${line} waits for "${missing}", which is not a task.`),
      ).filter((place) => place !== me),
    }));
    const ring = loop(tasks);
    if (ring) {
      problems.push(`These wait for each other, so none can start: ${ring.map((i) => tasks[i].name).join(', ')}.`);
      return { tasks: [], problems, left };
    }
    return { tasks, problems, left };
  }

  /** The tasks named in "Build the form and Draw the icons", also when a name has a comma or an "and" in it. */
  function findAll(text, rows, miss) {
    const found = new Set();
    let rest = same(text);
    while (rest) {
      const match = rows
        .map((row, place) => ({ name: same(row.name), place }))
        .filter(
          ({ name }) =>
            rest === name || (rest.startsWith(name) && /^\s*(,|;|&|\+|and\b)/.test(rest.slice(name.length))),
        )
        .sort((a, b) => b.name.length - a.name.length)[0];
      const word = match ? match.name : rest.split(/\s*(?:,|;|&|\+|\band\b)\s*/)[0] || rest;
      const short = match ? [match.place] : inside(word, rows);
      if (short.length === 1) found.add(short[0]);
      else miss(word);
      rest = rest.slice(word.length).replace(/^\s*(?:(?:,|;|&|\+|and\b)\s*)+/, '');
    }
    return [...found];
  }

  /** The tasks that hold these words, so "after the research" finds "Research the market" when it is the only one. */
  function inside(words, rows) {
    const part = ` ${words.replace(/^the /, '')} `;
    return rows.map((_, place) => place).filter((place) => ` ${same(rows[place].name)} `.includes(part));
  }

  /** Tasks that wait for each other in a ring, or nothing. */
  function loop(tasks) {
    const state = tasks.map(() => 0); // 1 while it is being followed, 2 when it is known to be fine
    const trail = [];
    const follow = (i) => {
      if (state[i] === 2) return null;
      if (state[i] === 1) return trail.slice(trail.indexOf(i));
      state[i] = 1;
      trail.push(i);
      for (const before of tasks[i].after) {
        const ring = follow(before);
        if (ring) return ring;
      }
      trail.pop();
      state[i] = 2;
      return null;
    };
    for (let i = 0; i < tasks.length; i++) {
      const ring = follow(i);
      if (ring) return ring;
    }
    return null;
  }

  // ---- the longest chain: what still takes this long with any number of agents ----
  /** For each task, the minutes from its start to the end of everything that waits for it, checks included. */
  function tails(tasks, check) {
    const next = tasks.map(() => []);
    tasks.forEach((task, i) => task.after.forEach((before) => next[before].push(i)));
    const memo = [];
    const tail = (i) => (memo[i] ??= tasks[i].minutes + check + Math.max(0, ...next[i].map(tail)));
    tasks.forEach((_, i) => tail(i));
    return { memo, next };
  }
  function chain(tasks, check = 0) {
    if (!tasks.length) return { minutes: 0, places: [] };
    const { memo, next } = tails(tasks, check);
    const longest = (places) => places.reduce((a, b) => (memo[b] > memo[a] ? b : a));
    const places = [longest(tasks.map((_, i) => i).filter((i) => !tasks[i].after.length))];
    while (next[places.at(-1)].length) places.push(longest(next[places.at(-1)]));
    return { minutes: memo[places[0]], places };
  }

  // ---- one run ----
  /**
   * Runs the plan minute by minute with some agents and one person.
   *   check    minutes the person needs for each finished task. Nothing that waits for a task starts before it is checked
   *   handoff  minutes an agent needs to catch up when another agent did the work it builds on
   * A free agent takes the task with the most work behind it. The person checks in the order things were finished.
   */
  function run(tasks, { agents = 1, check = 0, handoff = 0 } = {}) {
    const { memo: weight } = tails(tasks, check);
    const order = tasks.map((_, i) => i).sort((a, b) => weight[b] - weight[a] || a - b);
    const blocks = tasks.map(() => null); // { agent, start, wait, end, from, checked } for each task
    const busy = Array(agents).fill(0); // when each agent is free again
    let person = 0; // when the person is free again
    let now = 0;
    const isChecked = (i) => blocks[i] && blocks[i].checked <= now;
    while (!blocks.every(Boolean) || !tasks.every((_, i) => isChecked(i))) {
      // The person takes the next finished task.
      const finished = order.filter((i) => blocks[i] && blocks[i].end <= now && blocks[i].checked === undefined);
      finished.sort((a, b) => blocks[a].end - blocks[b].end);
      for (const i of finished) {
        if (check && person > now) break;
        blocks[i].from = now;
        blocks[i].checked = now + check;
        person = now + check;
      }
      // Free agents take tasks that wait for nothing. One who did the work before it needs no time to catch up.
      for (const i of order) {
        if (blocks[i] || !tasks[i].after.every(isChecked)) continue;
        const free = busy.map((until, agent) => agent).filter((agent) => busy[agent] <= now);
        if (!free.length) break;
        const catchUp = (agent) => (tasks[i].after.some((b) => blocks[b].agent !== agent) ? handoff : 0);
        const agent = free.reduce((a, b) => (catchUp(b) < catchUp(a) ? b : a));
        const wait = catchUp(agent);
        blocks[i] = { agent, start: now, wait, end: now + wait + tasks[i].minutes };
        busy[agent] = blocks[i].end;
      }
      // On to the next moment something ends.
      const ends = blocks.filter(Boolean).flatMap((b) => [b.end, b.checked]);
      const later = ends.filter((t) => t > now);
      if (later.length) now = Math.min(...later);
    }
    return { agents, minutes: Math.max(0, ...blocks.map((b) => b.checked)), blocks };
  }

  // ---- the answer ----
  const NEAR = 0.03; // within 3% of the best counts as the best

  /** Runs the plan with every number of agents, and says which is enough and what holds it up. */
  function plan(tasks, { check = 0, handoff = 0 } = {}) {
    if (!tasks.length) return null;
    const most = Math.min(MOST_AGENTS, Math.max(2, tasks.length));
    const runs = Array.from({ length: most }, (_, i) => run(tasks, { agents: i + 1, check, handoff }));
    const best = Math.min(...runs.map((r) => r.minutes));
    const enough = runs.find((r) => r.minutes <= best * (1 + NEAR));
    const longest = chain(tasks, check);
    const work = tasks.reduce((sum, t) => sum + t.minutes, 0);
    const checking = tasks.length * check;
    // The run can't be shorter than either of these, however many agents there are. The larger one holds it up.
    const holds = checking > longest.minutes ? 'you' : 'chain';
    return {
      runs,
      enough: enough.agents,
      best,
      chain: longest,
      work,
      checking,
      holds,
      changes: changes(tasks, enough, { check, handoff }),
    };
  }

  /** What one change would save, starting from the crew that is enough. The most useful change comes first. */
  function changes(tasks, now, { check, handoff }) {
    const { agents } = now;
    const longest = chain(tasks, check).places.reduce((a, b) => (tasks[b].minutes > tasks[a].minutes ? b : a));
    const after = (plan, settings) => run(plan, { agents, check, handoff, ...settings }).minutes;
    const list = [
      { key: 'agent', what: 'Add one more agent', minutes: after(tasks, { agents: agents + 1 }) },
      {
        key: 'split',
        what: `Split "${tasks[longest].name}" between two agents`,
        minutes: after(split(tasks, longest), { agents: agents + 1 }),
      },
    ];
    if (check)
      list.push({
        key: 'check',
        what: 'Check each task in half the time',
        minutes: after(tasks, { check: check / 2 }),
      });
    return list.map((c) => ({ ...c, saves: now.minutes - c.minutes })).sort((a, b) => b.saves - a.saves);
  }

  /** The same plan with one task in two halves. Whatever waited for the task now waits for both. */
  function split(tasks, place) {
    const half = { ...tasks[place], minutes: tasks[place].minutes / 2 };
    const rest = tasks.map((task, i) => {
      if (i === place) return half;
      return task.after.includes(place) ? { ...task, after: [...task.after, tasks.length] } : task;
    });
    return [...rest, half];
  }

  const time = (minutes) => {
    const all = Math.round(minutes);
    const [h, m] = [Math.floor(all / 60), all % 60];
    return h ? `${h} h${m ? ` ${m} min` : ''}` : `${all} min`;
  };

  /** Goes behind the answer when some lines are not in the plan. */
  const leftOut = (left) => (left ? ` That leaves out ${left} ${left === 1 ? 'line' : 'lines'} it can't use.` : '');

  const api = { MOST_TASKS, MOST_AGENTS, read, chain, run, plan, split, time, leftOut };
  if (typeof module === 'undefined' || !module.exports) {
    root.Crew = api;
    // In a project whose package.json says "type": "module", Node reads .js files another way.
    if (typeof document === 'undefined' && typeof process !== 'undefined')
      console.error('Save this file as crew.cjs and run that instead.');
    return;
  }
  module.exports = api;
  if (require.main === module) command(process.argv.slice(2));

  // ---- by itself, in a terminal ----
  function command(args) {
    const HELP = `How many agents does this plan need?

  node crew.js plan.txt [--check 10] [--handoff 5] [--agents 3] [--json]

  plan.txt     one task on each line, such as
                 Read the old code: 15 min
                 Write the API: 40 min, after Read the old code
  --check      minutes you need to check each finished task (0 if nobody checks)
  --handoff    minutes an agent needs to catch up on another agent's work
  --agents     draw this many agents, not the number that is enough
  --json       print everything as JSON

  Use - in place of plan.txt to read from a pipe.`;
    const flags = {};
    const files = [];
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '--json' || args[i] === '--help') flags[args[i].slice(2)] = true;
      else if (/^--(check|handoff|agents)$/.test(args[i])) flags[args[i].slice(2)] = Number(args[++i]);
      else files.push(args[i]);
    }
    const wrong = ['check', 'handoff', 'agents'].find((name) => name in flags && !(flags[name] >= 0));
    if (flags.help || files.length !== 1 || wrong) {
      if (wrong) console.error(`--${wrong} needs a number.\n`);
      console.log(HELP);
      process.exitCode = flags.help ? 0 : 2;
      return;
    }
    let text;
    try {
      text = require('node:fs').readFileSync(files[0] === '-' ? 0 : files[0], 'utf8');
    } catch {
      console.error(`Can't read ${files[0]}.`);
      process.exitCode = 2;
      return;
    }
    const { tasks, problems, left } = read(text);
    problems.forEach((problem) => console.error(problem));
    const settings = { check: flags.check || 0, handoff: flags.handoff || 0 };
    const answer = plan(tasks, settings);
    if (!answer) {
      process.exitCode = 1;
      return;
    }
    const shown = Math.min(MOST_AGENTS, Math.max(1, Math.round(flags.agents || answer.enough)));
    if (flags.json) {
      console.log(JSON.stringify({ tasks, left, ...settings, ...answer }, null, 2));
      return;
    }
    const bar = (minutes, scale) => '█'.repeat(Math.max(1, Math.round(minutes * scale)));
    const slowest = answer.runs[0].minutes;
    console.log(
      `\n${answer.enough === 1 ? 'One agent is' : `${answer.enough} agents are`} enough. The plan takes ${time(answer.runs[answer.enough - 1].minutes)}.${leftOut(left)}\n`,
    );
    answer.runs
      .slice(0, Math.max(answer.enough + 2, 4))
      .forEach((r) =>
        console.log(
          `  ${String(r.agents).padStart(2)}  ${bar(r.minutes, 40 / slowest).padEnd(41)}${time(r.minutes)}${r.agents === answer.enough ? '  <- enough' : ''}`,
        ),
      );
    console.log(
      answer.holds === 'you'
        ? `\nYour checking holds it up: ${tasks.length} checks take ${time(answer.checking)}, and you do them one at a time.`
        : `\nThe longest chain holds it up, at ${time(answer.chain.minutes)}: ${answer.chain.places.map((i) => tasks[i].name).join(' > ')}.`,
    );
    console.log('\nWhat one change would save:');
    answer.changes.forEach((c) => console.log(`  ${(c.saves > 0.5 ? time(c.saves) : 'nothing').padEnd(12)}${c.what}`));
    console.log(`\nWith ${shown} agent${shown === 1 ? '' : 's'}:`);
    const drawn = run(tasks, { agents: shown, ...settings });
    const scale = 60 / drawn.minutes;
    const lane = (name, parts) => {
      const cells = Array(61).fill('·');
      parts.forEach(([from, to, letter]) => {
        for (let x = Math.round(from * scale); x < Math.max(Math.round(from * scale) + 1, Math.round(to * scale)); x++)
          cells[x] = letter;
      });
      console.log(`  ${name.padEnd(9)}${cells.join('')}`);
    };
    const letter = (i) => String.fromCharCode(i < 26 ? 65 + i : i < 52 ? 71 + i : 48 + (i % 10));
    for (let a = 0; a < shown; a++)
      lane(
        `Agent ${a + 1}`,
        drawn.blocks.flatMap((b, i) => (b.agent === a ? [[b.start, b.end, letter(i)]] : [])),
      );
    if (settings.check)
      lane(
        'You',
        drawn.blocks.map((b, i) => [b.from, b.checked, letter(i)]),
      );
    console.log(`\n${tasks.map((t, i) => `  ${letter(i)}  ${t.name}`).join('\n')}\n`);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
