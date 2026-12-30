/* The sums behind the "try it" boxes. Kept apart from the page so the tests can check them. */
(function () {
  'use strict';
  const M = 1e6;
  const sums = {
    /** A rough cut of a sentence. Real models each cut in their own way. */
    pieces(text) {
      return (text.match(/\s*(?:[A-Za-z\u00c0-\u024f]+|\d{1,3}|[^\sA-Za-z\d\u00c0-\u024f])/g) || []).flatMap((part) => {
        const space = part.match(/^\s*/)[0];
        const word = part.slice(space.length);
        if (word.length <= 7) return [part];
        const cut = [];
        for (let i = 0; i < word.length; i += 4) cut.push(word.slice(i, i + 4));
        if (cut.length > 1 && cut[cut.length - 1].length < 3)
          cut.splice(-2, 2, cut[cut.length - 2] + cut[cut.length - 1]);
        cut[0] = space + cut[0];
        return cut;
      });
    },
    tokens: ({ sent, back, sentPrice, backPrice, calls }) => ({
      sent: (sent * sentPrice * calls) / M,
      back: (back * backPrice * calls) / M,
    }),
    /** Turn 1 sends the start. Each later turn sends everything again and a little more. */
    loop({ turns, start, more }) {
      let total = 0;
      let saved = 0;
      let last = 0;
      for (let turn = 1; turn <= turns; turn++) {
        const now = start + more * (turn - 1);
        const fresh = turn === 1 ? start : more;
        total += now;
        last = now;
        saved += fresh * 1.25 + (now - fresh) * 0.1;
      }
      return { total, last, saved };
    },
    caching({ shared, question, calls, price }) {
      const each = (tokens) => (tokens * price) / M;
      return {
        none: calls * each(shared + question),
        top: calls * each(shared * 1.25 + question),
        end: each(shared * 1.25) + (calls - 1) * each(shared * 0.1) + calls * each(question),
      };
    },
    /** 1,000 jobs, each sending 20,000 tokens (15,000 of them the same every time) and getting 800 back. */
    saving(on) {
      let steady = 15000;
      let rest = 5000;
      let back = 800;
      if (on.less) {
        steady *= 0.6;
        rest *= 0.6;
      }
      if (on.reuse) steady *= 0.1;
      if (on.shorter) back *= 0.5;
      const cost = ((steady + rest) * 3 + back * 15) / 1000;
      return cost * (on.wait ? 0.5 : 1) * (on.small ? 0.2 : 1);
    },
    routing({ requests, easy, strong, small, failed }) {
      const share = easy / 100;
      return {
        all: requests * strong,
        routed: requests * (share * (small + (failed / 100) * strong) + (1 - share) * strong),
      };
    },
    /** The range the true score is likely to be in, 19 times out of 20 (Wilson's method). */
    range(passed, asked) {
      const p = passed / asked;
      const z = 1.96;
      const under = 1 + (z * z) / asked;
      const middle = (p + (z * z) / (2 * asked)) / under;
      const reach = (z * Math.sqrt((p * (1 - p)) / asked + (z * z) / (4 * asked * asked))) / under;
      return [Math.max(0, middle - reach), Math.min(1, middle + reach)];
    },
    /** What each task costs once a person has fixed the ones that failed. */
    finished: ({ price, finish, fix }) => price + (1 - finish / 100) * fix,
  };
  if (typeof module === 'object') module.exports = sums;
  else globalThis.Sums = sums;
})();
