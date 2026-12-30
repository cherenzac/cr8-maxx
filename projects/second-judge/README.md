# Second Judge

An AI marks your tests. Paste your own marks beside its marks, and see how much of the agreement is only luck.

- `judge.js` does the sums and reads pasted marks. It works in the browser and in Node.
- `scene.js` draws the pole, the tide and the pelican. The page and the cover share it.
- `page.js` and `page.css` run the page.
- `cover.svg` and `play.svg` are written by the build, from `scripts/drawings/plays.mjs`.

The four counts travel in the link. Pasted cases stay in the browser and never go in the link. The answers listed in the examples are made up.

## The picture

The pole runs from 0 to 100. The tide stands at the agreement that luck alone would give, and it carries the judge that far. The judge climbs the rest by itself. The bar beside the pole is the room between the tide and 100, and the yellow part is what the judge filled.

## The sums

Every case is one of four kinds: both passed it, both failed it, only the judge passed it (it let the case through), or only you passed it (it turned the case away).

| Part | How it works |
| --- | --- |
| Agreement | Cases where the marks match, out of all cases. |
| Luck | How often two judges would agree if each gave out the same number of passes as here, but on cases picked blindly: your pass rate times the judge's, plus your fail rate times the judge's. |
| More than luck | Agreement minus luck, out of 1 minus luck. This is Cohen's kappa. The range draws 1,000 new sets of cases in the shares you measured and cuts off the lowest and highest 25. |
| What it lets through | Cases only the judge passed, out of the cases you failed. The range is Wilson's, for a share of a small number. |
| The score it would report | Cases the judge passed, out of all cases. |

If you gave every case the same mark, no sum can show whether the judge knows good from bad, so the page says that and gives no number. If only the judge gave every case the same mark, the answer is 0.

## Reading pasted marks

Each line is one case, with your mark and then the judge's in the last two columns. Tabs, commas, semicolons and spaces all work, and quoted text may hold commas. Empty lines are left out. A line with a mark missing is skipped and named on the page, never guessed. The first line may be headings.

## What it leaves out

- It takes your marks as the right ones. Two people often disagree too, so a second person's marks are worth having.
- When nearly every case passes, kappa is low even for a careful judge. That is why the page also shows what gets through.
- There is no line for "good enough". The well-known tables of good and poor kappa are opinions.
- Marks from 1 to 5 need a weighted sum.

## Where the sums come from

- [Assessing agreement using Cohen's kappa](https://www-users.york.ac.uk/~mb55/msc/clinimet/week4/kappa.htm), University of York: the definition, a worked example that the tests repeat, and why kappa falls when one mark is rare.
- [Cohen's kappa](https://en.wikipedia.org/wiki/Cohen%27s_kappa), Wikipedia: a second worked example in the tests, and where the tables of good and poor come from.
- [How to correctly report LLM-as-a-judge evaluations](https://arxiv.org/abs/2511.21140): why the pass rate from a judge that makes mistakes is off.

The words, code and drawings here are our own.
