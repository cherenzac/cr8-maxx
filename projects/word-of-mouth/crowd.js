/* A crowd, and how something spreads through it. Same settings in, same story out.
   Runs in the browser (globalThis.Crowd) and in Node (require). */
(function (root) {
  'use strict';
  function random(text) {
    let s = 2166136261;
    for (let i = 0; i < text.length; i++) s = Math.imul(s ^ text.charCodeAt(i), 16777619);
    const next = () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.between = (lo, hi) => lo + next() * (hi - lo);
    return next;
  }

  /** People standing about, none too close to another. The seed decides where. */
  function crowd(seed, { w = 1000, h = 640, count = 400, gap = 34, edge = 26 } = {}) {
    const rng = random(`crowd ${seed}`);
    const people = [];
    let near = gap;
    for (let tries = 0; people.length < count; tries++) {
      if (tries > 4000) {
        near *= 0.94;
        tries = 0;
      } // a full room: stand a little closer
      const x = rng.between(edge, w - edge);
      const y = rng.between(edge, h - edge);
      if (people.every((p) => (p.x - x) ** 2 + (p.y - y) ** 2 > near * near)) people.push({ x, y });
    }
    // Everyone knows the people around them, and two who are far away.
    people.forEach((p, i) => {
      const order = people
        .map((q, j) => [j, (q.x - p.x) ** 2 + (q.y - p.y) ** 2])
        .filter(([j]) => j !== i)
        .sort((a, b) => a[1] - b[1]);
      p.knows = order.slice(0, 14).map(([j]) => j);
      for (let k = 0; k < 2; k++) p.knows.push(order[14 + Math.floor(rng() * (order.length - 14))][0]);
    });
    return people;
  }

  /** Round by round: each new person tells some people they know, and some of those join.
      tells: 0 to 10 people. joins: how many out of 10 say yes. first: how many people have it at the start.
      start: the person it begins with, or leave it out. limit: stop after this many rounds.
      asks holds every conversation, round by round: who told whom, and whether it was a yes. */
  function spread(people, { tells = 3, joins = 4, first = 1, seed = '', start = -1, limit = 99 } = {}) {
    const rng = random(`spread ${seed} ${tells} ${joins} ${first}${start < 0 ? '' : ` ${start}`}`);
    const middle = people.map((p, i) => [i, p]).sort(([, a], [, b]) => a.x - b.x)[Math.floor(people.length * 0.3)][0];
    const when = people.map(() => -1);
    const from = people.map(() => -1);
    const rounds = [[]];
    const begin = [start < 0 ? middle : start];
    while (begin.length < first) {
      const i = Math.floor(rng() * people.length);
      if (!begin.includes(i)) begin.push(i);
    }
    begin.forEach((i) => {
      when[i] = 0;
      rounds[0].push(i);
    });
    const asks = [[]];
    let told = 0;
    while (rounds[rounds.length - 1].length && rounds.length <= limit) {
      const next = [];
      const talks = [];
      for (const i of rounds[rounds.length - 1]) {
        const friends = [...people[i].knows];
        for (let k = 0; k < tells && friends.length; k++) {
          const [j] = friends.splice(Math.floor(rng() * friends.length), 1);
          told++;
          const yes = rng() * 10 < joins;
          talks.push([i, j, yes && when[j] < 0]);
          if (yes && when[j] < 0) {
            when[j] = rounds.length;
            from[j] = i;
            next.push(j);
          }
        }
      }
      rounds.push(next);
      asks.push(talks);
    }
    if (!rounds[rounds.length - 1].length) rounds.pop();
    return { rounds, asks, when, from, told, total: rounds.reduce((sum, r) => sum + r.length, 0) };
  }

  /** How many new people each person brings, before the crowd fills up. */
  const brings = (tells, joins) => Math.round(tells * joins) / 10;

  // ---- the puzzle: one crowd and one target a day, the same for everyone ----
  const TRIES = 4;
  const FIRST = 5; // five people start, so one unlucky no does not end the day's puzzle
  function puzzle(iso, people) {
    const rng = random(`day ${iso}`);
    // The target is a number some setting really reaches, so it can always be solved.
    let target = 0;
    for (let i = 0; target < people.length * 0.12 || target > people.length * 0.9; i++) {
      if (i > 400) {
        target = Math.round(people.length / 2);
        break;
      }
      target = spread(people, {
        tells: 1 + Math.floor(rng() * 10),
        joins: 1 + Math.floor(rng() * 9),
        first: FIRST,
        seed: iso,
      }).total;
    }
    return { target, tries: TRIES, first: FIRST };
  }
  /** Ten squares for one try: how close it came. All ten green means it landed on the number. */
  function squares(total, target, size) {
    const off = Math.abs(total - target) / size;
    const good = total === target ? 10 : Math.max(0, Math.min(9, 9 - Math.floor(off * 25)));
    return '🟩'.repeat(good) + (good < 10 ? (total > target ? '🟧' : '🟦').repeat(10 - good) : '');
  }
  const close = (total, target, size) => Math.abs(total - target) <= size * 0.03;
  /** What people send to a friend. It shows how the tries went and gives nothing away. */
  function share(iso, tries, target, size, link) {
    const won = tries.findIndex((t) => close(t.total, target, size));
    const day = new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
    return [
      `Word of Mouth, ${day}: ${won < 0 ? 'missed it' : `${won + 1} of ${TRIES} tries`}`,
      ...tries.map((t) => squares(t.total, target, size)),
      link,
    ].join('\n');
  }

  const api = { random, crowd, spread, brings, puzzle, squares, close, share, TRIES, FIRST };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Crowd = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
