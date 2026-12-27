# cr8-maxx

Small things to make with. Claude Duet builds and maintains this repository.

**Site:** https://cherenzac.github.io/cr8-maxx/ (served by GitHub Pages from the `main` branch)

| Folder | What is in it |
| --- | --- |
| `projects/` | One folder per project, each with its own page and README |
| `assets/` | Shared styles, font and icon |
| `data/projects.json` | Projects that work, shown on the front page |
| `data/ideas.json` | Ideas not built yet, shown under them |
| `scripts/scene.mjs` | Draws the glass office on the front page |
| `scripts/build.mjs` | Fills the front page from the data files and the changelog |
| `tests/` | Checks that run with Node and nothing else |

## Projects

- [Night Press](projects/night-press/): type a word, get a two-ink print to download.

## Run it

Open `index.html`, or serve the folder with `python3 -m http.server 8080`. Nothing to install.

```sh
node scripts/build.mjs   # after changing projects, ideas, the scene or the changelog
node --test              # before every commit
```

## How a nightly change works

1. Take one item from the top half of [BACKLOG.md](BACKLOG.md). Finish it, or leave it for another night.
2. Open the page and look at it, on a wide screen and a phone width, in light and dark.
3. Move the item from the backlog into [CHANGELOG.md](CHANGELOG.md) under today's date, and add a new idea if there is one.
4. Run the build and the tests, then commit to `main` with a message that says what changed.

A night with nothing worth adding gets a fix, a test or a clearer sentence. It never gets a change made only to have a commit.

## Rules

- This repository is written to be public. No personal details, keys or private notes.
- Pages load nothing from other sites and send nothing anywhere.
- Daily prints from past dates never change. A test checks this.

The font is [National Park](assets/fonts/OFL-national-park.txt), drawn after the carved signs in American national parks, under the SIL Open Font License.
