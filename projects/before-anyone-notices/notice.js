/* Before Anyone Notices: how much harm an AI does between the moment it goes wrong and the moment someone stops it.
   One file, no dependencies. It runs in a browser (globalThis.Notice), in Node (require) and by itself:

     node notice.js --actions 2000 --wrong 2 --cost 40 --check 1

   README.md explains the sums. */
(function (root) {
  'use strict';

  /** Every setting, with the example the page opens on. low and high are the limits. */
  const SETTINGS = {
    actions: { value: 2000, low: 1, high: 1e7, what: 'things the AI does in a day' },
    wrong: { value: 5, low: 0.01, high: 100, what: 'percent of them that are bad once something breaks' },
    cost: { value: 40, low: 0, high: 1e7, what: 'cost of each bad one, in dollars' },
    check: { value: 2, low: 0, high: 100, what: 'percent of everything that a person looks at' },
    spot: { value: 80, low: 1, high: 100, what: 'percent of bad ones a person spots when they look' },
    wait: { value: 24, low: 0, high: 2000, what: 'hours before a person gets to look' },
    stop: { value: 4, low: 0, high: 2000, what: 'hours from noticing to stopping it' },
    look: { value: 1.5, low: 0, high: 1e5, what: 'cost of one look, in dollars' },
    often: { value: 4, low: 0, high: 365, what: 'times a year something breaks' },
  };
  const clean = (raw = {}) =>
    Object.fromEntries(
      Object.entries(SETTINGS).map(([key, { value, low, high }]) => {
        const v = raw[key] === undefined || raw[key] === '' ? NaN : Number(raw[key]);
        return [key, Number.isFinite(v) ? Math.min(high, Math.max(low, v)) : value];
      }),
    );

  /**
   * What happens each time something breaks.
   *   catches   the chance that one bad action is both looked at and spotted
   *   before    bad actions up to and including the first one that will be spotted: usual (half the time it is fewer),
   *             bad (19 times in 20 it is fewer) and the average
   *   after     bad actions while that one waits to be looked at, and while someone stops the AI
   */
  function once(raw) {
    const s = clean(raw);
    const catches = (s.check / 100) * (s.spot / 100);
    const badEachHour = (s.actions * (s.wrong / 100)) / 24;
    const after = badEachHour * (s.wait + s.stop);
    // With no checks nothing is ever spotted. Someone outside tells you, or nobody does.
    const until = (share) =>
      catches === 0 ? Infinity : catches >= 1 ? 1 : Math.ceil(Math.log(1 - share) / Math.log(1 - catches) - 1e-9);
    const before = { usual: until(0.5), bad: until(0.95), average: catches === 0 ? Infinity : 1 / catches };
    const harm = Object.fromEntries(Object.entries(before).map(([key, n]) => [key, n + after]));
    const hours = Object.fromEntries(
      Object.entries(before).map(([key, n]) => [key, n / badEachHour + s.wait + s.stop]),
    );
    return {
      catches,
      badEachHour,
      before,
      after,
      harm,
      hours,
      money: { usual: harm.usual * s.cost, bad: harm.bad * s.cost, average: harm.average * s.cost },
    };
  }

  /** A year of it: what the looking costs, and what still goes wrong. */
  function year(raw) {
    const s = clean(raw);
    const looking = s.actions * 365 * (s.check / 100) * s.look;
    const harm = s.often ? s.often * once(s).money.average : 0;
    return { looking, harm, total: looking + harm };
  }

  /**
   * The share to check that costs least in a year. Looking costs L times the share. Harm before the first catch costs H over
   * the share. The sum is lowest where the two are equal, at the square root of H / L. The harm while waiting stays as it is.
   */
  function best(raw) {
    const s = clean(raw);
    const L = s.actions * 365 * s.look;
    const H = (s.often * s.cost) / (s.spot / 100);
    if (!H) return 0;
    if (!L) return 100;
    return Math.min(100, Math.sqrt(H / L) * 100);
  }

  /** What each change would take off the average harm of one break. The most useful comes first. */
  function changes(raw) {
    const s = clean(raw);
    const now = once(s).harm.average;
    if (!Number.isFinite(now)) return [];
    return [
      { key: 'check', what: 'Look at twice as many', to: { ...s, check: Math.min(100, s.check * 2) } },
      { key: 'wait', what: 'Look twice as soon', to: { ...s, wait: s.wait / 2 } },
      { key: 'stop', what: 'Stop it twice as fast', to: { ...s, stop: s.stop / 2 } },
      {
        key: 'actions',
        what: 'Let it do half as much until it has proved itself',
        to: { ...s, actions: s.actions / 2 },
      },
    ]
      .map((c) => ({ ...c, harm: once(c.to).harm.average }))
      .map((c) => ({ ...c, saves: 1 - c.harm / now }))
      .sort((a, b) => b.saves - a.saves);
  }

  const toHash = (raw) =>
    '#' +
    Object.entries(clean(raw))
      .map(([key, v]) => `${key}=${v}`)
      .join('&');
  const fromHash = (hash) => {
    const link = new URLSearchParams(String(hash).replace(/^#/, ''));
    return Object.keys(SETTINGS).some((key) => link.has(key)) ? clean(Object.fromEntries(link)) : null;
  };

  const api = { SETTINGS, clean, once, year, best, changes, toHash, fromHash };
  if (typeof module === 'undefined' || !module.exports) {
    root.Notice = api;
    // In a project whose package.json says "type": "module", Node reads .js files another way.
    if (typeof document === 'undefined' && typeof process !== 'undefined')
      console.error('Save this file as notice.cjs and run that instead.');
    return;
  }
  module.exports = api;
  if (require.main === module) command(process.argv.slice(2));

  // ---- by itself, in a terminal ----
  function command(args) {
    const HELP = `How much goes wrong before anyone notices?

  node notice.js [--name value ...] [--json]

${Object.entries(SETTINGS)
  .map(([key, { value, what }]) => `  --${key.padEnd(9)}${what} (${value})`)
  .join('\n')}
  --json     print everything as JSON`;
    const given = {};
    let bad = '';
    for (let i = 0; i < args.length; i++) {
      const name = args[i].replace(/^--/, '');
      if (name === 'json' || name === 'help') continue;
      if (!args[i].startsWith('--') || !(name in SETTINGS) || !Number.isFinite(Number(args[i + 1] ?? NaN))) {
        bad = args[i];
        break;
      }
      given[name] = args[++i];
    }
    if (bad || args.includes('--help')) {
      if (bad) console.error(`Can't use "${bad}".\n`);
      console.log(HELP);
      process.exitCode = bad ? 2 : 0;
      return;
    }
    const s = clean(given);
    const one = once(s);
    const all = year(s);
    const share = best(s);
    if (args.includes('--json')) {
      console.log(JSON.stringify({ settings: s, once: one, year: all, best: share, changes: changes(s) }, null, 2));
      return;
    }
    const count = (v) => (Number.isFinite(v) ? Math.round(v).toLocaleString('en-US') : 'no end of');
    const money = (v) => (Number.isFinite(v) ? `$${Math.round(v).toLocaleString('en-US')}` : 'no limit');
    const time = (h) => (h < 1 ? 'under an hour' : h < 48 ? `${Math.round(h)} hours` : `${Math.round(h / 24)} days`);
    if (!one.catches) {
      console.log('\nNobody looks, so nobody here will notice. It goes on until a customer tells you.\n');
      return;
    }
    console.log(`\nEach time it goes wrong, before someone stops it:

  usually       ${count(one.harm.usual)} bad ones, ${money(one.money.usual)}, ${time(one.hours.usual)}
  on a bad day  ${count(one.harm.bad)} bad ones, ${money(one.money.bad)}, ${time(one.hours.bad)}   (1 time in 20)

  ${count(one.before.average)} of them, on average, come before the first one that gets spotted.
  ${count(one.after)} more come while that one waits to be looked at and the AI is stopped.

What each change takes off the average:
${changes(s)
  .map((c) => `  ${String(Math.round(c.saves * 100)).padStart(3)}%  ${c.what}`)
  .join('\n')}

In a year: ${money(all.looking)} of looking and ${money(all.harm)} of harm.
Looking at ${share < 10 ? share.toFixed(1) : Math.round(share)}% costs least in all${Math.abs(share - s.check) / s.check < 0.1 ? ', close to what you do now' : `. You look at ${s.check}%`}.\n`);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
