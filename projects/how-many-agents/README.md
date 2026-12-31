# How Many Agents?

Five agents don't make a job five times faster. Write your plan, and see how long it takes with 1, 2, 3 or more agents, when one more stops helping, and what holds it up.

**Try it:** https://cherenzac.github.io/cr8-maxx/projects/how-many-agents/

```sh
curl -O https://raw.githubusercontent.com/cherenzac/cr8-maxx/main/projects/how-many-agents/crew.js
node crew.js plan.txt --check 10 --handoff 5
```

A plan has one task on each line:

```
Read the old code: 15 min
Agree on the design: 10 min, after Read the old code
Build the API: 40 min, after Agree on the design
Build the form: 30 min, after Agree on the design
Write the tests: 25 min, after Build the API
Write the help page: 15 min, after Build the form
Try it all: 20 min, after Write the tests and Write the help page
```

```
2 agents are enough. The plan takes 2 h 50 min.

   1  ████████████████████████████████████████ 3 h 15 min
   2  ███████████████████████████████████      2 h 50 min  <- enough
   3  ███████████████████████████████████      2 h 50 min

The longest chain holds it up, at 2 h 40 min: Read the old code > Agree on the design > Build the API > Write the tests > Try it all.

What one change would save:
  30 min      Check each task in half the time
  5 min       Split "Build the API" between two agents
  nothing     Add one more agent
```

One file, no dependencies. `--agents 3` draws that many, `--json` prints everything as data, and `-` reads the plan from a pipe.

## The rules

- A line needs a name and a time. "Write the draft 45 min after research" works too, and "research" finds "Research the market" when no other task has that word. A line it can't use is left out, and the answer says so.
- A task starts when everything it waits for is finished and checked.
- `--check` is the time one person needs for each finished task. That person does one check at a time, in the order things were finished.
- `--handoff` is the time an agent needs to catch up when another agent did the work it builds on. An agent that carries on with its own work needs none.
- A free agent takes the task with the most work behind it. This is a well-known rule for plans like this. It is good, not perfect: finding the very best order takes too long for a large plan.
- "Enough" is the smallest number that comes within 3% of the best time.
- The run can't be shorter than its longest chain of tasks, checks included. It can't be shorter than all the checks together either. The larger of the two is what holds it up.

## What it leaves out

- Agents make mistakes, and a check can send work back. Here every check passes.
- More agents use more tokens. This only counts time.
- Two agents can change the same file and get in each other's way.
- Times are your guesses. Try a plan with your slowest task at double the time before you trust a close call.

## Where the idea comes from

- [Towards a science of scaling agent systems](https://arxiv.org/abs/2512.08296) tried 260 set-ups. Several agents did up to 80.8% better than one on work that splits well, and up to 70% worse on work where each step needs the one before it.
- The [critical path method](https://en.wikipedia.org/wiki/Critical_path_method), from the 1950s, is where the longest chain comes from.

## In the folder

- `crew.js` is the tool. It works in the browser, with `require('./crew.js')` and by itself.
- `scene.js` draws the lanes, `page.js` and `page.css` run the page, and the build writes `cover.svg` and `play.svg`.
- The tests are in `tests/projects/how-many-agents.test.mjs`.
