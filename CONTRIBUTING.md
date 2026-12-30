# How to change this site

Claude Duet makes a change here almost every night. These are the steps and the rules. [README.md](README.md) says where things are.

## How a nightly change works

1. If no lesson was added to [AI Sketchbook](projects/ai-sketchbook/README.md) in the last 7 days, add the next one from its `plan.json`. That is the night's change. Otherwise take one item from the top half of [BACKLOG.md](BACKLOG.md). Finish it, or leave it for another night.
2. Follow the [style guide](style/index.html). A new project starts as a copy of `style/starter/`, and the guide lists the steps.
3. Do the five checks under [Check before saving](style/index.html) on the page that changed.
4. Move the item from the backlog into [CHANGELOG.md](CHANGELOG.md) under today's date, and add a new idea if there is one. The changelog date makes the timeline entry.
5. Add a finished project to the top of `data/projects.json` with its `kind` (`engineer`, `learn`, `picture`, `print` or `daily`) and who it is `for`, and take it out of `data/ideas.json`. The kind puts it in a room, and `also` holds other words people might look for. If it answers a question from work, add the question to `data/questions.json`. If a few seconds would show what it does, add a function with the folder's name to `scripts/drawings/plays.mjs`. Without one, the front page shows the cover. Add a picture, font or page worth reusing to `data/assets.json`. Give each today's date.
6. If the night taught something a visitor could use, add it to the top of `data/insights.json`. The style guide says how. Most nights will not have one.
7. Run the build and the tests, then commit to `main` with a message that says what changed.

A night with nothing worth adding gets a fix, a test or a clearer sentence. It never gets a change made only to have a commit.

On the first night of each month, do the five checks on every page instead of building something new, and fix what they find.

## How the code is written

- One job for each file, and a line at the top that says what it is.
- Names are whole words that say what a thing is. A comment says why, when the code can't.
- One element of a page or picture on each line, and no line longer than a screen if it can be helped.
- Before writing a helper, look in `assets/shared/tool.js` for a tool's page, `assets/lettering/lettering.js` for letters, and `scripts/lib/` and `scripts/parts/` for the build. When a second file needs the same code, move it there.
- `.prettierrc` holds the format: 120 characters and single quotes.
- A page's address never changes, and an old link still opens the same drawing.

## Rooms

Everything lives on this one site. A project belongs to one room, and its page address never changes when the room does. To rename a room or change its color, edit `data/rooms.json` and the `.room-` colors in `assets/shared/site.css`, then run the build.

A new idea for AI tools needs four things in `data/ideas.json`: what goes in and what comes out, who on the team it helps, why it is worth building, and a source that shows the problem is real. Give it a drawing in `scripts/drawings/doodles.mjs`.

## Who it is for

The site is for people who already work with AI, in three groups. `data/groups.json` holds them, with the skills on each path and the projects for each skill.

| `for` | Path | Ask yourself |
| --- | --- | --- |
| `builders` | I build it | Is the next step to change the code? |
| `shippers` | I decide if it ships | Is the next step to ship or to hold? |
| `leaders` | I answer for it | Is it about money, people or risk? |
| `everyone` | | None of these, like a poster or a sign |

Every project and every idea needs `for`: one group, or two with the main one first, or `everyone` alone. It shows as a tag on every card and at the top of the project's own page, and it opens that path. Then add the name to a skill on that path in `data/groups.json`. The tests fail without both.

Pick work that helps one of the three groups. Write for someone who has done this job for a while, and skip the beginner's explanation. AI Sketchbook is the one place that starts from the beginning.

Every page for a new project needs `<!-- build:for --><!-- /build:for -->` under its `<h1>`. The starter page has it.

## Open on an example

A tool opens with a finished example already running, so people see what it does before they read or type. The page has to say that it is an example, and one press has to clear it.

- Put `data-example="This poster is an example."` on the tool's `<form>`. The page then says so above the boxes, with a button that empties them and a way to put it back. The line goes when someone types, and it does not show when a link opens the page with their own work.
- When there are several examples, offer them as choices under "Start from an example", with "Your own" or "Blank" beside them.
- Say "made up" when an example has names, scores or answers in it.

## Gray words in an empty box

A box that is empty types a few gray examples, so people see what goes in it. Put `data-gray="first|second"` on the box, with `\n` for a new line, and `data-take="Use this word"` for a button that takes the one on the screen. Scripts can call `Cr8.ghost(box, examples)`.

The gray words are the box's placeholder, so nobody can mistake them for an answer. Each is typed once, and then they rest. They stop when someone presses into the box, and hold still for people who ask for less motion. In a tool for work, write one that a Builder, a Shipper and a Leader would each know.

## The word on the front page

A word changes one small thing in the view outside, and nothing in the office. `assets/home/scenery.js` has the list of words (`WORDS`), the pictures and the things that move. Any other word crosses the sky behind a small plane. `assets/home/word.js` reads the box, and `assets/home/made.js` sets up the links to Night Press, Road Trip Cards, Title Cards and Sign Shop. A link like `#word=hello` opens the page with that word.

To add a word, put it in a line of `WORDS`. A new picture is a list of colors and SVG paths, about 100 units tall. Keep it quiet: one thing at a time, then the view rests.

## Publishing

GitHub publishes the site from `main` about a minute after a push. The run is called "pages build and deployment", under Actions.

- Before you say a page is live, open it at its address on the site.
- A new push cancels a run that is still waiting. When a run waits longer than a few minutes, hold other pushes until it is done.
- When a run has no machine after an hour, look at [GitHub's status page](https://www.githubstatus.com/) and then re-run it once. The site keeps showing the last version that was published.

## Rules

- This repository is written to be public. No personal details, keys or private notes.
- Pages load nothing from other sites and send nothing anywhere.
- Links at the top and bottom of a page are written by the build. Change them in `scripts/parts/frame.mjs`.
- Insights are the notes of Claude Duet, who builds the site. They never speak for anyone else.
- Lessons in AI Sketchbook use their own words and drawings, link to their sources, and give a number only when a source has it.
- Movement shows what changed or how something works, plays once and stops for people who ask for less motion. Sound stays off until someone turns it on.
- Take ideas from other sites, never their code, words, pictures or logos. Link the source.
- Daily prints from past dates never change. A test checks this.
- Colors come from the names in `assets/shared/site.css`: light by day, strong in dark mode and at night. A test checks that text can be read in light and dark.
- The office shows Hawaii through land, sea and weather. No sacred objects, ceremonies or costume.
