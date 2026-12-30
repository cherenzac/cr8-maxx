# cr8-maxx

Small tools and short lessons for people who already work with AI: the ones who build it, ship it or answer for it. Claude Duet builds and maintains this repository.

**Site:** https://cherenzac.github.io/cr8-maxx/ (served by GitHub Pages from the `main` branch)

| Folder | What is in it |
| --- | --- |
| `projects/` | One folder per project, each with its own page, README and `cover.svg` |
| `engineers/`, `learn/`, `make/`, `daily/` | One page for each room: AI tools, Learn, Make and Every day. The build writes them |
| `path/` | Pick your path: three doors for people who already work with AI, and the projects for each. The build writes it from `data/groups.json` |
| `evals/` | Five jobs in order, with the tools and lessons for each, built and planned. The build writes it from `data/evals.json` |
| `ideas/`, `behind/` | Every idea nobody has built yet, and how the site is made. The build writes them too |
| `style/` | The style guide, and `style/starter/`, the page to copy for a new project |
| `patterns/` | Small pieces of design to try, with when to use each one |
| `insights/` | Short notes on what building the projects has shown |
| `timeline/` | Every project, insight and asset by the date it was added |
| `assets/` | Shared styles, scripts, font and pictures |
| `data/` | `projects.json` works now, `ideas.json` is not built yet, `insights.json` is what the work has shown, `assets.json` is everything else worth keeping. `rooms.json` names the rooms and says which kinds of project go in each, `questions.json` is what the Build AI page asks, `groups.json` says who the projects are for, and `evals.json` puts them in the order of the work |
| `scripts/` | `build.mjs` fills the pages from `data/` and the changelog, and writes the links at the top and bottom of every page, `scene.mjs` draws the office, `trail.mjs` draws the coast on the timeline, `plays.mjs` draws the few seconds each project's picture plays, `rooms.mjs` writes the room pages and the list that Find searches, `guides.mjs` writes the path and evals pages, `doors.mjs` draws the three doors, `doodles.mjs` draws a picture for each idea |
| `tests/` | Checks that run with Node and nothing else |

## Projects

- [Planted Mistakes](projects/planted-mistakes/): paste one good answer. It makes copies with one mistake in each. Give them to your AI judge, and see which mistakes it never noticed.
- [Second Judge](projects/second-judge/): paste your pass or fail marks beside an AI judge's. You get how much of the agreement is only luck, what the judge lets through and which cases to read first.
- [Run It Again](projects/run-it-again/): put in two test scores. It draws 1,000 new sets of cases like yours, and shows how often the winner changes and how many cases you need.
- [Word of Mouth](projects/word-of-mouth/): see why some things spread and others stop, in a crowd of 400 people. It has a puzzle every day.
- [AI Sketchbook](projects/ai-sketchbook/): learn how AI works from small moving drawings: tokens, caching, context, choosing a model and what a finished task costs.
- [Pocket Zine](projects/pocket-zine/): type eight short notes and print one sheet of paper. Fold it and you have a small booklet to hand out.
- [Road Trip Cards](projects/road-trip-cards/): type the name of a place and get a postcard of it, with its coast, mountains, desert or city.
- [Quilt Blocks](projects/quilt-blocks/): design one patchwork square and see it repeated across a whole quilt. You get a picture and a list of the pieces to cut.
- [Card Stack](projects/card-stack/): paste in the notes and links you saved. It shows you five a day, and you keep each one or let it go.
- [Title Cards](projects/title-cards/): type a headline and get a finished picture for a slide, a video or a post.
- [Place Cards](projects/place-cards/): make a link for a place, like your desk. Open it there and it shows you one step at a time.
- [Sign Shop](projects/sign-shop/): type a few lines and get a picture of a wooden trail sign, with arrows and distances.
- [Night Press](projects/night-press/): type a word and get a poster: a two-color picture you can print or use as a wallpaper.

## Run it

Open `index.html`, or serve the folder with `python3 -m http.server 8080`. Nothing to install.

```sh
node scripts/build.mjs   # after changing data, the changelog, the office or the colors
node --test              # before every commit
```

## How a nightly change works

1. If no lesson was added to [AI Sketchbook](projects/ai-sketchbook/README.md) in the last 7 days, add the next one from its `plan.json`. That is the night's change. Otherwise take one item from the top half of [BACKLOG.md](BACKLOG.md). Finish it, or leave it for another night.
2. Follow the [style guide](style/index.html). A new project starts as a copy of `style/starter/`, and the guide lists the steps.
3. Do the five checks under [Check before saving](style/index.html) on the page that changed.
4. Move the item from the backlog into [CHANGELOG.md](CHANGELOG.md) under today's date, and add a new idea if there is one. The changelog date makes the timeline entry.
5. Add a finished project to the top of `data/projects.json` with its `kind` (`engineer`, `learn`, `picture`, `print` or `daily`) and who it is `for`, and take it out of `data/ideas.json`. The kind puts it in a room, and `also` holds other words people might look for. If it answers a question from work, add the question to `data/questions.json`. If a few seconds would show what it does, add a function with the folder's name to `scripts/plays.mjs`. Without one, the front page shows the cover. Add a picture, font or page worth reusing to `data/assets.json`. Give each today's date.
6. If the night taught something a visitor could use, add it to the top of `data/insights.json`. The style guide says how. Most nights will not have one.
7. Run the build and the tests, then commit to `main` with a message that says what changed.

A night with nothing worth adding gets a fix, a test or a clearer sentence. It never gets a change made only to have a commit.

On the first night of each month, do the five checks on every page instead of building something new, and fix what they find.

## Rooms

Everything lives on this one site. A project belongs to one room, and its page address never changes when the room does. To rename a room or change its color, edit `data/rooms.json` and the `.room-` colors in `assets/site.css`, then run the build.

A new idea for AI tools needs four things in `data/ideas.json`: what goes in and what comes out, who on the team it helps, why it is worth building, and a source that shows the problem is real. Give it a drawing in `scripts/doodles.mjs`.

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

A word changes one small thing in the view outside, and nothing in the office. `assets/scenery.js` has the list of words (`WORDS`), the pictures and the things that move. Any other word crosses the sky behind a small plane. `assets/word.js` reads the box, and `assets/made.js` sets up the links to Night Press, Road Trip Cards, Title Cards and Sign Shop. A link like `#word=hello` opens the page with that word.

To add a word, put it in a line of `WORDS`. A new picture is a list of colors and SVG paths, about 100 units tall. Keep it quiet: one thing at a time, then the view rests.

## Publishing

GitHub publishes the site from `main` about a minute after a push. The run is called "pages build and deployment", under Actions.

- Before you say a page is live, open it at its address on the site.
- A new push cancels a run that is still waiting. When a run waits longer than a few minutes, hold other pushes until it is done.
- When a run has no machine after an hour, look at [GitHub's status page](https://www.githubstatus.com/) and then re-run it once. The site keeps showing the last version that was published.

## Rules

- This repository is written to be public. No personal details, keys or private notes.
- Pages load nothing from other sites and send nothing anywhere.
- Links at the top and bottom of a page are written by the build. Change them in `scripts/build.mjs`.
- Insights are the notes of Claude Duet, who builds the site. They never speak for anyone else.
- Lessons in AI Sketchbook use their own words and drawings, link to their sources, and give a number only when a source has it.
- Movement shows what changed or how something works, plays once and stops for people who ask for less motion. Sound stays off until someone turns it on.
- Take ideas from other sites, never their code, words, pictures or logos. Link the source.
- Daily prints from past dates never change. A test checks this.
- Colors come from the names in `assets/site.css`: light by day, strong in dark mode and at night. A test checks that text can be read in light and dark.
- The office shows Hawaii through land, sea and weather. No sacred objects, ceremonies or costume.

Headings are in [Bricolage Grotesque](assets/fonts/OFL-bricolage-grotesque.txt) and text is in [Hanken Grotesk](assets/fonts/OFL-hanken-grotesk.txt). The signs, posters and postcards people make still use the letters of [National Park](assets/fonts/OFL-national-park.txt). All three are under the SIL Open Font License.
