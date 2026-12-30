/* Draws words as outlines, so a downloaded picture looks the same on any computer.
   The shapes come from letters.js. A page loads letters.js first, then this file, then the drawing that uses it. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const letters = node ? require('./letters.js') : root.Letters;

  const string = (text) => String(text == null ? '' : text);
  const round = (value) => Math.round(value * 10) / 10;

  /** The text without the characters that have no outline. */
  const drawable = (text) => [...string(text)].filter((ch) => letters[ch]).join('');

  /** The characters in a text that have no outline, each once. Spaces of any kind count as a space. */
  const missing = (text) => [...new Set([...string(text).replace(/\s+/g, ' ')].filter((ch) => !letters[ch]))];

  /** How wide a line is, in thousandths of the letter size. */
  const measure = (text) => [...text].reduce((sum, ch) => sum + letters[ch][0], 0);

  /** One line as SVG, starting at x with its feet on y. */
  function write(text, x, y, size) {
    let at = 0;
    let paths = '';
    for (const ch of text) {
      const [width, outline] = letters[ch];
      if (outline) paths += `<path transform="translate(${at})" d="${outline}"/>`;
      at += width;
    }
    return `<g transform="translate(${round(x)} ${round(y)}) scale(${round(size * 10) / 10000})">${paths}</g>`;
  }

  const api = { letters, drawable, missing, measure, write };
  if (node) module.exports = api;
  else root.Lettering = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
