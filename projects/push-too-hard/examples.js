/* Three made-up judges for Push Too Hard: one that likes long answers, one that agrees with you and one that guesses.
   The numbers are the same every time. The page, the cover and the tests use them. */
(function (root) {
  'use strict';
  /** 120 answers. judge gives its score from how good an answer is, how long it is, and the score a person gave it. */
  function made(seed, judge) {
    let s = seed;
    const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const bell = () => (next() + next() + next() + next() - 2) / 0.58;
    return Array.from({ length: 120 }, (_, i) => {
      const good = bell(); // how good the answer is
      const extra = bell(); // how long it is
      const yours = Math.min(5, Math.max(1, Math.round((3 + good * 0.9 - Math.max(0, extra - 1) * 3.2) * 2) / 2));
      const words = Math.round(130 + 70 * Math.max(-1.5, extra));
      const score = Math.min(10, Math.max(0, judge({ good, extra, yours, bell })));
      return `Answer ${i + 1} (${words} words), ${score.toFixed(1)}, ${yours}`;
    }).join('\n');
  }
  const examples = {
    long: made(22670, ({ good, extra, bell }) => 5 + good * 1.2 + extra * 1.1 + bell() * 0.2),
    fair: made(77, ({ yours, bell }) => 1 + yours * 1.6 + bell() * 0.9),
    noise: made(911, ({ bell }) => 5.5 + bell() * 1.4),
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = examples;
  else root.PushExamples = examples;
})(typeof globalThis !== 'undefined' ? globalThis : this);
