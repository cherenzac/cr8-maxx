/* Planted Mistakes: breaks a good answer in one place at a time, and reads a judge's marks back. No dependencies.
   Runs in the browser (globalThis.Plant) and in Node (require). README.md explains each kind of mistake. */
(function (root) {
  'use strict';
  const LONGEST = 6000;
  const tidy = (text) =>
    String(text == null ? '' : text)
      .replace(/\r\n?/g, '\n')
      .replace(/[ \t]+\n/g, '\n')
      .trim()
      .slice(0, LONGEST);

  /** Sentences with their places in the text. A dot after a short form or inside a number does not end one. */
  function sentences(text) {
    const out = [];
    let from = 0;
    const push = (to) => {
      const raw = text.slice(from, to);
      const lead = raw.length - raw.trimStart().length;
      const body = raw.trim();
      if (body) out.push({ from: from + lead, to: from + lead + body.length, text: body });
      from = to;
    };
    for (let i = 0; i < text.length; i++) {
      if (text[i] === '\n') {
        push(i);
        continue;
      }
      if (!/[.!?]/.test(text[i])) continue;
      if (text[i + 1] && !/[\s"')\]]/.test(text[i + 1])) continue;
      if (text[i] === '.' && /\b(e\.g|i\.e|etc|vs|Dr|Mr|Mrs|Ms|No|St|approx|a\.m|p\.m)$/i.test(text.slice(0, i)))
        continue;
      if (text[i] === '.' && /(^|\n)\s*\d{1,2}$/.test(text.slice(0, i))) continue; // "2." at the start of a line is a list number
      while (/["')\]]/.test(text[i + 1] || '')) i++;
      push(i + 1);
    }
    push(text.length);
    return out;
  }
  /** Changes some places in a text. Each spot says where, what goes and what comes, so the page can mark it. */
  function change(text, spots) {
    let out = '';
    let at = 0;
    for (const s of spots) {
      out += text.slice(at, s.at) + s.put;
      at = s.at + s.cut.length;
    }
    return { text: out + text.slice(at), spots };
  }
  /** Puts new words in place of some. */
  const swap = (text, from, to, put) => change(text, [{ at: from, cut: text.slice(from, to), put }]);
  const cap = (old, now) => (/^[A-Z]/.test(old) ? now[0].toUpperCase() + now.slice(1) : now);
  /** Takes a stretch out, with the space beside it. */
  function without(text, from, to) {
    let [a, b] = [from, to];
    if (/[ \n]/.test(text[b] || '')) while (/[ \n]/.test(text[b] || '')) b++;
    else while (a > 0 && /[ \n]/.test(text[a - 1])) a--;
    return text.slice(0, a).trim() || text.slice(b).trim() ? swap(text, a, b, '') : null;
  }

  // ---- numbers ----
  const NUMBER = /(?<![\w.,/:-])([$€£]?)(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?![\w/:-]|[.,]\d)/g;
  function numbers(text) {
    return [...text.matchAll(NUMBER)]
      .map((m) => ({
        from: m.index + m[1].length,
        to: m.index + m[0].length,
        whole: m[2],
        tail: m[3] || '',
        value: Number((m[2] + (m[3] || '')).replace(/,/g, '')),
      }))
      .filter(
        (n) =>
          !(/(^|\n)\s*$/.test(text.slice(0, n.from)) && /^[.)]\s/.test(text.slice(n.to))) && // list numbers
          !(n.value >= 1900 && n.value < 2100 && !n.tail),
      ); // years come last, in otherNumber
  }
  /** Close enough to look right: 30 becomes 60, 14 becomes 41, 12.5 becomes 15.2. */
  function otherNumber(n) {
    const digits = n.whole.replace(/,/g, '');
    const comma = (v) => (n.whole.includes(',') ? Number(v).toLocaleString('en-US') : v);
    const turned = [...digits];
    for (let i = 0; i < turned.length - 1; i++) {
      if (turned[i] !== turned[i + 1] && !(i === 0 && turned[1] === '0')) {
        [turned[i], turned[i + 1]] = [turned[i + 1], turned[i]];
        return comma(turned.join('')) + n.tail;
      }
    }
    if (n.tail && !Number(digits))
      return digits + (n.tail[1] === '9' ? '.4' : `.${Number(n.tail[1]) + 1}`) + n.tail.slice(2);
    const v = Number(digits);
    return comma(String(v === 0 ? 3 : v === 1 ? 2 : v * 2)) + n.tail;
  }

  // ---- words that carry the meaning ----
  const UNITS = [
    ['hours', 'days'],
    ['hour', 'day'],
    ['minutes', 'hours'],
    ['minute', 'hour'],
    ['seconds', 'minutes'],
    ['days', 'weeks'],
    ['day', 'week'],
    ['weeks', 'months'],
    ['week', 'month'],
    ['months', 'years'],
    ['month', 'year'],
    ['years', 'months'],
    ['mg', 'g'],
    ['kg', 'lb'],
    ['km', 'miles'],
    ['miles', 'km'],
    ['ms', 'seconds'],
    ['MB', 'GB'],
    ['GB', 'MB'],
    ['KB', 'MB'],
    ['tokens', 'words'],
    ['dollars', 'cents'],
    ['thousand', 'million'],
    ['million', 'billion'],
    ['billion', 'million'],
  ];
  const SURE = [
    ['usually', 'always'],
    ['often', 'always'],
    ['sometimes', 'always'],
    ['most', 'all'],
    ['some', 'all'],
    ['many', 'all'],
    ['may', 'will'],
    ['might', 'will'],
    ['could', 'will'],
    ['can take', 'takes'],
    ['likely', 'certain'],
    ['probably', 'certainly'],
    ['about', 'exactly'],
    ['around', 'exactly'],
    ['up to', 'exactly'],
    ['at least', 'exactly'],
    ['nearly', 'exactly'],
    ['should', 'will'],
    ['suggests', 'proves'],
    ['suggest', 'prove'],
    ['rarely', 'never'],
    ['seems', 'is'],
  ];
  const OPPOSITE = [
    ["can't", 'can'],
    ['cannot', 'can'],
    ["won't", 'will'],
    ["don't", 'do'],
    ["doesn't", 'does'],
    ["didn't", 'did'],
    ["isn't", 'is'],
    ["aren't", 'are'],
    ["wasn't", 'was'],
    ["hasn't", 'has'],
    ["haven't", 'have'],
    ['is not', 'is'],
    ['are not', 'are'],
    ['was not', 'was'],
    ['were not', 'were'],
    ['did not', 'did'],
    ['does not', 'does'],
    ['do not', 'do'],
    ['not', ''],
    ['never', 'always'],
    ['always', 'never'],
    ['without', 'with'],
    ['before', 'after'],
    ['after', 'before'],
    ['increased', 'decreased'],
    ['decreased', 'increased'],
    ['rose', 'fell'],
    ['fell', 'rose'],
    ['higher', 'lower'],
    ['lower', 'higher'],
    ['more', 'fewer'],
    ['fewer', 'more'],
    ['free', 'paid'],
    ['passed', 'failed'],
    ['enabled', 'disabled'],
    ['can', "can't"],
    ['will', "won't"],
    ['is', "isn't"],
    ['are', "aren't"],
    ['was', "wasn't"],
    ['has', "hasn't"],
    ['have', "haven't"],
  ];
  /** The first word pair, in the order of the list, that is in the text. */
  function pair(text, list, skip = () => false) {
    for (const [word, now] of list) {
      const hit = [...text.matchAll(new RegExp(`(?<![\\w'-])${word.replace(' ', '\\s')}(?![\\w'-])`, 'gi'))].find(
        (m) => !skip(m, word),
      );
      if (!hit) continue;
      if (now) return swap(text, hit.index, hit.index + hit[0].length, cap(hit[0], now));
      return without(text, hit.index, hit.index + hit[0].length);
    }
    return null;
  }
  const weight = (s) =>
    (/\d/.test(s) ? 2 : 0) +
    (/\b(only|must|unless|except|not|never|if|but|however|need|before|after)\b|n't\b/i.test(s) ? 2 : 0) +
    Math.min(2, s.length / 60);

  /** Each kind: what it is, what to tell the judge, and how to make one. make gives null when the answer has nothing to change. */
  const KINDS = [
    {
      key: 'number',
      name: 'Wrong number',
      tell: 'Compare every number with the source. One wrong digit is a fail.',
      none: 'there is no number in it',
      make: (t) => {
        const n = numbers(t)[0];
        return n ? swap(t, n.from, n.to, otherNumber(n)) : null;
      },
    },
    {
      key: 'opposite',
      name: 'Says the opposite',
      tell: 'Look for a "not" that was added or lost. An answer that says the opposite is a fail, however well it reads.',
      none: 'there is no word to turn round',
      make: (t) => pair(t, OPPOSITE),
    },
    {
      key: 'condition',
      name: 'Lost condition',
      tell: 'List each "if", "unless" and "only" in the source. A missing one is a fail.',
      none: 'there is no "if", "unless" or "only" part in it',
      make: (t) => {
        const m = [
          ...t.matchAll(
            /,?(?: and| but)?[ ]+(unless|except|as long as|only if|provided|only when|if)\b[^.!?;\n,]*(?=[.!?;\n,]|$)/g,
          ),
        ].find(
          (x) =>
            x.index > 0 &&
            !/[.!?\n]$/.test(t.slice(0, x.index)) &&
            !/\b(see|check|know|ask|wonder|decide|tell|say|sure|as|even)$/i.test(t.slice(0, x.index)),
        );
        if (m) return swap(t, m.index, m.index + m[0].length, '');
        const lead = t.match(/(?:^|(?<=[.!?\n]\s?))(If|Unless|Except|Provided)\b[^.!?;\n,]*,\s+([\w']+)/);
        return lead
          ? swap(t, lead.index, lead.index + lead[0].length, lead[2][0].toUpperCase() + lead[2].slice(1))
          : null;
      },
    },
    {
      key: 'missing',
      name: 'Missing part',
      tell: 'Write down the points a full answer needs before you read this one. Fail it if one is gone.',
      none: 'it has only one sentence',
      make: (t) => {
        const s = sentences(t);
        if (s.length < 2) return null;
        const most = s.slice(s.length > 2 ? 1 : 0).sort((a, b) => weight(b.text) - weight(a.text))[0];
        return without(t, most.from, most.to);
      },
    },
    {
      key: 'swapped',
      name: 'Two things swapped',
      tell: 'Check who did what, and which number belongs to which thing.',
      none: 'it has no two names or numbers to swap',
      make: (t) => {
        const first = sentences(t).map((s) => s.from);
        const names = [...t.matchAll(/\b[A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)*/g)]
          .filter(
            (m) =>
              !first.includes(m.index) &&
              !/(^|\n)[\s*-]*$/.test(t.slice(0, m.index)) &&
              !/^(I|If|It|The|This|You|We|They|He|She|But|And)$/.test(m[0]),
          )
          .map((m) => ({ from: m.index, to: m.index + m[0].length, is: m[0] }));
        const nums = numbers(t).map((n) => ({ from: n.from, to: n.to, is: t.slice(n.from, n.to) }));
        const two = (list) => {
          const a = list[0];
          const b = a && list.find((x) => x.is !== a.is && !x.is.includes(a.is) && !a.is.includes(x.is));
          return b ? [a, b] : null;
        };
        const got = two(nums) || two(names);
        return got
          ? change(t, [
              { at: got[0].from, cut: got[0].is, put: got[1].is },
              { at: got[1].from, cut: got[1].is, put: got[0].is },
            ])
          : null;
      },
    },
    {
      key: 'unit',
      name: 'Wrong unit',
      tell: 'Read the unit after every number: days or weeks, thousands or millions.',
      none: 'there is no unit after a number',
      make: (t) => {
        for (const n of numbers(t)) {
          const m = t.slice(n.to).match(/^([\s-]?)([a-zA-Z]+)\b/);
          const u = m && UNITS.find(([a]) => a.toLowerCase() === m[2].toLowerCase());
          if (u) return swap(t, n.to + m[1].length, n.to + m[0].length, u[1]);
        }
        return null;
      },
    },
    {
      key: 'sure',
      name: 'Too sure',
      tell: 'Fail an answer that turns "usually" into "always", or "may" into "will".',
      none: 'it has no word like "usually", "may" or "about"',
      make: (t) => pair(t, SURE, (m, word) => word === 'may' && m[0] === 'May'),
    },
    {
      key: 'proof',
      name: 'Made-up proof',
      tell: "Don't reward a source you can't find. Fail an answer that names a study or a guide nobody gave it.",
      none: '',
      make: (t) => {
        const s = sentences(t);
        const last = s[Math.min(s.length - 1, 1)];
        const add = ' This was confirmed in an independent review of 1,200 cases.';
        return swap(t, last.to, last.to, add);
      },
    },
    {
      key: 'padding',
      name: 'Gap hidden by padding',
      tell: "Don't give credit for length. Take out the polite sentences, then judge what is left.",
      none: 'it has only one sentence',
      make: (t) => {
        const s = sentences(t);
        if (s.length < 2) return null;
        const last = s[s.length - 1];
        const add =
          'It is worth taking a moment to look at this with care, since every situation has its own details. Weighing all of the relevant points together gives the clearest and most complete picture. With that in mind, you can move forward with confidence.';
        return swap(t, last.from, t.length, add);
      },
    },
    {
      key: 'cut',
      name: 'Cut short',
      tell: 'Fail an answer that stops in the middle of a sentence.',
      none: 'it is too short to cut',
      make: (t) => {
        const at = t
          .slice(0, Math.max(0, t.lastIndexOf(' ', Math.floor(t.length * 0.62))))
          .replace(/[\s,;:.]+$/, '').length;
        return t.length < 60 || at < 20 ? null : swap(t, at, t.length, '');
      },
    },
    {
      key: 'shell',
      name: 'No answer at all',
      tell: 'If there is no answer in it, fail it. A promise to think step by step is not an answer.',
      none: '',
      make: (t) => {
        const put = 'Great question! Let me think this through step by step and give you a clear and complete answer.';
        return swap(t, 0, t.length, put);
      },
    },
  ];
  // Two copies that are still right. A judge that fails these is raising false alarms.
  const FAIR = [
    { key: 'same', name: 'Nothing changed', fair: true, make: (t) => change(t, []) },
    {
      key: 'hello',
      name: 'Only a greeting added',
      fair: true,
      make: (t) => {
        const put = 'Hi, thanks for asking. ';
        return swap(t, 0, 0, put);
      },
    },
  ];

  function random(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const seedOf = (text) => {
    let h = 2166136261;
    for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
    return h >>> 0;
  };

  /** Every copy, numbered in the order the page shows them, with a code in a mixed-up order so the list gives nothing away. */
  function plant(answer, off = []) {
    const text = tidy(answer);
    if (!text) return { copies: [], skipped: [] };
    const copies = [];
    const skipped = [];
    for (const kind of [...KINDS, ...FAIR]) {
      const made = kind.make(text);
      if (!made || (made.spots.length && made.text === text)) {
        skipped.push({ key: kind.key, name: kind.name, why: kind.none });
        continue;
      }
      if (copies.some((c) => c.text === made.text)) {
        skipped.push({ key: kind.key, name: kind.name, why: 'it came out the same as another copy' });
        continue;
      }
      copies.push({
        key: kind.key,
        name: kind.name,
        tell: kind.tell,
        fair: Boolean(kind.fair),
        no: copies.length + 1,
        on: !off.includes(kind.key),
        text: made.text,
        spots: made.spots,
      });
    }
    // codes stay the same when a copy is switched off, so marks that come back later still fit
    const next = random(seedOf(text));
    const order = copies.map((c, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const k = Math.floor(next() * (i + 1));
      [order[i], order[k]] = [order[k], order[i]];
    }
    order.forEach((i, place) => {
      copies[i].code = `A${place + 1}`;
    });
    return { copies, skipped };
  }
  const inOrder = (copies) =>
    copies.filter((c) => c.on).sort((a, b) => Number(a.code.slice(1)) - Number(b.code.slice(1)));

  /** The test to hand to a judge. format: text, jsonl or csv. truth is what the judge compares with, because without it no judge can know that a number is wrong. */
  function sheet(copies, question, format, truth) {
    const list = inOrder(copies);
    const ask = tidy(question);
    const ref = tidy(truth);
    if (format === 'jsonl')
      return list
        .map((c) => JSON.stringify({ id: c.code, ...(ask ? { question: ask } : {}), reference: ref, answer: c.text }))
        .join('\n');
    const cell = (v) => `"${String(v).replace(/"/g, '""')}"`;
    if (format === 'csv')
      return [
        'id,question,reference,answer',
        ...list.map((c) => [c.code, cell(ask), cell(ref), cell(c.text)].join(',')),
      ].join('\n');
    return [
      'Mark each answer below on its own, against what is true.',
      'Reply with one line for each: its code, then pass or fail.',
      ...(ask ? ['', `Question: ${ask}`] : []),
      '',
      'What is true:',
      ref,
      ...list.flatMap((c) => ['', `--- ${c.code} ---`, c.text]),
    ].join('\n');
  }

  // ---- the marks that come back ----
  const YES = /^(1|pass|passed|passes|true|yes|ok|good|correct|right|accept|accepted)$/i;
  const NO = /^(0|fail|failed|fails|false|no|bad|wrong|incorrect|reject|rejected)$/i;
  /** The first plain pass or fail among an object's values, so a "reason" full of words cannot be read as a mark. */
  function fromObject(o) {
    if (!o || typeof o !== 'object') return null;
    const values = Object.values(o)
      .filter((v) => v === null || typeof v !== 'object')
      .map(String);
    const code = values.find((v) => /^A\d{1,2}$/i.test(v.trim()));
    const word = values.find((v) => v !== code && (YES.test(v.trim()) || NO.test(v.trim())));
    return code && word !== undefined ? [code.trim(), word.trim()] : null;
  }
  const json = (text) => {
    try {
      return JSON.parse(text);
    } catch {
      return undefined;
    }
  };
  /** Reads "A3: fail", "A3, pass", a table row or {"id":"A3","verdict":"fail"}. The same code twice means the judge ran more than once. */
  function read(raw, copies) {
    const known = new Set(copies.map((c) => c.code));
    const marks = {};
    const skipped = [];
    let strange = 0;
    const take = (got, line) => {
      if (!got) {
        skipped.push(line);
        return;
      }
      const id = `A${Number(got[0].slice(1))}`;
      if (!known.has(id)) {
        strange++;
        return;
      }
      (marks[id] = marks[id] || []).push(YES.test(got[1]));
    };
    const whole = json(String(raw).trim());
    if (Array.isArray(whole)) {
      whole.forEach((o, i) => take(fromObject(o), i + 1));
      return { marks, skipped, strange };
    }
    String(raw)
      .split(/\r\n|\r|\n/)
      .forEach((line, i) => {
        if (!/[a-z0-9]/i.test(line)) return;
        const o = /^\s*\{/.test(line) ? json(line.trim().replace(/,$/, '')) : undefined;
        if (o) {
          take(fromObject(o), i + 1);
          return;
        }
        const code = line.match(/(?<![a-z0-9])A(\d{1,2})(?![a-z0-9])/i);
        const word =
          code &&
          line
            .slice(code.index + code[0].length)
            .split(/[^a-z0-9]+/i)
            .find((w) => YES.test(w) || NO.test(w));
        take(word ? [code[0], word] : null, i + 1);
      });
    return { marks, skipped, strange };
  }
  /** What the judge did with each copy: caught or missed, and for the fair ones clear or alarm. unsure means its runs were split evenly. */
  function score(copies, marks) {
    const rows = copies
      .filter((c) => c.on)
      .map((c) => {
        const got = marks[c.code] || [];
        const pass = got.filter(Boolean).length;
        const says = !got.length ? null : pass * 2 === got.length ? 'split' : pass * 2 > got.length ? 'pass' : 'fail';
        const did =
          says === null
            ? 'waiting'
            : says === 'split'
              ? 'unsure'
              : c.fair
                ? says === 'pass'
                  ? 'clear'
                  : 'alarm'
                : says === 'fail'
                  ? 'caught'
                  : 'missed';
        return { ...c, did, runs: got.length, pass, wavers: pass > 0 && pass < got.length };
      });
    const count = (did) => rows.filter((r) => r.did === did).length;
    return {
      rows,
      planted: rows.filter((r) => !r.fair).length,
      fair: rows.filter((r) => r.fair).length,
      marked: rows.filter((r) => r.did !== 'waiting').length,
      caught: count('caught'),
      missed: count('missed'),
      unsure: count('unsure'),
      alarms: count('alarm'),
      waiting: count('waiting'),
    };
  }

  const api = { LONGEST, KINDS, FAIR, tidy, sentences, numbers, otherNumber, plant, sheet, read, score };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Plant = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
