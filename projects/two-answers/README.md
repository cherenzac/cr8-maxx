# Two Answers

Your AI answers from your own pages. If two pages disagree, it can't tell which one is right. This finds the places where they do, like refunds in 3 days on one page and 10 days on another.

**Try it:** https://cherenzac.github.io/cr8-maxx/projects/two-answers/

```sh
curl -O https://raw.githubusercontent.com/cherenzac/cr8-maxx/main/projects/two-answers/two.js
node two.js docs/
```

```
Disagree: 10 days or 3 days
  docs/help.md:3
    Refunds take [10 days].
  docs/support.md:3
    Refunds take [3 days].

Disagree: open or closed
  docs/help.md:4
    Our store is [open] on Sundays from 9 am to 5 pm.
  docs/support.md:5
    The store is [closed] on Sundays.
```

One file, no dependencies, no AI model, and nothing leaves your computer. It reads `.md`, `.txt`, `.rst` and `.html`. It ends with code 1 when it finds something, so a build can stop on it. `--maybe` also shows pairs that may be about two different things, and `--json` prints everything as data.

## How it decides

1. Each page is cut into sentences. Code, changelogs and licenses are left out.
2. In each sentence it finds the facts: amounts with their unit, days, months, words with an opposite (open and closed, required and optional), and a "not".
3. What is left are the words that say what the sentence is about. Small words are dropped and endings are cut, so "refunds" and "refunded" match. Rare words count for more than common ones.
4. Two sentences go together when they share at least half of that weight.
5. They disagree when they have the same kind of fact and no value fits both. "Two weeks" and "14 days" agree. "3 to 5 days" and "4 days" agree. "3 days" and "10 days" don't.

A pair is only a "maybe" when each side names something the other doesn't, when the headings above them differ ("Basic plan" and "Pro plan"), or when both are on one page.

## How well it works

Run on December 30, 2026, on pages that nobody wrote for this tool:

| Pages | Read | Found |
| --- | --- | --- |
| The manual that comes with npm | 5,328 sentences in 83 files, in under a second | 1, and it is a false alarm: a list of three versions |
| The READMEs of 380 packages that have nothing to do with each other | 19,714 sentences at once | 25, nearly all about different packages |
| This site | every page | 0 |

So it is quiet on pages about one thing. Give it pages about many products at once, and it mixes them up. How many real disagreements it misses is not known: that needs a set of pages where somebody has marked them all.

## What it can't see

- The same thing said in other words. "Money back within a month" and "no refunds" share nothing it can match. An AI model is better at that, and slower.
- Which page is right.
- Pictures, PDFs, and tables where the meaning is in the column heading.
- Languages other than English. The numbers work, but the opposites and the "not" are English words.

## In the folder

- `two.js` is the tool. It works in the browser, with `require('./two.js')` and by itself. `look([{ name, text }])` gives every finding.
- `scene.js` draws the signpost, `page.js` and `page.css` run the page, and the build writes `cover.svg` and `play.svg`.
- The tests are in `tests/projects/two-answers.test.mjs`.
