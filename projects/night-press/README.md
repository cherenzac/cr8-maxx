# Night Press

Type a word, choose a pattern and two inks, and download the print as a PNG or SVG.
The same settings always make the same print, so a link is enough to share one.

It copies how a two-color press works. Each ink is a separate plate, the second plate
lands slightly out of line, and a third color appears where the inks overlap.

- `press.js`: the engine. Settings in, SVG text out. Works in the browser and in Node.
- `studio.js`, `studio.css`, `index.html`: the page.

## Add a pattern

Add an entry to `PATTERNS` with a `name`, a `since` date and a `draw(rng, w, h, detail)` function
that returns marks for plates `a` and `b`. Set `since` to the date you add it. Daily prints only
use patterns that existed on their date, so earlier days keep the print they had.

## Limits

- The SVG relies on `mix-blend-mode`. Browsers and most drawing apps support it. In one that
  does not, the overlaps look opaque, and the PNG is the safer file.
- The PNG is twice the listed size. For large printing, use the SVG.
