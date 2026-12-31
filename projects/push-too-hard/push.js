/* Push Too Hard: what happens to real quality when you always keep the answer your judge likes best.
   One file, no dependencies. It runs in a browser (globalThis.Push), in Node (require) and by itself:

     node push.js scores.csv

   README.md explains the sums. */
(function (root) {
  'use strict';
  const MOST = 5000;
  const FEWEST = 12; // answers needed before the curve says anything
  const REST_ON = 6; // a point that rests on fewer answers than this is not trusted
  const REDRAWS = 1000;

  // ---- reading scores: the last two columns of each line are the judge's score and yours ----
  function columns(line) {
    if (line.includes('\t')) return line.split('\t');
    const cells = [];
    let cell = '';
    let quoted = false;
    for (const ch of line) {
      if (ch === '"') quoted = !quoted;
      else if (!quoted && (ch === ',' || ch === ';')) {
        cells.push(cell);
        cell = '';
      } else cell += ch;
    }
    cells.push(cell);
    return cells.length > 1 ? cells : line.trim().split(/\s+/);
  }
  const WORDS = { pass: 1, yes: 1, true: 1, good: 1, fail: 0, no: 0, false: 0, bad: 0 };
  function score(text) {
    const word = text.trim().toLowerCase();
    if (word in WORDS) return WORDS[word];
    return /^-?\d*\.?\d+%?$/.test(word) ? parseFloat(word) : null;
  }

  /** Gives { answers: [{ name, judge, yours, line }], skipped: [line numbers] }. The first line may be headings. */
  function read(text) {
    const answers = [];
    const skipped = [];
    String(text)
      .split(/\r?\n/)
      .forEach((line, i) => {
        if (!line.trim()) return;
        const cells = columns(line);
        const [judge, yours] = cells.slice(-2).map(score);
        if (cells.length < 2 || judge === null || yours === null) {
          if (answers.length || skipped.length || i > 0) skipped.push(i + 1);
          return;
        }
        answers.push({ name: cells.slice(0, -2).join(', ').trim() || `Line ${i + 1}`, judge, yours, line: i + 1 });
      });
    return { answers: answers.slice(0, MOST), skipped };
  }

  // ---- the sums ----
  /**
   * How likely each answer is to be the one kept, when n are picked blindly and the judge keeps its favorite.
   * Answers are in the judge's order, best first. Place i wins when all the others picked come after it:
   * C(N - 1 - i, n - 1) out of C(N, n). Worked out as a running product, so big numbers never appear.
   */
  function chances(N, n) {
    const out = [n / N];
    for (let i = 1; i < N; i++) out.push(out[i - 1] * Math.max(0, (N - i - n + 1) / (N - i)));
    return out;
  }

  /** The judge's order, best first. Answers with the same score share the average of your scores, as a coin toss would. */
  function ranked(answers) {
    const list = [...answers].sort((a, b) => b.judge - a.judge);
    const yours = [];
    for (let from = 0; from < list.length;) {
      let to = from;
      while (to < list.length && list[to].judge === list[from].judge) to++;
      const mean = list.slice(from, to).reduce((sum, a) => sum + a.yours, 0) / (to - from);
      for (; from < to; from++) yours.push(mean);
    }
    return { judge: list.map((a) => a.judge), yours };
  }
  const weigh = (weights, values) => values.reduce((sum, v, i) => sum + v * weights[i], 0);

  /** 1, 2, 3, 4, 6, 8, 12, 16 ... for as long as a point still rests on enough answers. */
  function sizes(N) {
    const out = [];
    for (let n = 1; n <= N; n *= 2) {
      for (const size of n > 1 ? [n, n * 1.5] : [n]) {
        const rests = 1 / chances(N, size).reduce((sum, w) => sum + w * w, 0);
        if (size <= N && Number.isInteger(size) && rests >= REST_ON) out.push(size);
      }
    }
    return out;
  }

  function random(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /**
   * The whole answer:
   *   points   for each n: the judge's score of the answer it keeps, your score of it, and a range for yours
   *   peak     the n where your score is highest
   *   verdict  'falls'  your score drops after the peak, and that held in 39 of 40 redraws
   *            'climbs' your score still goes up at the largest n
   *            'stalls' the judge's score goes up and yours stays about the same
   *            'few'    not enough answers. 'same' the judge gave every answer the same score
   */
  function push(answers, { seed = 11 } = {}) {
    const N = answers.length;
    if (N < FEWEST) return { verdict: 'few', needs: FEWEST, points: [] };
    const ns = sizes(N);
    const weights = ns.map((n) => chances(N, n));
    const order = ranked(answers);
    if (order.judge[0] === order.judge.at(-1)) return { verdict: 'same', points: [] };

    const next = random(seed + N);
    const redraws = Array.from({ length: REDRAWS }, () => {
      const drawn = ranked(Array.from({ length: N }, () => answers[Math.floor(next() * N)]));
      return weights.map((w) => weigh(w, drawn.yours));
    });
    const points = ns.map((n, k) => {
      const all = redraws.map((r) => r[k]).sort((a, b) => a - b);
      return {
        n,
        judge: weigh(weights[k], order.judge),
        yours: weigh(weights[k], order.yours),
        low: all[Math.floor(REDRAWS * 0.05)],
        high: all[Math.ceil(REDRAWS * 0.95) - 1],
      };
    });
    const top = points.reduce((a, p, k) => (p.yours > points[a].yours + 1e-9 ? k : a), 0);
    const last = points.length - 1;
    const share = (test) => redraws.filter(test).length / REDRAWS;
    const drops = top < last ? share((r) => r[last] < r[top]) : 0;
    const gains = share((r) => r[last] > r[0]);
    // Where most of the good is already in: the smallest n within a tenth of the way to the peak.
    const goal = points[top].yours - (points[top].yours - points[0].yours) * 0.1;
    const enough = points.find((p) => p.yours >= goal);
    return {
      points,
      peak: points[top],
      last: points[last],
      enough,
      drops,
      gains,
      verdict: drops >= 0.975 ? 'falls' : gains >= 0.975 ? 'climbs' : 'stalls',
    };
  }

  /** The answers the judge likes far more than you do. They show what it can be talked into. */
  function fooled(answers, most = 5) {
    const place = (key) => {
      const sorted = answers.map((a) => a[key]).sort((a, b) => a - b);
      return (value) => (sorted.indexOf(value) + sorted.lastIndexOf(value)) / 2 / Math.max(1, sorted.length - 1);
    };
    const [judge, yours] = [place('judge'), place('yours')];
    return answers
      .map((a) => ({ ...a, gap: judge(a.judge) - yours(a.yours) }))
      .filter((a) => a.gap > 0.25)
      .sort((a, b) => b.gap - a.gap || a.line - b.line)
      .slice(0, most);
  }

  /** The answer in one or two sentences. */
  function say(result) {
    const show = (v) => String(Number(v.toFixed(2)));
    const { points, peak, last, enough, verdict } = result;
    if (verdict === 'few') return `It needs at least ${result.needs} answers with both scores.`;
    if (verdict === 'same') return "The judge gave every answer the same score, so it can't pick a favorite.";
    const judge = `the judge's score goes from ${show(points[0].judge)} to ${show(last.judge)}`;
    if (verdict === 'falls')
      return `Stop at best of ${peak.n}. Past it, ${judge} and yours falls from ${show(peak.yours)} to ${show(last.yours)}.`;
    if (verdict === 'stalls')
      return `Pushing on this judge buys nothing you can be sure of. From one answer to best of ${last.n}, ${judge}, and yours goes from ${show(points[0].yours)} to ${show(last.yours)}.`;
    return `Pushing on this judge works, up to best of ${last.n}: yours goes from ${show(points[0].yours)} to ${show(last.yours)}.${
      enough.n < last.n ? ` Best of ${enough.n} already gets you most of it.` : ''
    }`;
  }

  const api = { FEWEST, read, chances, sizes, push, fooled, say };
  if (typeof module === 'undefined' || !module.exports) {
    root.Push = api;
    // In a project whose package.json says "type": "module", Node reads .js files another way.
    if (typeof document === 'undefined' && typeof process !== 'undefined')
      console.error('Save this file as push.cjs and run that instead.');
    return;
  }
  module.exports = api;
  if (require.main === module) command(process.argv.slice(2));

  // ---- by itself, in a terminal ----
  function command(args) {
    const files = args.filter((a) => !a.startsWith('--') && a !== '-h');
    if (files.length !== 1 || args.includes('--help')) {
      console.log(`How hard can you push on your judge before real quality stops going up?

  node push.js scores.csv [--json]

  scores.csv   one answer on each line. The last two columns are the judge's score and your own:
                 Ticket 41, 8.5, 4
                 Ticket 42, 6, 5
  --json       print everything as JSON

  Use - in place of scores.csv to read from a pipe.
  It ends with code 1 when your score falls while the judge's still goes up.`);
      process.exitCode = args.includes('--help') ? 0 : 2;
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
    const { answers, skipped } = read(text);
    if (skipped.length) console.error(`Skipped lines without two scores: ${skipped.slice(0, 10).join(', ')}`);
    const result = push(answers);
    const worst = fooled(answers);
    if (result.verdict === 'falls') process.exitCode = 1;
    if (args.includes('--json')) {
      console.log(JSON.stringify({ answers: answers.length, ...result, says: say(result), fooled: worst }, null, 2));
      return;
    }
    console.log(`\n${say(result)}\n`);
    if (result.points.length) {
      console.log('  keep the best of   judge    yours    9 in 10 redraws of yours');
      for (const p of result.points)
        console.log(
          `  ${String(p.n).padStart(16)}${p.judge.toFixed(2).padStart(8)}${p.yours.toFixed(2).padStart(9)}    ${p.low.toFixed(2)} to ${p.high.toFixed(2)}${p === result.peak ? '   <- your best' : ''}`,
        );
    }
    if (worst.length) {
      console.log('\nRead these first. The judge likes them far more than you do:');
      for (const a of worst)
        console.log(`  line ${String(a.line).padEnd(5)}judge ${a.judge}, you ${a.yours}   ${a.name}`);
    }
    console.log('');
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
