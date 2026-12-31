# Before Anyone Notices

Your AI does thousands of things a day, and people check a few. One day it starts getting some of them wrong. See how many get out before someone stops it, what that costs, and which change helps most.

**Try it:** https://cherenzac.github.io/cr8-maxx/projects/before-anyone-notices/

```sh
curl -O https://raw.githubusercontent.com/cherenzac/cr8-maxx/main/projects/before-anyone-notices/notice.js
node notice.js --actions 2000 --wrong 5 --check 2 --cost 40
```

```
Each time it goes wrong, before someone stops it:

  usually       160 bad ones, $6,387, 38 hours
  on a bad day  303 bad ones, $12,107, 3 days   (1 time in 20)

  63 of them, on average, come before the first one that gets spotted.
  117 more come while that one waits to be looked at and the AI is stopped.

What each change takes off the average:
   33%  Let it do half as much until it has proved itself
   28%  Look twice as soon
   17%  Look at twice as many
    5%  Stop it twice as fast
```

One file, no dependencies. `--help` lists every setting, and `--json` prints the answer as data.

## The sums

- **The chance to catch one.** The share you check times the share of bad ones a person spots. At 2% and 80%, that is 1.6%.
- **Before the first catch.** Each bad one has that same small chance, so the count until the first catch follows the geometric distribution. The average is 1 over the chance, about 63 here. Half the time it is 43 or fewer, and 19 times in 20 it is 186 or fewer. How fast the AI works makes no difference to this number.
- **After it.** Bad ones an hour, times the hours that one waits for a person and the hours it takes to stop. How much you check makes no difference to this one.
- **How much to check.** In a year, checking costs more the more you do. The harm before the first catch goes down as you check more. The two together cost least where they are equal, and that is at the square root of one over the other. So four times the cost of a mistake asks for twice the checking.

## What it leaves out

- It assumes that people check at random, and that the bad ones are spread evenly.
- A customer may complain first, or an alarm may ring. Then it ends sooner.
- Some harm has no price, or can't be undone. For that, have a person say yes before it happens.

## In the folder

- `notice.js` is the tool. It works in the browser, with `require('./notice.js')` and by itself.
- `scene.js` draws the sea and the lighthouse, `page.js` and `page.css` run the page, and the build writes `cover.svg` and `play.svg`.
- The tests are in `tests/projects/before-anyone-notices.test.mjs`. One of them breaks the AI 20,000 times and compares.
