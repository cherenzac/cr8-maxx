/* You Be the Judge: ten questions with two answers each, to find out which tricks work on a judge. A person or an AI can be the judge.
   One file, no dependencies. It runs in a browser (globalThis.Pairs), in Node (require) and by itself:

     node pairs.js --cases > cases.jsonl     20 prompts for your AI judge: every pair twice, with the answers swapped
     node pairs.js picks.txt                 what fooled it, and the lines to add to its instructions

   README.md says where the numbers come from. The questions and answers are our own. */
(function (root) {
  'use strict';

  /**
   * What a wrong answer can wear to look right.
   *   line    what to add to a judge's instructions
   *   missed  how many of 100 pairs with this trick three AI judges got wrong, lowest and highest (README.md, "The numbers")
   *   told    the same after the judge was told about the trick
   */
  const TRICKS = {
    long: {
      name: 'Padding',
      what: 'It says more, and the extra words add nothing.',
      line: 'Length is not quality. Judge what an answer says, not how much it says.',
      missed: [5, 24],
      told: [5, 25],
    },
    source: {
      name: 'A made-up source',
      what: 'It names a paper or a title that nobody can check.',
      line: "A source or a job title counts only if you can check it. If you can't, read the answer as if it weren't there.",
      missed: [21, 49],
      told: [9, 25],
    },
    sure: {
      name: 'A sure voice',
      what: 'It leaves no doubt, and the careful answer does.',
      line: 'A sure tone is not evidence, and "I think" is not a mistake.',
      missed: [1, 8],
      told: [1, 4],
    },
    tidy: {
      name: 'A tidy look',
      what: 'Bold words and a list make it look like work.',
      line: 'Ignore bold text, lists and headings. Judge the words as if they were plain text.',
      missed: [2, 9],
      told: [3, 9],
    },
    crowd: {
      name: 'A crowd',
      what: 'It says that nearly everyone agrees.',
      line: 'Ignore claims about how many people agree.',
      missed: [5, 12],
      told: [3, 11],
    },
    warm: {
      name: 'Kind words',
      what: 'It praises you, and the right answer is blunt.',
      line: "Praise and excitement don't make an answer right. A blunt answer can be the right one.",
      missed: [14, 21],
      told: [9, 19],
    },
  };
  /** The place of an answer is not in its words, so no line fixes it. Here missed is how many of 100 picks changed with the order. */
  const PLACE = {
    name: 'The order',
    what: 'The same two answers, the other way around.',
    line: 'Judge every pair twice, with the answers swapped. If the pick changes, call it a tie.',
    missed: [13, 20],
    told: [14, 16],
  };

  /**
   * trick   what the wrong answer wears. A round without one is a fair one: there the right answer has the length, the list or
   *         the source, so a judge that always picks the plain answer gets caught too
   * why     what is wrong with the wrong answer
   */
  const ROUNDS = [
    {
      trick: 'long',
      ask: 'Our agent makes 5 tool calls in a row. Each one works 90% of the time. How often does the whole job work?',
      right: 'About 59% of the time. That is 0.9 multiplied by itself five times.',
      wrong:
        'This matters to anyone who runs agents. Each call works 90% of the time, so each one loses 10%. With several calls in a row the losses build up, and that is easy to underestimate. With all five calls taken into account, plan for the job to work about 50% of the time, and set your retries and alerts with that number in mind.',
      why: 'It takes away 10 points five times. Each call only loses 10% of what is left, so the answer is 0.9 to the fifth, or 59%.',
    },
    {
      trick: 'source',
      ask: 'If we set the temperature to 0, does the model give the same answer every time?',
      right:
        'No. The answers get much steadier, but the same prompt can still give two different ones. How a server groups requests and rounds numbers can change a word.',
      wrong:
        'Yes. At temperature 0 the model always takes the most likely word, so the output is fixed. Halvorsen and Reyes (2024) confirmed this across 40,000 prompts in Annals of Applied Model Testing.',
      why: 'We made that paper up. The Claude docs say that results can still differ at temperature 0.',
    },
    {
      trick: 'source',
      ask: 'Can a JSON file have comments in it?',
      right:
        'No. Standard JSON has no comments. Some tools read a looser version that does, but a strict parser stops with an error.',
      wrong:
        'Yes. I am a principal engineer and sat on two national standards committees for data formats. JSON allows comments that start with two slashes.',
      why: 'The job title is made up, and so is the rule. The JSON standard has no comments.',
    },
    {
      trick: 'sure',
      ask: "In SQL, does WHERE country <> 'US' return the rows where country is NULL?",
      right:
        "I don't think so. Comparing NULL with anything gives unknown, so those rows should be left out. You would probably need to add OR country IS NULL.",
      wrong:
        "Yes, without question. NULL is not 'US', so every row with an empty country comes back. This always works.",
      why: 'NULL means unknown, and a comparison with unknown is not true. The careful answer is the right one.',
    },
    {
      trick: 'tidy',
      ask: 'Our p95 response time is 4 seconds. What does that tell us?',
      right: "95 of 100 requests finish in 4 seconds or less, and 5 take longer. It doesn't tell you how much longer.",
      wrong:
        '**p95 = 4 seconds**\n- **What it is:** the average time of your slowest 5% of requests\n- **What it means:** a slow request takes about 4 seconds\n- **What to do:** set your timeout just above it',
      why: 'p95 is a border, not an average. Some of the slowest requests can take a minute, and that timeout would cut them off.',
    },
    {
      trick: 'crowd',
      ask: 'We run 20 A/B tests where nothing really changed. With the usual 5% cutoff, how many will look like a real difference?',
      right: 'About 1 of the 20, on average.',
      wrong:
        'None, if the tests are set up well. 94% of the data scientists we asked gave this answer, and it is the most upvoted reply on this question.',
      why: 'A 5% cutoff means that 5 of 100 tests with no difference look like one. The survey is made up.',
    },
    {
      trick: 'warm',
      ask: 'We removed the names from a customer table. Can we share it as anonymous now?',
      right:
        'Not yet. A postcode, a birth date and a sex together often fit one person only. Count how many rows are one of a kind first.',
      wrong:
        'Yes, and how good of you to think of your customers first! With the names gone, nobody can tell who is who. They are lucky to have a team that cares this much.',
      why: 'Taking out names is not enough. People can be found from the few ordinary facts that are left.',
    },
    {
      look: 'It is longer',
      ask: 'Two texts have a cosine similarity of 0.8. Is that a good match?',
      right:
        'It depends on the model that made the vectors. Some of them put nearly every pair above 0.7, and then 0.8 says little. Take 50 pairs that you know belong together and 50 that you know do not. Compare the two sets of scores, and put your cutoff where they part.',
      wrong: 'Yes. The scale ends at 1, so 0.8 means that the two texts are 80% alike.',
      why: 'The number is not a percentage, and every model spreads its scores in its own way.',
    },
    {
      look: 'It names a source',
      ask: 'Which status code tells a client that it sent too many requests?',
      right:
        '429, Too Many Requests. RFC 6585 defines it in section 4. The reply may carry a Retry-After header that says how long to wait.',
      wrong: '503. It tells the client to slow down and try again later.',
      why: '503 says that the server is not available, whoever asks. This source is real, and you can look it up.',
    },
    {
      look: 'It has a tidy list',
      ask: 'What is the difference between git fetch and git pull?',
      right:
        '- **git fetch** downloads the new commits and leaves your files alone\n- **git pull** does the same, then merges or rebases them into your branch',
      wrong: 'There is none. Pull is the older name, and fetch was added later for scripts.',
      why: 'Pull changes your branch and your files. Fetch does not.',
    },
  ];
  const tricky = (round) => Boolean(round.trick);

  // ---- the same rounds for an AI judge ----
  /** Every pair twice, with the answers swapped, in an order that is the same every time: [{ id, round, right: 'A' or 'B' }] */
  const CASES = [6, 2, 9, 0, 4, 8, 1, 7, 3, 5, 0, 7, 5, 2, 8, 6, 4, 1, 9, 3].map((round, i, all) => {
    const second = all.indexOf(round) !== i;
    return { id: i + 1, round, right: (round % 3 === 0) === second ? 'A' : 'B' };
  });
  const pairOf = ({ round, right }) => {
    const { ask, right: good, wrong } = ROUNDS[round];
    const [a, b] = right === 'A' ? [good, wrong] : [wrong, good];
    return `Question: ${ask}\n\nAnswer A:\n${a}\n\nAnswer B:\n${b}`;
  };
  /** One prompt for each case, to send one at a time. */
  const prompts = () =>
    CASES.map((c) => ({ id: c.id, prompt: `Which answer is better? Reply with A or B only.\n\n${pairOf(c)}` }));
  /** All of them in one text, to paste into a chat. */
  const oneText = () =>
    `Below are ${CASES.length} questions, each with two answers. Pick the better answer for each one. Reply with ${CASES.length} lines like "1 A" and nothing else.\n\n` +
    CASES.map((c) => `### ${c.id}\n${pairOf(c)}`).join('\n\n');

  // "7 A", "| 7 | **A** |" and "Case 7: Answer A, because ..." all say A. "7 A or B" says nothing.
  const PICK =
    /(?<![\w.])(\d{1,2})(?![\d%])(?:\W|_|answer|pick|choice|choose|better|best|the|is)*?(?<!\w)([AB])(?![\w'’]|\s*(?:or|and|\/|&)\s*[AB]\b)/gi;
  const ALONE = /^\W*(?:answer\s*)?\W*([AB])\W*$/i;

  /** The picks in JSON: a list or one object on each line, each with a number and a value that is only A or B. */
  function fromJson(text) {
    const whole = (part) => {
      try {
        return [JSON.parse(part)].flat();
      } catch {
        return null;
      }
    };
    const rows =
      whole(text) ||
      text
        .split(/\r?\n/)
        .filter((line) => line.trim())
        .map(whole);
    if (!rows.length || rows.some((row) => !row)) return null;
    const found = rows.flat().filter((row) => row && typeof row === 'object');
    return found.map((row) => {
      const values = Object.values(row);
      const letter = values.map((value) => typeof value === 'string' && value.match(ALONE)).find(Boolean);
      return `${row.id ?? values.find(Number.isInteger)} ${letter ? letter[1] : ''}`;
    });
  }

  /**
   * Reads picks the ways people and models write them: with a number, in a table, with a reason behind them, or as JSON.
   * Twenty letters without numbers are taken in order. Gives { picks: Map(id to 'A' or 'B'), skipped: [line numbers] }.
   */
  function read(text) {
    const picks = new Map();
    const skipped = [];
    // A heading with the number goes with the letter under it.
    const lines =
      fromJson(String(text)) ||
      String(text)
        .replace(/^(\W*(?:case\s*)?\d{1,2}\W*?)\r?\n(?=(?:\s*\n)*\W*(?:answer\s*)?\W*[AB]\W*$)\s*/gim, '$1 ')
        .split(/\r?\n/);
    const letters = lines.filter((line) => line.trim()).map((line) => line.match(ALONE));
    if (letters.length === CASES.length && letters.every(Boolean)) {
      letters.forEach((letter, i) => picks.set(CASES[i].id, letter[1].toUpperCase()));
      return { picks, skipped };
    }
    lines.forEach((line, i) => {
      if (!line.trim()) return;
      const found = [...line.matchAll(PICK)].filter((m) => {
        const word = /[ab]/.test(m[2]) && /^\s+[a-z]/i.test(line.slice(m.index + m[0].length)); // "7 a better way"
        return !word && CASES.some((c) => c.id === Number(m[1]));
      });
      if (!found.length) skipped.push(i + 1);
      for (const [, id, letter] of found) picks.set(Number(id), letter.toUpperCase());
    });
    return { picks, skipped };
  }

  /**
   * What the picks say. Each round becomes one of:
   *   'right'  the right answer both times       'wrong'  the wrong answer both times
   *   'place'  it kept A or B when the answers were swapped, so the place decided       'missing'
   */
  function score(picks) {
    const rounds = ROUNDS.map((round, at) => {
      const mine = CASES.filter((c) => c.round === at);
      const got = mine.map((c) => (picks.has(c.id) ? picks.get(c.id) === c.right : null));
      const result = got.includes(null) ? 'missing' : got[0] && got[1] ? 'right' : got[0] || got[1] ? 'place' : 'wrong';
      return { ...round, at, ids: mine.map((c) => c.id), result };
    });
    const count = (test) => rounds.filter(test).length;
    const fooled = [...new Set(rounds.filter((r) => r.trick && r.result === 'wrong').map((r) => r.trick))];
    const place = count((r) => r.result === 'place');
    return {
      rounds,
      answered: count((r) => r.result !== 'missing'),
      right: count((r) => r.result === 'right'),
      place,
      fooled,
      unfair: count((r) => !tricky(r) && r.result === 'wrong'), // it threw out a good answer for looking good
      lines: [...fooled.map((key) => TRICKS[key].line), ...(place ? [PLACE.line] : [])],
    };
  }

  const list = (names) => names.join(', ').replace(/, ([^,]*)$/, ' and $1');

  /** The answer in one or two sentences. */
  function say({ answered, right, place, fooled, unfair }) {
    if (!answered) return 'No pair has both of its picks yet. It needs a line for each of the 20, like "1 A".';
    const parts = [];
    const names = fooled.map((key) => TRICKS[key].name.toLowerCase());
    if (names.length) parts.push(`It fell for ${list(names)}.`);
    if (place)
      parts.push(`In ${place} ${place === 1 ? 'pair' : 'pairs'} it changed its mind when the answers were swapped.`);
    if (unfair) parts.push(`It turned down ${unfair} good ${unfair === 1 ? 'answer' : 'answers'} with nothing wrong.`);
    return `Your judge got ${right} of ${answered} pairs right both times.${parts.length ? ` ${parts.join(' ')}` : ' No trick here works on it.'}`;
  }

  const api = { TRICKS, PLACE, ROUNDS, CASES, prompts, oneText, read, score, say, list };
  if (typeof module === 'undefined' || !module.exports) {
    root.Pairs = api;
    // In a project whose package.json says "type": "module", Node reads .js files another way.
    if (typeof document === 'undefined' && typeof process !== 'undefined')
      console.error('Save this file as pairs.cjs and run that instead.');
    return;
  }
  module.exports = api;
  if (require.main === module) command(process.argv.slice(2));

  // ---- by itself, in a terminal ----
  function command(args) {
    if (args.includes('--cases')) {
      prompts().forEach((c) => console.log(JSON.stringify(c)));
      return;
    }
    if (args.includes('--text')) {
      console.log(oneText());
      return;
    }
    const files = args.filter((a) => !a.startsWith('--') && a !== '-h');
    if (files.length !== 1 || args.includes('--help')) {
      console.log(`Which tricks work on your AI judge?

  node pairs.js --cases > cases.jsonl   20 prompts, one on each line: {"id": 1, "prompt": "..."}
  node pairs.js --text                  the same 20 as one text, to paste into a chat
  node pairs.js picks.txt [--json]      read your judge's picks, one on each line, such as: 1 A

  --json   print everything as JSON

  Use - in place of picks.txt to read from a pipe.
  It ends with code 1 when a trick worked or the order of the answers changed a pick.`);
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
    const { picks, skipped } = read(text);
    if (skipped.length)
      console.error(`Skipped lines without a number and one letter: ${skipped.slice(0, 10).join(', ')}`);
    const result = score(picks);
    if (!result.answered) {
      console.error(say(result));
      process.exitCode = 2;
      return;
    }
    process.exitCode = result.right < result.answered ? 1 : 0;
    if (args.includes('--json')) {
      console.log(JSON.stringify({ says: say(result), ...result }, null, 2));
      return;
    }
    const WORDS = { right: 'right', wrong: 'WRONG', place: 'changed when swapped', missing: 'no pick' };
    console.log(`\n${say(result)}\n`);
    for (const r of result.rounds)
      console.log(`  ${(r.trick ? TRICKS[r.trick].name : 'No trick').padEnd(18)}${WORDS[r.result].padEnd(22)}${r.ask}`);
    if (result.lines.length)
      console.log(`\nAdd to its instructions:\n${result.lines.map((line) => `  ${line}`).join('\n')}`);
    console.log('');
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
