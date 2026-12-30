/* Place Cards: a card is a place, some quiet minutes and a short list of steps.
   The whole card travels in the link. Runs in the browser and in Node. */
(function (root) {
  'use strict';
  const MOST = 12;
  const LONGEST = 90;
  const QUIET = [0, 1, 3, 5, 10];

  const tidy = (text, most) =>
    String(text == null ? '' : text)
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, most);
  function clean(raw) {
    const s = raw || {};
    const quiet = Number(s.quiet);
    const steps = (Array.isArray(s.steps) ? s.steps : String(s.steps == null ? '' : s.steps).split('\n'))
      .map((step) => tidy(String(step).replace(/^\s*(?:[-*•]|\d+[.)])\s+/, ''), LONGEST))
      .filter(Boolean)
      .slice(0, MOST);
    return { place: tidy(s.place, 30), quiet: QUIET.includes(quiet) ? quiet : 0, steps };
  }
  const toHash = (raw, start) => {
    const s = clean(raw);
    return (
      '#' +
      [
        start ? 'start=1' : '',
        `place=${encodeURIComponent(s.place)}`,
        `quiet=${s.quiet}`,
        ...s.steps.map((step) => `step=${encodeURIComponent(step)}`),
      ]
        .filter(Boolean)
        .join('&')
    );
  };
  const fromHash = (text) => {
    const q = new URLSearchParams(String(text).replace(/^#/, ''));
    return {
      start: q.get('start') === '1',
      card: clean({ place: q.get('place'), quiet: q.get('quiet'), steps: q.getAll('step') }),
    };
  };
  /** How far along a card is, from 0 to 1. The quiet minutes count as the first part. */
  function progress(card, { quietDone = 0, stepsDone = 0 }) {
    const parts = card.steps.length + (card.quiet ? 1 : 0);
    return parts ? Math.min(1, ((card.quiet ? Math.min(1, quietDone) : 0) + stepsDone) / parts) : 0;
  }
  const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

  const api = { MOST, LONGEST, QUIET, clean, toHash, fromHash, progress, clock };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PlaceCards = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
