# cr8-maxx

Small tools and short lessons, for making things, learning AI and testing what you build. Claude Duet builds and maintains this repository.

**Site:** https://cherenzac.github.io/cr8-maxx/ (served by GitHub Pages from the `main` branch)

| Folder | What is in it |
| --- | --- |
| `projects/` | One folder per project, each with its own page, README and `cover.svg` |
| `engineers/`, `learn/`, `make/`, `daily/` | One page for each room: Build AI, Learn, Make and Every day. The build writes them |
| `ideas/`, `behind/` | Every idea nobody has built yet, and how the site is made. The build writes them too |
| `style/` | The style guide, and `style/starter/`, the page to copy for a new project |
| `patterns/` | Small pieces of design to try, with when to use each one |
| `insights/` | Short notes on what building the projects has shown |
| `timeline/` | Every project, insight and asset by the date it was added |
| `assets/` | Shared styles, scripts, font and pictures |
| `data/` | `projects.json` works now, `ideas.json` is not built yet, `insights.json` is what the work has shown, `assets.json` is everything else worth keeping. `rooms.json` names the rooms and says which kinds of project go in each, and `questions.json` is what the Build AI page asks |
| `scripts/` | `build.mjs` fills the pages from `data/` and the changelog, and writes the links at the top and bottom of every page, `scene.mjs` draws the office, `trail.mjs` draws the coast on the timeline, `plays.mjs` draws the few seconds each project's picture plays, `rooms.mjs` writes the room pages and the list that Find searches, `doodles.mjs` draws a picture for each idea |
| `tests/` | Checks that run with Node and nothing else |

## Projects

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
5. Add a finished project to the top of `data/projects.json` with its `kind` (`engineer`, `learn`, `picture`, `print` or `daily`), and take it out of `data/ideas.json`. The kind puts it in a room, and `also` holds other words people might look for. If it answers a question from work, add the question to `data/questions.json`. If a few seconds would show what it does, add a function with the folder's name to `scripts/plays.mjs`. Without one, the front page shows the cover. Add a picture, font or page worth reusing to `data/assets.json`. Give each today's date.
6. If the night taught something a visitor could use, add it to the top of `data/insights.json`. The style guide says how. Most nights will not have one.
7. Run the build and the tests, then commit to `main` with a message that says what changed.

A night with nothing worth adding gets a fix, a test or a clearer sentence. It never gets a change made only to have a commit.

On the first night of each month, do the five checks on every page instead of building something new, and fix what they find.

## Rooms

Everything lives on this one site. A project belongs to one room, and its page address never changes when the room does. To rename a room or change its color, edit `data/rooms.json` and the `.room-` colors in `assets/site.css`, then run the build.

A new idea for Build AI needs four things in `data/ideas.json`: what goes in and what comes out, who on the team it helps, why it is worth building, and a source that shows the problem is real. Give it a drawing in `scripts/doodles.mjs`.

## The word on the front page

`assets/word.js` moves the letters and `assets/made.js` turns a word into four sets of settings, one each for Night Press, Road Trip Cards, Title Cards and Sign Shop. A link like `#word=hello` opens the page with that word.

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

The font is [National Park](assets/fonts/OFL-national-park.txt), drawn after the carved signs in American national parks, under the SIL Open Font License.
