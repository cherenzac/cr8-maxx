/* Two Answers: finds places where your own pages disagree, such as "refunds take 10 days" and "refunds take 3 days".
   One file, no dependencies, no AI model. It runs in a browser (globalThis.Two), in Node (require) and by itself:

     node two.js docs/

   README.md explains how it decides, and what it can't see. */
(function (root) {
  'use strict';
  const MOST = 20000; // statements
  const MOST_ANSWERS = 4; // "Lesson 1 of 14", "Lesson 2 of 14" and so on is a series, not a disagreement

  // ---- words ----
  // Words that say little about the subject. "Refunds take 3 days" and "Refunds are ready within 3 days" share the rest.
  const SMALL = new Set(
    (
      'a an the this that these those there here it its they them their we us our you your i he she his her and or but so if then than as at by ' +
      'for from in into of on onto to up with within over about per each every all any some more most less least few many much very just only also ' +
      'is are was were be been being am do does did done has have had having will would shall should can could may might must get gets got take ' +
      'takes took taken make makes made need needs needed give gives given go goes when where which who whom whose what how why while during ' +
      'until till because please us etc eg ie via out off one own such same other another between both either usually typically currently now'
    ).split(' '),
  );
  const NOT = new Set(['not', 'no', 'never', 'none', 'without', 'cannot', 'nor', 'nothing', 'nobody', 'neither']);
  const isNot = (word) => NOT.has(word) || word.endsWith("n't");
  // Words that can't both be true of one thing. Each line is a kind of fact.
  const SIDES = {
    open: ['open opens opened', 'closed closes close shut'],
    on: ['enabled enables enable', 'disabled disables disable'],
    allowed: ['allowed permitted allow allows', 'forbidden banned prohibited disallowed'],
    needed: ['required mandatory compulsory', 'optional'],
    price: ['free', 'paid'],
    in: ['included includes include', 'excluded excludes exclude'],
    limit: ['minimum', 'maximum'],
    weekday:
      'monday mondays|tuesday tuesdays|wednesday wednesdays|thursday thursdays|friday fridays|saturday saturdays|sunday sundays'.split(
        '|',
      ),
    month:
      'january jan|february feb|march|april apr|june jun|july jul|august aug|september sep sept|october oct|november nov|december dec'.split(
        '|',
      ),
  };
  const SIDE_OF = new Map();
  for (const [kind, sides] of Object.entries(SIDES))
    sides.forEach((words) =>
      words.split(' ').forEach((word) => SIDE_OF.set(word, { kind, side: words.split(' ')[0] })),
    );

  const COUNT = Object.fromEntries(
    'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'
      .split(' ')
      .map((word, i) => [word, i]),
  );
  Object.assign(COUNT, {
    thirty: 30,
    forty: 40,
    fifty: 50,
    sixty: 60,
    seventy: 70,
    eighty: 80,
    ninety: 90,
    hundred: 100,
  });
  const TIMES = {
    second: 1 / 60,
    sec: 1 / 60,
    minute: 1,
    min: 1,
    hour: 60,
    hr: 60,
    day: 1440,
    week: 10080,
    month: 43800,
    year: 525600,
  };
  const MANY = { k: 1e3, thousand: 1e3, m: 1e6, million: 1e6, bn: 1e9, billion: 1e9 };
  // "Step 2" and "version 3" are names, so another number there is another thing.
  const LABEL =
    /^(step|version|v|chapter|figure|fig|table|page|section|part|issue|ticket|line|level|tier|phase|item|no|number|room|appendix|python|node)$/;

  /** "refunds" and "refunded" become "refund". Rough on purpose, and the same for every page. */
  function stem(word) {
    if (word.length > 5 && word.endsWith('ies')) return word.slice(0, -3) + 'y';
    const cut = word
      .replace(/'s$/, '')
      .replace(/(?:sses)$/, 'ss')
      .replace(/(?<=\w{3})(?:ing|ed|es|s)$/, (end) => (end === 's' && /ss$/.test(word) ? 's' : ''));
    return cut.replace(/([^aeiouls])\1$/, '$1').replace(/e$/, '');
  }

  // ---- one statement ----
  const TOKEN = /[$€£]?\d+(?:,\d{3})*(?:\.\d+)?%?|[\p{L}][\p{L}\p{M}'’-]*|[\p{L}]/gu;

  /**
   * Splits a statement into the words that say what it is about, and its facts.
   * A fact is { kind, low, high, at: [from, to] } for a number, or { kind, side, at } for a word such as "closed".
   */
  function statement(text) {
    const tokens = [...text.matchAll(TOKEN)].map((m) => ({
      raw: m[0],
      low: m[0].toLowerCase().replace(/’/g, "'"),
      from: m.index,
      to: m.index + m[0].length,
    }));
    const words = [];
    const facts = [];
    // "If you don't pay" is a condition, not a claim. Its "don't" says nothing about the rest.
    const conditions = [...text.matchAll(/\b(?:if|unless|when|whenever|whether)\b[^,;]*/gi)].map((m) => [
      m.index,
      m.index + m[0].length,
    ]);
    const isCondition = (token) => conditions.some(([from, to]) => token.from >= from && token.from < to);
    let nots = 0;
    let turned = false; // "if you plan to" and "if you don't plan to" are two cases, and both can be true
    let notAt = null;
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      const number = amount(tokens, i, text);
      if (number) {
        if (number.fact) facts.push(number.fact);
        else if (number.label) words.push(number.label);
        i = number.last;
      } else if (isNot(token.low)) {
        if (isCondition(token)) {
          turned = !turned;
          continue;
        }
        nots++;
        notAt = [token.from, token.to];
      } else if (SIDE_OF.has(token.low) && !isCondition(token))
        facts.push({ ...SIDE_OF.get(token.low), at: [token.from, token.to] });
      else if (!SMALL.has(token.low) && token.low.length > 1) words.push(stem(token.low));
    }
    if (nots === 1) facts.push({ kind: 'not', side: 'not', at: notAt });
    // The sentence without its "not", and without the "do" or "can" that comes with one.
    const bare = tokens
      .filter(({ low }) => !isNot(low) && !/^(do|does|did|can|any)$/.test(low))
      .map(({ low }) => stem(low))
      .join(' ');
    return { words: [...new Set(words)], facts, nots, turned, bare };
  }

  const valueOf = (low) => (low in COUNT ? COUNT[low] : /\d/.test(low) ? Number(low.replace(/[^\d.]/g, '')) : null);

  /** The number that starts at place i, with its unit and the end of a range such as "3 to 5 days". */
  function amount(tokens, i, text) {
    const first = tokens[i];
    let low = valueOf(first.low);
    if (low === null || Number.isNaN(low)) return null;
    if (first.low === 'one' && !tokens[i + 1]) return null;
    const before = tokens[i - 1];
    if (text[first.from - 1] === '#') return { label: `#${first.low}`, last: i };
    if (before && SIDE_OF.get(before.low)?.kind === 'month' && low <= 31)
      return { fact: { kind: 'day of the month', low, high: low, at: [first.from, first.to] }, last: i };
    if (before && LABEL.test(before.low) && !/[.!?]/.test(text.slice(before.to, first.from)))
      return { label: `${stem(before.low)} ${first.low}`, last: i };
    if (/^\d+:\d\d|^\d{4}-\d\d-\d\d/.test(text.slice(first.from))) {
      const whole = text.slice(first.from).match(/^[\d:-]+/)[0]; // 14:42 and 2026-12-26 are stamps
      let last = i;
      while (tokens[last + 1] && tokens[last + 1].from < first.from + whole.length) last++;
      return { label: '', last };
    }
    if (/^\d+(\.\d+){2,}/.test(text.slice(first.from))) {
      const whole = text.slice(first.from).match(/^\d+(\.\d+)+/)[0]; // 2.4.1 is a name too
      let last = i;
      while (tokens[last + 1] && tokens[last + 1].from < first.from + whole.length) last++;
      return { label: whole, last };
    }
    let last = i;
    let high = low;
    const gap = tokens[i + 1] && text.slice(first.to, tokens[i + 1].from);
    const ranged =
      tokens[i + 1] && (/^\s*[-\u2013]\s*$/.test(gap) ? i + 1 : /^(to|and|or)$/.test(tokens[i + 1].low) ? i + 2 : 0);
    if (ranged && tokens[ranged] && valueOf(tokens[ranged].low) !== null) {
      const end = valueOf(tokens[ranged].low);
      if (end > low) [high, last] = [end, ranged];
    }
    const sign = first.raw[0];
    let next = tokens[last + 1];
    const joined = next && /^[\s-]*$/.test(text.slice(tokens[last].to, next.from));
    if (next && joined && MANY[next.low] && (next.low.length > 1 || next.from === tokens[last].to)) {
      low *= MANY[next.low];
      high *= MANY[next.low];
      next = tokens[++last + 1];
    }
    let kind;
    const unit = next && joined ? next.low.replace(/s$/, '') : '';
    if ('$€£'.includes(sign) || /^(dollar|usd|euro|eur|pound|gbp)$/.test(unit)) {
      kind = 'money';
      if (!'$€£'.includes(sign)) last++;
    } else if (tokens[last].raw.endsWith('%') || unit === 'percent') {
      kind = 'percent';
      if (unit === 'percent') last++;
    } else if (/^(business|working)$/.test(unit) && tokens[last + 2] && /^days?$/.test(tokens[last + 2].low)) {
      kind = 'working days';
      last += 2;
    } else if (/^(am|pm)$/.test(unit)) {
      kind = 'clock';
      const half = unit === 'pm' ? 12 : 0;
      [low, high] = [(low % 12) + half, (high % 12) + half];
      last++;
    } else if (TIMES[unit]) {
      kind = 'time';
      low *= TIMES[unit];
      high *= TIMES[unit];
      last++;
    } else if (/^(19|20)\d\d$/.test(first.low)) kind = 'year';
    else if (first.low === 'one') return null;
    else if (next && joined && !SMALL.has(next.low) && !SIDE_OF.has(next.low)) kind = `number of ${stem(next.low)}`;
    else kind = 'number';
    return { fact: { kind, low, high, at: [first.from, tokens[last].to] }, last };
  }

  // ---- a page into statements ----
  // "Last updated March 3" on two pages is two dates, not two answers.
  const STAMP =
    /^\W*(last )?(updated|changed|modified|built|published|posted|generated|revised|reviewed)\b|copyright|\u00a9|\bgenerated (by|on)\b/i;
  const ENTITY = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'" };
  const plain = (text) =>
    text
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&(#?\w+);/g, (all, name) => ENTITY[name] ?? all)
      .replace(/[*_`]{1,3}(?=\S)|(?<=\S)[*_`]{1,3}/g, '')
      .replace(/\s+/g, ' ')
      .replace(/^\s*\[\w+\]:/, '')
      .trim();

  /** Gives [{ page, line, heading, text }]. Reads plain text, Markdown and simple HTML. Leaves out code. */
  function split(page, text) {
    const out = [];
    let heading = '';
    let block = []; // the lines of one paragraph: { line, text }
    const close = () => {
      const whole = block.map((b) => b.text).join(' ');
      let from = 0;
      for (const part of whole.split(/(?<=[.!?])\s+(?=[\p{Lu}\d"'(])/u)) {
        const place = whole.indexOf(part, from);
        from = place + part.length;
        if (part.length < 9 || part.length > 600 || STAMP.test(part)) continue;
        let ends = 0;
        const { line } = block.find((b) => (ends += b.text.length + 1) > place);
        out.push({ page, line, heading, text: part.trim() });
      }
      block = [];
    };
    let fence = false;
    const body = text.replace(/<(script|style)[\s\S]*?<\/\1>/gi, (all) => all.replace(/[^\n]/g, ''));
    body.split(/\r?\n/).forEach((line, i) => {
      if (/^\s*(```|~~~)/.test(line)) {
        close();
        fence = !fence;
        return;
      }
      if (fence) return;
      const title = line.match(/^\s*#{1,6}\s+(.+)$/) || line.match(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/i);
      const own = /^\s*(?:[-*+•]|\d+[.)])\s+/.test(line) || /^\s*\|/.test(line) || /<(li|p|td|tr|div)\b/i.test(line);
      if (title || own || !line.trim()) close();
      if (title) heading = plain(title[1]);
      else if (line.trim() && !/^[\s|:=-]+$/.test(line)) {
        const words = plain(line.replace(/^\s*(?:[-*+•]|\d+[.)])\s+/, '').replace(/\s*\|\s*/g, ' '));
        if (words) block.push({ line: i + 1, text: words });
      }
    });
    close();
    return out;
  }

  // ---- do two statements disagree? ----
  /** The kinds of fact that both have and that can't both be true. */
  function clash(a, b) {
    const kinds = [...new Set([...a.facts, ...b.facts].map((f) => f.kind))];
    const out = [];
    let shared = 0;
    for (const kind of kinds) {
      const [mine, theirs] = [a, b].map((s) => s.facts.filter((f) => f.kind === kind));
      if (kind === 'not') {
        // With two of them in one sentence, which part each one turns around is anyone's guess.
        if (mine.length !== theirs.length && a.nots + b.nots === 1) out.push({ kind, a: mine, b: theirs });
        continue;
      }
      if (!mine.length || !theirs.length) continue;
      shared++;
      const agree = mine.some((f) =>
        theirs.some((g) => (f.side ? f.side === g.side : f.low <= g.high && g.low <= f.high)),
      );
      if (!agree) out.push({ kind, a: mine, b: theirs });
    }
    return { out, shared };
  }

  /**
   * pages: [{ name, text }]. Gives { statements, groups }, the groups most sure first:
   *   { sure, places: [{ page, line, heading, text, marks: [[from, to]] }], answers: ['10 days', '3 days'] }
   */
  function look(pages) {
    const all = pages.flatMap(({ name, text }) => split(name, text)).slice(0, MOST);
    all.forEach((s) => Object.assign(s, statement(s.text), { about: statement(s.heading).words }));

    // Rare words say more about the subject than common ones.
    const seen = new Map();
    all.forEach((s, i) => s.words.forEach((word) => seen.set(word, [...(seen.get(word) || []), i])));
    const weight = (word) => Math.log(1 + all.length / (seen.get(word) || [0]).length);

    const pairs = [];
    all.forEach((a, i) => {
      const near = new Map();
      for (const word of a.words) {
        const list = seen.get(word);
        if (list.length > 400) continue;
        for (const j of list) if (j > i) near.set(j, (near.get(j) || 0) + 1);
      }
      for (const j of near.keys()) {
        const found = compare(a, all[j], weight);
        if (found) pairs.push({ i, j, ...found });
      }
    });
    pairs.sort((x, y) => y.sure - x.sure || y.like - x.like);
    return { statements: all.length, groups: gather(pairs, all) };
  }

  function compare(a, b, weight) {
    if (a.turned !== b.turned) return null;
    const { out, shared } = clash(a, b);
    if (!out.length) return null;
    const common = a.words.filter((w) => b.words.includes(w));
    const [mine, theirs] = [a.words, b.words].map((words) => words.filter((w) => !common.includes(w)));
    const sum = (words) => words.reduce((total, word) => total + weight(word), 0);
    // A shared unit is a shared subject too: both sentences are about days, or about money.
    const like = (sum(common) + shared) / (sum(common) + shared + sum(mine) + sum(theirs));
    const onlyNot = out.every((c) => c.kind === 'not');
    // With nothing but a "not" between them, two sentences need more in common: three words, or every word, such as
    // "We ship to Canada" and "We do not ship to Canada".
    const enough = onlyNot
      ? like >= 0.7 && (common.length > 2 || a.bare === b.bare)
      : common.length + shared > 1 && like >= 0.5;
    if (!enough) return null;
    // "The Basic plan costs $10" and "The Pro plan costs $20": each side names something the other doesn't.
    const swapped = mine.length > 0 && theirs.length > 0;
    const underTwins = twins(a, b);
    // On one page, two lines that differ in one word are mostly there to be compared.
    const onlyDates = out.every((c) => /month|weekday|year/.test(c.kind));
    const close = onlyDates ? common.length > 3 : onlyNot ? like >= 0.9 : common.length > 1 || like > 0.6;
    const sure = a.page !== b.page && !swapped && !underTwins && close;
    if (!sure && like < 0.6) return null;
    return { sure, like, clash: out };
  }

  /** Headings such as "Basic plan" and "Pro plan": they share a word, and each has one of its own. */
  function twins(a, b) {
    const only = (x, y) => x.about.some((word) => !y.about.includes(word) && !y.words.includes(word));
    return a.about.some((word) => b.about.includes(word)) && only(a, b) && only(b, a);
  }

  /** Puts pairs about the same thing together, so three pages that disagree are one finding. */
  function gather(pairs, all) {
    const groups = [];
    for (const pair of pairs) {
      const key = pair.clash.map((c) => c.kind).join();
      const group = groups.find(
        (g) => g.key === key && g.sure === pair.sure && (g.items.has(pair.i) || g.items.has(pair.j)),
      );
      const home = group || { key, sure: pair.sure, like: pair.like, items: new Map() };
      if (!group) groups.push(home);
      for (const [place, side] of [
        [pair.i, 'a'],
        [pair.j, 'b'],
      ])
        if (!home.items.has(place))
          home.items.set(
            place,
            pair.clash.flatMap((c) => c[side].map((f) => f.at)),
          );
    }
    return groups
      .map(({ sure, like, items }) => {
        const places = [...items].map(([i, marks]) => {
          const { page, line, heading, text } = all[i];
          return { page, line, heading, text, marks: marks.sort((x, y) => x[0] - y[0]) };
        });
        const answers = [
          ...new Set(places.map((p) => p.marks.map(([from, to]) => p.text.slice(from, to)).join(', ') || 'no "not"')),
        ];
        return { sure, like, places, answers };
      })
      .filter(({ answers }) => answers.length <= MOST_ANSWERS);
  }

  const api = { statement, split, look };
  if (typeof module === 'undefined' || !module.exports) {
    root.Two = api;
    // In a project whose package.json says "type": "module", Node reads .js files another way.
    if (typeof document === 'undefined' && typeof process !== 'undefined')
      console.error('Save this file as two.cjs and run that instead.');
    return;
  }
  module.exports = api;
  if (require.main === module) command(process.argv.slice(2));

  // ---- by itself, in a terminal ----
  function command(args) {
    const fs = require('node:fs');
    const { join, extname } = require('node:path');
    const paths = args.filter((a) => !a.startsWith('--'));
    if (!paths.length || args.includes('--help')) {
      console.log(`Where do your own pages disagree?

  node two.js docs/ [more files or folders] [--maybe] [--json]

  It reads .md, .txt, .rst and .html files. It leaves out changelogs, licenses and hidden folders.
  --maybe   also show pairs that may be about two different things
  --json    print everything as JSON

  It ends with code 1 when it finds a disagreement, so a build can stop on it.`);
      process.exitCode = args.includes('--help') ? 0 : 2;
      return;
    }
    const LEAVE = /^(\.|node_modules$|changelog|changes|history|license|licence)/i;
    const files = [];
    const walk = (path, asked) => {
      const name = path.split(/[\\/]/).filter(Boolean).pop();
      if (!asked && LEAVE.test(name)) return;
      if (fs.statSync(path).isDirectory())
        fs.readdirSync(path)
          .sort()
          .forEach((child) => walk(join(path, child)));
      else if (asked || /^\.(md|mdx|markdown|txt|rst|html?)$/i.test(extname(path))) files.push(path);
    };
    try {
      paths.forEach((path) => walk(path, true));
    } catch (error) {
      console.error(`Can't read ${error.path || paths.join(', ')}.`);
      process.exitCode = 2;
      return;
    }
    const { statements, groups } = look(files.map((name) => ({ name, text: fs.readFileSync(name, 'utf8') })));
    const sure = groups.filter((g) => g.sure);
    const shown = args.includes('--maybe') ? groups : sure;
    process.exitCode = sure.length ? 1 : 0;
    if (args.includes('--json')) {
      console.log(JSON.stringify({ files: files.length, statements, groups: shown }, null, 2));
      return;
    }
    const color = process.stdout.isTTY ? (text) => `\x1b[1;33m${text}\x1b[0m` : (text) => `[${text}]`;
    const light = ({ text, marks }) => {
      let out = '';
      let from = 0;
      for (const [a, b] of marks) {
        out += text.slice(from, a) + color(text.slice(a, b));
        from = b;
      }
      return out + text.slice(from);
    };
    console.log(`\nRead ${statements} statements in ${files.length} file${files.length === 1 ? '' : 's'}.`);
    const SHOWN = 6;
    for (const group of shown) {
      const yesNo = group.answers.includes('no "not"');
      console.log(
        `\n${group.sure ? 'Disagree' : 'Maybe'}: ${yesNo ? 'one says yes, another says no' : group.answers.join(' or ')}`,
      );
      for (const place of group.places.slice(0, SHOWN))
        console.log(`  ${place.page}:${place.line}\n    ${light(place)}`);
      if (group.places.length > SHOWN) console.log(`  and ${group.places.length - SHOWN} more`);
    }
    const maybe = groups.length - sure.length;
    console.log(
      `\n${sure.length ? `${sure.length} place${sure.length === 1 ? '' : 's'} where your pages disagree.` : 'No disagreement found. It only sees the same thing said in nearly the same words.'}` +
        `${maybe && !args.includes('--maybe') ? ` ${maybe} more may be about two different things: add --maybe to see them.` : ''}\n`,
    );
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
