# Road Trip Cards

Type the name of a place and get a postcard of it, 6 by 4 inches. Pick the scenery, the time of day and what is on the road.

- `postcard.js` turns settings into an SVG. The place name seeds the drawing, so the same name always gives the same hills. It draws letters with the outlines in `../sign-shop/letters.js`.
- `page.js` runs the page. The whole card travels in the link after the `#`, and nothing is sent anywhere.
- `cover.svg` is the picture on the front page.

The scenery is invented. It never claims to show the real place.

## Add scenery

Add an entry to `SCENES` with a `name`, the height `top` where the road disappears, and a `draw(rng, c, hour, way)` function.
Return the land behind the road as `back` and what stands in front of it as `front`. Pass every color through `c`, which tints it for the time of day.
