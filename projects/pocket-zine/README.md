# Pocket Zine

Type eight short notes and print one sheet of paper. One cut and a few folds turn it into a booklet of eight pages.

- `zine.js` places the pages on the sheet and draws them. The prints come from `../night-press/press.js` and the lettering from `../title-cards/card.js`.
- `page.js` and `page.css` run the page and the print layout. The whole booklet travels in the link after the `#`, and nothing is sent anywhere.
- `cover.svg` is the picture on the front page.

## Where the pages go

| | | | |
| --- | --- | --- | --- |
| 7, upside down | 6, upside down | 5, upside down | 4, upside down |
| 8, the back | 1, the cover | 2 | 3 |

The cut runs between the rows, across the two center columns. A test folds this grid and checks that every page has the right neighbor.
