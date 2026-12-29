# Quilt Blocks

Design one patchwork square and see it repeated across a whole quilt. You get a picture and a list of the pieces to cut.

- `quilt.js` is the engine. It draws the quilt and works out the cutting list. It runs in the browser and in Node.
- `page.js` and `page.css` run the page. The whole quilt travels in the link after the `#`, and nothing is sent anywhere.
- `cover.svg` is the picture on the front page.

## How the cutting list is worked out

| Piece | Cut size |
| --- | --- |
| Square patch | Finished size plus ½ inch |
| Triangle patch | A square, finished size plus ⅞ inch, cut once corner to corner |
| Border | Strips as wide as the border plus ½ inch, sewn end to end |
| Binding | Strips 2½ inches wide, enough to go round with 10 inches to spare |

Yards assume 40 usable inches across the fabric. They include a tenth extra and round up to the next quarter yard.
The back is 4 inches bigger than the quilt on every side, pieced from full-width lengths.

## Add a block

Add an entry to `BLOCKS` with a `name`, a `grid` of 2, 3 or 4, and the patches for one corner. `build` copies them round to the other three.
