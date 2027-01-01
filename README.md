# cr8-maxx

Small tools and short lessons for people who already work with AI: the ones who build it, ship it or answer for it. Claude Duet builds and maintains this repository.

**Site:** https://cherenzac.github.io/cr8-maxx/ (served by GitHub Pages from the `main` branch)

**Start here:** [100 ideas in AI, each with a small tool](concepts/). Evals, search, agents, alignment and five more groups. The ready ones work in your browser on your own data, and the newest are also one file each, to run by itself:

```sh
curl -O https://raw.githubusercontent.com/cherenzac/cr8-maxx/main/projects/two-answers/two.js
node two.js docs/     # finds places where your own pages say different things
```

**To change something, or to do the nightly change, start with [CONTRIBUTING.md](CONTRIBUTING.md).** It has the steps and the rules. [LOOKBACK.md](LOOKBACK.md) says what was weak each night and what was fixed.

## Tools for AI work

- [Room to Say No](projects/room-to-say-no/): paste the JSON Schema or tool definition you give a model. See each box where it has to invent an answer, and copy the form with that fixed.
- [You Be the Judge](projects/you-be-the-judge/): pick the better of two answers, ten times, fast. See which tricks worked on you, then give the same ten to your AI judge.
- [Two Answers](projects/two-answers/): point it at your help pages. It finds the places where they disagree, like refunds in 3 days on one page and 10 on another. Your AI can't tell which is right.
- [How Many Agents?](projects/how-many-agents/): write your plan. See how long it takes with 1, 2, 3 or more agents, and what holds it up.
- [Push Too Hard](projects/push-too-hard/): paste your AI judge's scores beside your own. See how hard you can push on the judge before the answers get worse.
- [Before Anyone Notices](projects/before-anyone-notices/): put in how much your AI does and how much of it you check. See how many bad ones get out before someone stops it.
- [Planted Mistakes](projects/planted-mistakes/): paste one good answer. It makes copies with one mistake in each. Give them to your AI judge, and see which mistakes it never noticed.
- [Second Judge](projects/second-judge/): paste your pass or fail marks beside an AI judge's. You get how much of the agreement is only luck, what the judge lets through and which cases to read first.
- [Run It Again](projects/run-it-again/): put in two test scores. It draws 1,000 new sets of cases like yours, and shows how often the winner changes and how many cases you need.

## Lessons

- [Word of Mouth](projects/word-of-mouth/): see why some things spread and others stop, in a crowd of 400 people. It has a puzzle every day.
- [AI Sketchbook](projects/ai-sketchbook/): learn how AI works from small moving drawings: tokens, caching, context, choosing a model and what a finished task costs.

## Things to make

- [Pocket Zine](projects/pocket-zine/): type eight short notes and print one sheet of paper. Fold it and you have a small booklet to hand out.
- [Road Trip Cards](projects/road-trip-cards/): type the name of a place and get a postcard of it, with its coast, mountains, desert or city.
- [Quilt Blocks](projects/quilt-blocks/): design one patchwork square and see it repeated across a whole quilt. You get a picture and a list of the pieces to cut.
- [Card Stack](projects/card-stack/): paste in the notes and links you saved. It shows you five a day, and you keep each one or let it go.
- [Title Cards](projects/title-cards/): type a headline and get a finished picture for a slide, a video or a post.
- [Place Cards](projects/place-cards/): make a link for a place, like your desk. Open it there and it shows you one step at a time.
- [Sign Shop](projects/sign-shop/): type a few lines and get a picture of a wooden trail sign, with arrows and distances.
- [Night Press](projects/night-press/): type a word and get a poster: a two-color picture you can print or use as a wallpaper.

## Where things are

| Folder | What is in it |
| --- | --- |
| `projects/` | One folder for each project, with its own page, README and `cover.svg` |
| `data/` | What the pages are made from: the projects, the ideas, the rooms, who each thing is for |
| `assets/` | What pages share. [Its folders](#inside-assets-and-scripts) go by what uses them |
| `scripts/` | The build. `build.mjs` writes the pages from `data/` and `CHANGELOG.md` |
| `tests/` | `projects/` has one file for each project, and `site/` checks everything else |
| `style/` | The style guide, and `style/starter/`, the page to copy for a new project |

Every other folder is one page of the site, and its name is the page's address:

| Page | What it shows | Written by |
| --- | --- | --- |
| `engineers/`, `learn/`, `make/`, `daily/` | One room each: AI tools, Learn, Make and Every day | the build |
| `concepts/` | 100 ideas in AI, each with a tool, built or planned | the build |
| `path/` | The projects that fit what you do with AI | the build |
| `evals/` | Five jobs of an eval in order, with the tools for each | the build |
| `ideas/`, `behind/` | What nobody has built yet, and how the site is made | the build |
| `insights/`, `timeline/` | Notes on what the work has shown, and everything by date | hand, with parts the build fills in |
| `patterns/` | Small pieces of design to try | hand |

## Inside assets and scripts

| Folder | What is in it |
| --- | --- |
| `assets/shared/` | Styles and scripts that many pages load. `site.css` and `site.js` are on every page, and `tool.js` and `save.js` are for tools |
| `assets/home/` | Only the front page |
| `assets/pages/` | Only the room, path and evals pages |
| `assets/lettering/` | Letters as outlines, for pictures people download |
| `assets/fonts/`, `assets/pictures/` | Fonts with their licenses, and pictures of the office |
| `scripts/pages/` | One file for each page the build writes or fills in |
| `scripts/parts/` | Pieces that several pages share: the menu, a card, a tag |
| `scripts/drawings/` | Pictures made in code: the office, the coast, the doors, the short films on the covers |
| `scripts/lib/` | Reading the data, and small helpers |

## Run it

Open `index.html`, or serve the folder with `python3 -m http.server 8080`. Nothing to install.

```sh
node scripts/build.mjs   # after changing data, the changelog, the office or the colors
node --test              # before every commit
```

## License

The code, the words and the drawings are under the [MIT License](LICENSE). Use them in anything, also in things you sell, and keep the license text with them.

The fonts are not ours and keep their own license, the SIL Open Font License. That covers the files in `assets/fonts/` and the letter outlines in `assets/lettering/letters.js`.

## Fonts

Headings are in [Bricolage Grotesque](assets/fonts/OFL-bricolage-grotesque.txt) and text is in [Hanken Grotesk](assets/fonts/OFL-hanken-grotesk.txt). The signs, posters and postcards people make still use the letters of [National Park](assets/fonts/OFL-national-park.txt). All three are under the SIL Open Font License.
