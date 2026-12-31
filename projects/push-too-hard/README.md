# Push Too Hard

Ask for ten answers, let an AI judge pick the best one, and quality goes up. Ask for a hundred, and it can go down while the judge's score still climbs. Paste your judge's scores beside your own, and see where to stop.

**Try it:** https://cherenzac.github.io/cr8-maxx/projects/push-too-hard/

```sh
curl -O https://raw.githubusercontent.com/cherenzac/cr8-maxx/main/projects/push-too-hard/push.js
node push.js scores.csv
```

Each line is one answer. The last two columns are the judge's score and yours. Pass and fail work too. This is the example on the page, with some rows left out:

```
Stop at best of 4. Past it, the judge's score goes from 5.05 to 9.04 and yours falls from 3.23 to 2.06.

  keep the best of   judge    yours    9 in 10 redraws of yours
                 1    5.05     2.82    2.66 to 2.96
                 4    6.83     3.23    2.90 to 3.53   <- your best
                 8    7.59     3.08    2.61 to 3.59
                32    9.04     2.06    1.47 to 3.17

Read these first. The judge likes them far more than you do:
  line 77   judge 10, you 1   Answer 77 (314 words)
  line 119  judge 9.2, you 1   Answer 119 (272 words)
```

One file, no dependencies, and nothing leaves your computer. It ends with code 1 when your score falls while the judge's goes up. `--json` prints everything as data.

You need no new runs for this. Score 50 to 200 answers yourself, let the judge score the same ones, and the tool works out what would have happened at best of 2, 4, 8 and so on.

## The sums

- **Best of n, exactly.** Put the answers in the judge's order, best first. Pick n of them blindly. The answer in place i is kept when all the others picked come after it, which happens in C(N - i, n - 1) out of C(N, n) cases, counting places from 1. Your score at best of n is the average of your scores with those chances as weights. Nothing is simulated.
- **Ties.** Answers the judge scored the same share the average of your scores, as if a coin decided.
- **How far it goes.** A point is shown only while it rests on at least 6 answers. That number is 1 over the sum of the squared weights.
- **The range.** 1,000 new sets are drawn from your answers, with repeats, and worked out again. The range holds 9 in 10 of them.
- **The verdict.** It says that your score falls only when it was lower at the end than at the peak in at least 97.5% of the redraws. On 200 made-up judges that only guess, it said "falls" for 2% and "climbs" for 5%.

## What it leaves out

- It takes your scores as the right ones.
- It looks at picking the best of many. Training a model on a judge pushes harder, and in other ways. The paper below found the same rise and fall there.
- It only knows the answers you gave it. A model that is trained against the judge can find tricks that are not in your pile.

## Where the idea comes from

- [Scaling laws for reward model overoptimization](https://arxiv.org/abs/2210.10760): the score of a stand-in judge keeps climbing while the real score rises, then falls, both for best of n and for training.
- "When a measure becomes a target, it ceases to be a good measure" is [Goodhart's law](https://en.wikipedia.org/wiki/Goodhart%27s_law) as Marilyn Strathern put it in 1997.

## In the folder

- `push.js` is the tool. It works in the browser, with `require('./push.js')` and by itself.
- `examples.js` makes the three judges the page opens on. They are made up.
- `scene.js` draws the hill and the kite, `page.js` and `page.css` run the page, and the build writes `cover.svg` and `play.svg`.
- The tests are in `tests/projects/push-too-hard.test.mjs`.
