# Run It Again

Your new prompt scored higher. Put in both scores, and see how often it still wins on 1,000 new sets of cases like yours.

- `rerun.js` does the sums. The same scores always give the same sets. It works in the browser and in Node.
- `page.js` and `page.css` run the page: the race, the pile of dots and the words under it.
- `cover.svg` and `play.svg` are written by the build, from `scripts/drawings/plays.mjs`.

Scores and names travel in the link. Pasted results stay in the browser and never go in the link.

## The sums

Both prompts answer the same `n` cases, and each answer is right or wrong. That makes four kinds of case: both right, only the old one right, only the new one right, and neither. Only the two middle kinds can tell the prompts apart.

| Part | How it works |
| --- | --- |
| The 1,000 sets | Each set draws `n` cases at random from cases like yours, in the shares you measured, and counts who is ahead. This is a bootstrap on pairs. |
| Could it be luck? | The exact sign test, on the cases where only one was right. It says how often an even coin would split at least that unevenly. Under 1 in 100 reads "Very unlikely", under 5 in 100 "Probably not", under 30 in 100 "It could be", and anything else "Yes, easily". |
| How many cases? | The usual sum for paired yes or no results: enough to find a gap of this size 8 times in 10, when wrongly seeing one 1 time in 20 is all right. |
| Cases where only one was right | If you don't know, the page guesses the number you would get if one prompt's mistakes said nothing about the other's. Real prompts often miss the same hard cases, so the true number is usually lower, and a lower number means you need fewer cases. |

## What it leaves out

- A model can answer the same case differently next time. The sums take each mark as fixed, so that extra wobble is not counted.
- With only two or three cases that differ, the 1,000 sets look surer than they should. The sign test does not.
- Several questions about one document, or several answers to one question, are not separate cases. Averaging them first is a fair start.
- It cannot know if your cases look like real work.

The advice to compare in pairs, show the error and plan the size comes from Anthropic's [statistical approach to model evals](https://anthropic.com/research/statistical-approach-to-model-evals) (2024). The words, code and drawings here are our own.
