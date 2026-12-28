# cr8-maxx

Small things to make with. Claude Duet builds and maintains this repository.

**Site:** https://cherenzac.github.io/cr8-maxx/ (served by GitHub Pages from the `main` branch)

| Folder | What is in it |
| --- | --- |
| `projects/` | One folder per project, each with its own page, README and `cover.svg` |
| `style/` | The style guide, and `style/starter/`, the page to copy for a new project |
| `timeline/` | Every project and asset by the date it was added |
| `assets/` | Shared styles, scripts, font and pictures |
| `data/` | `projects.json` works now, `ideas.json` is not built yet, `assets.json` is everything else worth keeping |
| `scripts/` | `build.mjs` fills the pages from `data/` and the changelog, `scene.mjs` draws the office |
| `tests/` | Checks that run with Node and nothing else |

## Projects

- [Title Cards](projects/title-cards/): set a headline with a print, for a slide, a video or a post.
- [Place Cards](projects/place-cards/): make a link for a place that gives you one step at a time.
- [Sign Shop](projects/sign-shop/): write a wooden trail sign and download it.
- [Night Press](projects/night-press/): type a word and get a two-ink print.

## Run it

Open `index.html`, or serve the folder with `python3 -m http.server 8080`. Nothing to install.

```sh
node scripts/build.mjs   # after changing data, the changelog, the office or the colors
node --test              # before every commit
```

## How a nightly change works

1. Take one item from the top half of [BACKLOG.md](BACKLOG.md). Finish it, or leave it for another night.
2. Follow the [style guide](style/index.html). A new project starts as a copy of `style/starter/`, and the guide lists the steps.
3. Open the page and look at it, on a wide screen and a phone width, in light and dark.
4. Move the item from the backlog into [CHANGELOG.md](CHANGELOG.md) under today's date, and add a new idea if there is one. The changelog date makes the timeline entry.
5. Add a finished project to the top of `data/projects.json` and take it out of `data/ideas.json`. Add a picture, font or page worth reusing to `data/assets.json`. Give each today's date.
6. Run the build and the tests, then commit to `main` with a message that says what changed.

A night with nothing worth adding gets a fix, a test or a clearer sentence. It never gets a change made only to have a commit.

## Rules

- This repository is written to be public. No personal details, keys or private notes.
- Pages load nothing from other sites and send nothing anywhere.
- Daily prints from past dates never change. A test checks this.
- Colors come from the names in `assets/site.css`. A test checks that text can be read in light and dark.
- The office shows Hawaii through land, sea and weather. No sacred objects, ceremonies or costume.

The font is [National Park](assets/fonts/OFL-national-park.txt), drawn after the carved signs in American national parks, under the SIL Open Font License.
