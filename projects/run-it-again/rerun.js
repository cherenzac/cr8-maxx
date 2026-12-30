/* Run It Again: draws new sets of cases like the ones in a two-prompt test. No dependencies. Same settings in, same runs out.
   Runs in the browser (globalThis.Rerun) and in Node (require). README.md explains the sums. */
(function (root) {
  'use strict';
  const MOST = 5000;
  const whole = (value, lo, hi, or) => {
    const v = Math.round(Number(value));
    return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or;
  };
  const text = (value, or) =>
    String(value == null ? '' : value)
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 16) || or;

  function random(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** The fewest and most cases on which only one of the two was right, given their scores. */
  const range = (n, a, b) => [Math.abs(b - a), Math.min(a + b, 2 * n - a - b)];
  /** How many that would be if one prompt's mistakes said nothing about the other's. */
  function usual(n, a, b) {
    const [lo, hi] = range(n, a, b);
    const m = (a * (n - b) + b * (n - a)) / n;
    return Math.min(hi, Math.max(lo, lo + 2 * Math.round((m - lo) / 2)));
  }
  function clean(raw) {
    const s = raw || {};
    const n = whole(s.n, 5, MOST, 50);
    const a = whole(s.a, 0, n, Math.round(n * 0.82));
    const b = whole(s.b, 0, n, Math.round(n * 0.86));
    const [lo, hi] = range(n, a, b);
    const known = s.m != null && s.m !== '' && Number.isFinite(Number(s.m));
    let m = known ? whole(s.m, lo, hi, lo) : usual(n, a, b);
    if ((m - lo) % 2) m = m + 1 <= hi ? m + 1 : m - 1; // the two counts have to add up
    return { n, a, b, m, known, first: text(s.first, 'Old prompt'), second: text(s.second, 'New prompt') };
  }
  /** Cases only the first got right, and cases only the second did. */
  const split = ({ a, b, m }) => ({ onlyA: (m - (b - a)) / 2, onlyB: (m + (b - a)) / 2 });

  /** Draws n cases at random, in the shares you measured, and counts who is ahead. No model runs here. */
  function runs(raw, many = 1000, seed = 1) {
    const s = clean(raw);
    const { onlyA, onlyB } = split(s);
    const both = s.a - onlyA;
    const next = random(seed * 7919 + s.n * 31 + s.a * 17 + s.b * 13 + s.m);
    const [p1, p2, p3] = [onlyA / s.n, (onlyA + onlyB) / s.n, (onlyA + onlyB + both) / s.n];
    const out = [];
    for (let i = 0; i < many; i++) {
      let [x, y, z] = [0, 0, 0];
      for (let k = 0; k < s.n; k++) {
        const u = next();
        if (u < p1) x++;
        else if (u < p2) y++;
        else if (u < p3) z++;
      }
      out.push([x + z, y + z]);
    }
    return out;
  }
  const count = (list) =>
    list.reduce(
      (c, [a, b]) => {
        c[a > b ? 'first' : b > a ? 'second' : 'tie']++;
        return c;
      },
      { first: 0, second: 0, tie: 0 },
    );

  /** If the two were equally good, how often would luck alone make a gap this big? The exact sign test, two-sided. */
  function luck(raw) {
    const s = clean(raw);
    if (!s.m || s.a === s.b) return 1;
    const less = Math.min(split(s).onlyA, split(s).onlyB);
    let term = -s.m * Math.LN2; // log of the chance of zero heads in m flips
    let sum = Math.exp(term);
    for (let k = 1; k <= less; k++) {
      term += Math.log((s.m - k + 1) / k);
      sum += Math.exp(term);
    }
    return Math.min(1, 2 * sum);
  }
  /** Cases needed to see a gap this size 8 times in 10, when wrongly seeing one 1 time in 20 is all right. */
  function needed(raw) {
    const s = clean(raw);
    const d = Math.abs(s.b - s.a) / s.n;
    if (!d) return Infinity;
    const p = s.m / s.n;
    return Math.max(5, Math.ceil((1.96 * Math.sqrt(p) + 0.8416 * Math.sqrt(Math.max(0, p - d * d))) ** 2 / (d * d)));
  }
  /** The smallest gap, in points out of 100, that this many cases would usually show. */
  const smallest = (raw) => {
    const s = clean(raw);
    return Math.min(100, 280.16 * Math.sqrt(Math.max(s.m, 1) / s.n / s.n));
  };
  const verdict = (raw) => {
    const s = clean(raw);
    if (s.a === s.b) return 'level';
    const p = luck(s);
    return p < 0.01 ? 'solid' : p < 0.05 ? 'likely' : 'close';
  };

  // ---- pasted results: one case on each line, with a mark for each prompt ----
  const YES = /^(1|1\.0|pass|passed|true|yes|y|ok|correct|right|✓|✅)$/i;
  const NO = /^(0|0\.0|fail|failed|false|no|n|wrong|incorrect|✗|❌|x)$/i;
  function parse(raw) {
    const cases = [];
    const skipped = [];
    String(raw)
      .split(/\r?\n/)
      .forEach((line, i) => {
        if (!line.trim()) return;
        const marks = line
          .split(/[,;\t|]|\s{1,}/)
          .map((c) => c.trim().replace(/^["']|["']$/g, ''))
          .filter((c) => YES.test(c) || NO.test(c))
          .map((c) => YES.test(c));
        if (marks.length < 2) {
          skipped.push(i + 1);
          return;
        }
        cases.push({ line: i + 1, a: marks[marks.length - 2], b: marks[marks.length - 1] });
      });
    const kept = cases.slice(0, MOST);
    const a = kept.filter((c) => c.a).length;
    const b = kept.filter((c) => c.b).length;
    return {
      n: kept.length,
      a,
      b,
      m: kept.filter((c) => c.a !== c.b).length,
      differ: kept.filter((c) => c.a !== c.b),
      skipped,
    };
  }

  const KEYS = ['n', 'a', 'b', 'm', 'first', 'second'];
  const toHash = (raw) => {
    const s = clean(raw);
    return (
      '#' +
      KEYS.filter((k) => k !== 'm' || s.known)
        .map((k) => `${k}=${encodeURIComponent(s[k])}`)
        .join('&')
    );
  };
  const fromHash = (hash) => clean(Object.fromEntries(new URLSearchParams(String(hash).replace(/^#/, ''))));
  const api = {
    MOST,
    clean,
    range,
    usual,
    split,
    runs,
    count,
    luck,
    needed,
    smallest,
    verdict,
    parse,
    toHash,
    fromHash,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Rerun = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
