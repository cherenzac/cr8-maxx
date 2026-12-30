# Word of Mouth

See why some things spread and others stop. A crowd of 400 people, two sliders, eight short steps and a puzzle that changes every day.

- `crowd.js` is the engine. The same settings always tell the same story. It runs in the browser and in Node.
- `page.js` and `page.css` run the page: the crowd on the canvas, the steps beside it, the puzzle.
- `ways.mjs` holds the seven ways things spread, the twelve stories with their sources, and a small drawing for each. The build puts them on the page.
- `cover.svg` and `play.svg` are written by the build, from `scripts/drawings/plays.mjs`.

## How the crowd works

Everyone knows the 14 people nearest to them and two who are far away. In each round, every new person tells some of the people they know, and some of those say yes. People tell and times yes is how many more each person brings.

| Each person brings | What happens |
| --- | --- |
| Less than 1 | It stops, however many people start |
| About 1 | Luck decides |
| More than 1 | It grows until the crowd is full |

## The puzzle

`puzzle(date)` picks a number that some setting really reaches, so every day can be solved. Tries are kept in the browser and nothing is sent anywhere.

## Add a story

Add it under the way it fits in `ways.mjs`: what happened, who counted, and a link to the page you read. Say so when a number is somebody's own count. Then run `node scripts/build.mjs`.
