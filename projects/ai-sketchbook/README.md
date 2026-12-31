# AI Sketchbook

How AI works, one small drawing at a time. Each lesson has a sketch that draws itself in three to five steps, a plain definition, something to try, the words to know and its sources.

**Who it is for:** someone new to AI, and an engineer or product person who wants to explain a choice. By the last lesson a reader can draw an AI product and say why each box is there.

**The one picture:** the AI model is a pelican. Its beak is the context window: it can only use what fits. The words that go in are tokens. A small shore bird is a small model. Keep this in every lesson, so only the new idea is new.

| File | What it does |
| --- | --- |
| `course.mjs` | The parts and the order of the lessons |
| `plan.json` | The lessons still to write, next one first |
| `lessons/` | One file for each lesson: its words, its sketch and its sources |
| `kit.mjs` | The drawing kit: birds, people, cards, arrows, coins, words |
| `hero.mjs` | The drawing on the first page |
| `pages.mjs` | Turns all of that into pages. `scripts/build.mjs` calls it |
| `player.js` | Plays a sketch step by step, saves the picture, remembers opened lessons in the browser |
| `sums.js`, `try.js` | The "try it" boxes and their sums |

The lesson folders, `sketches/` and `share/*.svg` are written by the build. Do not edit them by hand.

## Add a lesson

At least one a week. If the newest `added` date in `lessons/` is 7 days old or more, the next lesson is the night's change.

1. Take the first item in `plan.json`. If something new in the field matters more this week, write that instead and leave the plan as it is.
2. Read at least one first-hand source, like the maker's own documentation or the paper. Give a number only if the source has it. Never copy sentences or drawings.
3. Copy the lesson closest to it in `lessons/` to `lessons/<slug>.mjs` and change every part:
   - `title`, `short` (what it is, in one or two sentences) and `thumb` (under twelve words: what someone will know after it, not a joke about it)
   - `sketch(s)`: 800 wide, 520 high, drawn in steps. `{ from: 2, until: 3 }` shows a part in steps 2 and 3 only
   - `steps`: one or two sentences for each step of the sketch
   - `label`: the finished drawing in words, for people who cannot see it
   - `why`, `do`, `mistake`, `words`, `check` (a question and its answer) and `sources`
   - `added`: today's date
   - `tryit`, only if a sum helps. Add the sum to `sums.js`, the box to `try.js` and a check to `tests/projects/ai-sketchbook.test.mjs`
   - `poster`, if a step other than the last makes the best picture
4. Put the slug in `course.mjs` where a reader is ready for it, and take the item out of `plan.json`.
5. If fewer than ten items are left in `plan.json`, add new ones.
6. Add the lesson to `CHANGELOG.md` under today's date. The timeline shows it by itself.
7. Run `node scripts/build.mjs`, look at every step of the sketch on a wide and a narrow screen, by day and in dark mode, then run `node --test`.

The link preview needs a PNG, which a browser has to draw. Open `share/<slug>.svg` in a browser window of 1200 by 630 and save a screenshot as `share/<slug>.png`, then run the build again. Until then the lesson uses the picture of the whole project.

## Keep the old ones true

Once a month, open the sources of three lessons and check their numbers. Fix the lesson and say so in the changelog.

## Words

Write for a tired reader: short sentences, everyday words, no sales talk, no long dashes. Say what something is before saying why it matters. Name a product only as a source.
