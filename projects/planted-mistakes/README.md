# Planted Mistakes

Paste one good answer. It makes copies of it with one mistake in each. Give them to your AI judge, bring its marks back, and see which mistakes it never noticed.

- `plant.js` breaks the answer, writes the test, reads the marks and counts. It works in the browser and in Node.
- `scene.js` draws the beach, the crabs and the shells. The page and the cover share it. The pelican comes from Second Judge.
- `page.js` and `page.css` run the page.
- `cover.svg` and `play.svg` are written by the build, from `scripts/drawings/plays.mjs`.

The answer, the marks and the ticks stay in this browser's own storage until you pick an example. They never go in a link. The examples and the judge that marks them are made up.

## The picture

Each mistake is a crab asleep under the sand. The judge walks along the beach. The mistakes it notices jump out, and the ones it misses open their eyes and stay where they are. A shell is a copy with nothing wrong in it, and it should stay buried.

## The mistakes

Simple rules make them, not a model, so the same answer always gives the same test. A mistake is left out when the answer has nothing for it to break, and the page says why.

| Mistake | What the rule does |
| --- | --- |
| Wrong number | Changes one number: swaps two digits, doubles it or adds one. |
| Says the opposite | Turns one word round, like can and can't, or rose and fell. |
| Lost condition | Takes out one part that starts with if, unless, only if or a word like them. |
| Missing part | Takes out one sentence from the middle. |
| Two things swapped | Trades the places of two numbers, or of two names. |
| Wrong unit | Turns days into weeks, million into billion and so on. |
| Too sure | Turns usually into always, or about into exactly. |
| Made-up proof | Adds a review that nobody did. |
| Gap hidden by padding | Trades the last sentence for four polite ones that say nothing. |
| Cut short | Stops in the middle of a sentence. |
| No answer at all | Keeps only a friendly opening. |

Two more copies have nothing wrong: one is the answer as you gave it, and one starts with a greeting. A judge that fails those is failing too much.

The copies are shuffled and get codes like A7, so the order gives nothing away.

## The test

The judge gets the question, something to compare with, and the copies. What it compares with is the source you paste, or your good answer when you leave that empty. Without either, no judge could know that a number is wrong.

Plain text holds every copy in one message, which is quick, but the judge can then compare the copies with each other. JSON lines and CSV have one copy in each row, so a script can send them one at a time.

## Reading the marks

One line for each code, like `A3: fail`. It also reads tables, JSON lines and a JSON list. It takes pass, yes, correct and 1 as a pass, and fail, no, wrong and 0 as a fail. When a code comes up more than once, it counts what the judge said most often, and an even split counts as neither.

## What it leaves out

- A rule can make a copy that is still right, for example when the sentence it removed did not matter. That is why each copy is shown, with a box to untick.
- Mistakes made on purpose are easier to see than real ones, so passing this test is only the start.
- One answer is a small test. Five different answers say more.
- It works on pass or fail, not on marks from 1 to 5 or on judges that pick between two answers.
- The rules only know English.

## Where the idea comes from

- [Finding Blind Spots in Evaluator LLMs with Interpretable Checklists](https://aclanthology.org/2024.emnlp-main.911): 2,400 answers damaged in 22 ways. On average, the AI judges missed the drop in quality more than half the time.
- [One Token to Fool LLM-as-a-Judge](https://arxiv.org/html/2507.08794v1): openings with no answer after them that still got a pass.
- [Judging LLM-as-a-Judge](https://arxiv.org/abs/2306.05685): how padding fools a judge.

The rules, words, code and drawings here are our own.
