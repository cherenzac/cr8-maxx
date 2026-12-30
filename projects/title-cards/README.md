# Title Cards

Set a headline, and a small line if you want one, with a Night Press print. Pick a size, a layout, the pattern and the inks, then download a PNG or an SVG.

- `card.js` turns settings into an SVG. It breaks the headline into even lines and finds the largest letters that fit. It draws with `../night-press/press.js` and the letter outlines in `../../assets/lettering/`.
- `desk.js` runs the page. The whole card travels in the link after the `#`, and nothing is sent anywhere.
- Night Press opens its posters here. `fromPrint` in `card.js` turns a poster's settings into a card with the same print.
- `cover.svg` is the picture on the front page.

| Size | Pixels |
| --- | --- |
| Slide or video | 1920 by 1080 |
| Square post | 1080 by 1080 |
| Tall video | 1080 by 1920 |
| Link picture | 1200 by 630 |

The letters cover English and most Western European languages. The page says which characters it had to leave out.
