/* Second Judge: how well one judge's pass and fail marks match another's. No dependencies.
   Runs in the browser (globalThis.Judge) and in Node (require). README.md explains the sums. */
(function (root) {
  'use strict';
  const MOST = 5000;
  const KEYS = ['both', 'through', 'away', 'caught'];
  // both: you and the judge pass it. through: only the judge passes it. away: only you pass it. caught: both fail it.
  const whole = (value) => {
    const v = Math.round(Number(value));
    return Number.isFinite(v) ? Math.min(MOST, Math.max(0, v)) : 0;
  };
  const clean = (raw) => Object.fromEntries(KEYS.map((k) => [k, whole((raw || {})[k])]));

  function random(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Shares from 0 to 1. luck is how often two judges would agree if they gave this many passes each, but on cases picked blindly.
      beyond is Cohen's kappa: how much of the room that luck leaves the judge filled. It has no value when luck fills all of it. */
  function sums(raw) {
    const s = clean(raw);
    const n = s.both + s.through + s.away + s.caught;
    if (!n) return { ...s, n, good: 0, bad: 0, agree: 0, luck: 0, beyond: null, yours: 0, its: 0 };
    const good = s.both + s.away;
    const bad = s.through + s.caught;
    const passed = s.both + s.through;
    const luck = (good * passed + bad * (n - passed)) / (n * n);
    const agree = (s.both + s.caught) / n;
    const only = (good === n && passed === n) || (bad === n && passed === 0);
    return {
      ...s,
      n,
      good,
      bad,
      agree,
      luck,
      beyond: only ? null : (agree - luck) / (1 - luck),
      yours: good / n,
      its: passed / n,
    };
  }

  /** Where the true value of beyond could be, 95 times in 100: draws new sets of cases in the same shares and cuts off both ends. */
  function range(raw, { many = 1000, seed = 7 } = {}) {
    const s = sums(raw);
    if (s.beyond === null || !s.n) return null;
    const next = random(seed + s.n * 31 + s.both * 17 + s.through * 13 + s.away * 7);
    const [p1, p2, p3] = [s.both / s.n, (s.both + s.through) / s.n, (s.both + s.through + s.away) / s.n];
    const out = [];
    for (let i = 0; i < many; i++) {
      let [both, through, away] = [0, 0, 0];
      for (let k = 0; k < s.n; k++) {
        const u = next();
        if (u < p1) both++;
        else if (u < p2) through++;
        else if (u < p3) away++;
      }
      const got = sums({ both, through, away, caught: s.n - both - through - away }).beyond;
      if (got !== null) out.push(got);
    }
    out.sort((a, b) => a - b);
    return out.length ? [out[Math.floor(out.length * 0.025)], out[Math.ceil(out.length * 0.975) - 1]] : null;
  }

  /** Wilson's range for a share: k out of n, 95 times in 100. */
  function share(k, n) {
    if (!n) return null;
    const z = 1.96;
    const p = k / n;
    const mid = (p + (z * z) / (2 * n)) / (1 + (z * z) / n);
    const far = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / (1 + (z * z) / n);
    return [k === 0 ? 0 : Math.max(0, mid - far), k === n ? 1 : Math.min(1, mid + far)];
  }

  /** What the marks can say, in one word. */
  function verdict(raw) {
    const s = sums(raw);
    if (!s.n) return 'empty';
    if (!s.bad || !s.good) return s.its === s.yours ? 'same' : 'one-sided'; // you gave every case one mark
    if (s.its === 0 || s.its === 1) return 'constant'; // the judge did
    if (s.agree === 1) return 'perfect';
    if (s.beyond <= 0) return 'none';
    const r = range(s);
    return r && r[0] <= 0 ? 'unsure' : 'beyond';
  }

  // ---- pasted marks: one case on each line, your mark and then the judge's at the end ----
  const YES = /^(1|1\.0|pass|passed|true|yes|y|ok|good|correct|right|✓|✅)$/i;
  const NO = /^(0|0\.0|fail|failed|false|no|n|bad|wrong|incorrect|✗|❌|x)$/i;
  const mark = (cell) => (YES.test(cell) ? true : NO.test(cell) ? false : null);
  /** One line into cells. Tabs win, then commas and the like outside quotes, then spaces. */
  function cells(line) {
    if (line.includes('\t'))
      return line.split('\t').map((c) =>
        c
          .trim()
          .replace(/^"(.*)"$/, '$1')
          .replace(/""/g, '"'),
      );
    const out = [''];
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"' && quoted && line[i + 1] === '"') {
        out[out.length - 1] += '"';
        i++;
      } else if (ch === '"' && (quoted || !out[out.length - 1].trim())) quoted = !quoted;
      else if (!quoted && /[,;|]/.test(ch)) out.push('');
      else out[out.length - 1] += ch;
    }
    if (out.length > 1) return out.map((c) => c.trim());
    const words = line.trim().split(/\s+/);
    return words.length <= 3 ? words : [line.trim()]; // more words than that is a sentence, not columns
  }
  function parse(raw) {
    const rows = String(raw)
      .split(/\r\n|\r|\n/)
      .map((text, i) => ({ line: i + 1, text }))
      .filter((r) => r.text.trim() && !/^[\s,;|]+$/.test(r.text))
      .map((r) => {
        const c = cells(r.text);
        return { line: r.line, c, you: mark(c[c.length - 2] || ''), judge: mark(c[c.length - 1] || '') };
      });
    const fits = (r) => r.c.length > 1 && r.you !== null && r.judge !== null;
    // most lines have the same number of columns. A shorter one has a mark missing, even if its case number looks like a mark.
    const sizes = {};
    rows.filter(fits).forEach((r) => {
      sizes[r.c.length] = (sizes[r.c.length] || 0) + 1;
    });
    const usual = Number((Object.entries(sizes).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0] || [2])[0]);
    const kept = [];
    const skipped = [];
    let head = 0;
    rows.forEach((r, i) => {
      if (fits(r) && r.c.length >= usual) kept.push(r);
      else if (i === 0 && r.c.length >= usual && r.you === null && r.judge === null && r.c[r.c.length - 1])
        head = r.line;
      else skipped.push(r.line);
    });
    const used = kept.slice(0, MOST);
    const cases = used.map((r) => ({
      line: r.line,
      text: r.c.slice(0, -2).join(', ').trim(),
      kind: r.you ? (r.judge ? 'both' : 'away') : r.judge ? 'through' : 'caught',
    }));
    const counts = clean({});
    cases.forEach((c) => {
      counts[c.kind]++;
    });
    return { ...counts, n: cases.length, cases, skipped, head, over: kept.length - used.length };
  }
  /** The same marks with the two columns the other way round. */
  const SWAP = { both: 'both', through: 'away', away: 'through', caught: 'caught' };
  const swap = (raw) => {
    const s = clean(raw);
    return { both: s.both, through: s.away, away: s.through, caught: s.caught };
  };

  const toHash = (raw) => {
    const s = clean(raw);
    return '#' + KEYS.map((k) => `${k}=${s[k]}`).join('&');
  };
  const fromHash = (hash) => {
    const link = new URLSearchParams(String(hash).replace(/^#/, ''));
    return KEYS.some((k) => link.has(k)) ? clean(Object.fromEntries(link)) : null;
  };
  const api = { MOST, KEYS, SWAP, clean, sums, range, share, verdict, parse, swap, toHash, fromHash };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Judge = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
