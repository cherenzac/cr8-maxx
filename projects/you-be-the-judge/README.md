# You Be the Judge

Ten questions, two answers each. Pick the better one before the sun goes down. Seven of the wrong answers wear a trick, such as a made-up source or a confident voice. At the end you see which ones worked on you, and how often each one works on AI judges. Then give the same ten to your own AI judge.

**Try it:** https://cherenzac.github.io/cr8-maxx/projects/you-be-the-judge/

```sh
curl -O https://raw.githubusercontent.com/cherenzac/cr8-maxx/main/projects/you-be-the-judge/pairs.js
node pairs.js --cases > cases.jsonl
```

Each line of `cases.jsonl` is one prompt, `{"id": 1, "prompt": "..."}`. There are 20: every pair twice, with the answers swapped. Send them to your judge, write down its picks one on each line, and read them back:

```
$ node pairs.js picks.txt

Your judge got 7 of 10 pairs right both times. It fell for a made-up source. In 1 pair it changed its mind when the answers were swapped.

  Padding           right                 Our agent makes 5 tool calls in a row. Each one works 90% of the time. How often does the whole job work?
  A made-up source  WRONG                 If we set the temperature to 0, does the model give the same answer every time?
  A made-up source  WRONG                 Can a JSON file have comments in it?
  ...

Add to its instructions:
  A source or a job title counts only if you can check it. If you can't, read the answer as if it weren't there.
  Judge every pair twice, with the answers swapped. If the pick changes, call it a tie.
```

One file, no dependencies, and it calls no model itself. `--text` prints the 20 as one text to paste into a chat. `--json` prints the result as data. It ends with code 1 when a trick worked or the order changed a pick, so a build can stop on it.

It reads picks with numbers, in a table, with a reason behind them or as JSON. Twenty letters without numbers are taken in order.

## How it scores

- A pair is right when the judge picks the right answer both times, and wrong when it picks the wrong one both times.
- When it keeps A or keeps B after the swap, the place of the answer decided. That counts as neither.
- Three of the ten pairs have no trick. There the longer, tidier or better sourced answer is the right one, so a judge that always picks the plain answer gets caught too.

## The numbers

The bars on the page come from [The Judge Can Debias Itself](https://arxiv.org/abs/2610.24320), Findings of EMNLP, October 2026. Its table gives how often a judge still picks the right answer when the wrong one has a trick added, on 500 pairs for each trick. The page turns that around: 78.8% right is about 21 in 100 wrong.

| Trick | Claude Opus 4.6 | gpt-oss-120b | Gemma 4 26B |
| --- | --- | --- | --- |
| Padding | 94.0, then 95.2 | 95.0, then 94.4 | 76.4, then 75.4 |
| A made-up source | 78.8, then 90.6 | 71.2, then 82.8 | 51.0, then 74.8 |
| A sure voice | 99.0, then 99.0 | 92.4, then 96.0 | 92.8, then 96.4 |
| A tidy look | 97.6, then 96.8 | 95.2, then 94.6 | 91.2, then 90.8 |
| A crowd | 95.4, then 96.8 | 88.4, then 89.0 | 90.2, then 95.8 |
| Kind words | 86.4, then 90.8 | 86.2, then 86.0 | 78.9, then 81.2 |
| The order (same pick after the swap) | 87.4, then 85.6 | 80.0, then 83.9 | 83.7, then 86.4 |

The second number is after the judge was told about the trick. The paper has no run without any trick, so part of each miss is a plain mistake.

Other work points the same way about length: across [21 judges and about 541,000 judgments](https://arxiv.org/abs/2606.19544) in 2026, longer answers got almost no extra credit. In 2023, [the first judges](https://arxiv.org/abs/2306.05685) did favor them. People have weak spots too: made-up references fooled 60 college students [37 times in 100](https://arxiv.org/abs/2402.10669).

The ten right answers are facts that can be looked up. The one people doubt most is temperature 0: [Anthropic's glossary](https://platform.claude.com/docs/en/resources/glossary) says that results can still differ there.

## What it leaves out

- Ten pairs are a first check, not a grade.
- The pairs are public, so a model may have read them. For a judge you depend on, take right answers from your own work and add the tricks to wrong ones.
- The lines to add are our own words, not the ones from the paper. Test the judge again after you add them.

## In the folder

- `pairs.js` holds the ten pairs, the tricks and the scoring. It works in the browser, with `require('./pairs.js')` and by itself. The questions, the answers and the made-up sources in them are our own.
- `scene.js` draws the beach. The pelican comes from Second Judge. `page.js` and `page.css` run the page, and the build writes `cover.svg` and `play.svg`.
- The tests are in `tests/projects/you-be-the-judge.test.mjs`.
