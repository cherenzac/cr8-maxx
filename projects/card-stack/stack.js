/* A pile of cards and the few to look at today. Every call takes a stack and returns a new one,
   so going back is as simple as keeping the old one. Nothing here touches the page or the browser's storage. */
(function (root) {
  'use strict';
  const HAND = 5;
  const EXAMPLES = [
    'Ask the library about the telescope you can borrow',
    'Idea: a picnic where everyone brings one pie',
    'https://www.nps.gov/findapark/',
    'Go slow on the last mile. That is where the view is.',
    'Cornbread in the cast iron pan, with honey and a little salt',
    'Beach list: tide times, two towels, peaches, a book you do not mind getting wet',
    'Learn three constellations before summer',
    'Fix the porch light',
  ];

  const empty = () => ({ next: 1, cards: [], day: '', hand: [], goal: HAND, kept: 0, gone: 0 });
  const pile = (stack) => stack.cards.filter((card) => card.at === 'pile');
  const kept = (stack) => stack.cards.filter((card) => card.at === 'kept');
  const isExample = (stack) => stack.cards.some((card) => card.example);

  /** Pasted text to a list of cards: one for each line, or one for each paragraph. */
  function split(text, by) {
    const parts = String(text == null ? '' : text)
      .replace(/\r\n?/g, '\n')
      .split(by === 'paragraph' ? /\n[^\S\n]*\n+/ : /\n/);
    return parts
      .map((part) =>
        part
          .trim()
          .replace(/^(?:[-*•‣▪]|\d{1,3}[.)])\s+/, '')
          .replace(/^\[[ xX]?\]\s+/, '')
          .trim(),
      )
      .filter((part) => /[^\s\-*•_=.]/.test(part));
  }

  // The same day always gives the same order, and each day mixes old cards with new ones.
  function order(day, id) {
    let h = 2166136261;
    for (const ch of `${day}:${id}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    return (h ^ (h >>> 13)) >>> 0;
  }

  /** Fill today's hand. A new day starts a new hand, and cards from yesterday go back in the pile. */
  function deal(stack, day) {
    const same = stack.day === day;
    const now = same ? { ...stack } : { ...stack, day, hand: [], goal: HAND, kept: 0, gone: 0 };
    const waiting = pile(now);
    const hand = now.hand.filter((id) => waiting.some((card) => card.id === id));
    const room = Math.max(0, now.goal - now.kept - now.gone - hand.length);
    const rest = waiting
      .filter((card) => !hand.includes(card.id))
      .sort((a, b) => order(day, a.id) - order(day, b.id) || a.id - b.id);
    return { ...now, hand: [...hand, ...rest.slice(0, room).map((card) => card.id)] };
  }

  /** Add cards. The examples leave when the first real card comes in. */
  function add(stack, texts, day) {
    const base = isExample(stack) ? { ...empty(), next: stack.next } : stack;
    const have = new Set(base.cards.map((card) => card.text));
    const cards = [...base.cards];
    let next = base.next;
    for (const text of texts)
      if (!have.has(text)) {
        have.add(text);
        cards.push({ id: next++, text, at: 'pile' });
      }
    const added = cards.length - base.cards.length;
    if (!added) return { stack, added, same: texts.length };
    return { stack: deal({ ...base, cards, next }, day), added, same: texts.length - added };
  }

  const examples = (day) => {
    const { stack } = add(empty(), EXAMPLES, day);
    return { ...stack, cards: stack.cards.map((card) => ({ ...card, example: true })) };
  };

  const top = (stack) => stack.cards.find((card) => card.id === stack.hand[0]);

  /** Keep the top card or let it go. A card let go is deleted. */
  function decide(stack, keep) {
    const card = top(stack);
    if (!card) return stack;
    return {
      ...stack,
      hand: stack.hand.slice(1),
      cards: keep
        ? stack.cards.map((c) => (c === card ? { ...c, at: 'kept' } : c))
        : stack.cards.filter((c) => c !== card),
      kept: stack.kept + (keep ? 1 : 0),
      gone: stack.gone + (keep ? 0 : 1),
    };
  }

  const more = (stack, day) => deal({ ...stack, goal: stack.kept + stack.gone + stack.hand.length + HAND }, day);
  const remove = (stack, id) => ({ ...stack, cards: stack.cards.filter((card) => card.id !== id) });
  /** Put every kept card back in the pile and start again with five. */
  const again = (stack, day) => more({ ...stack, cards: stack.cards.map((card) => ({ ...card, at: 'pile' })) }, day);

  /** Cards as text that can be pasted back in as paragraphs. */
  const toText = (cards) => cards.map((card) => card.text.replace(/\n\s*\n+/g, '\n')).join('\n\n') + '\n';

  /** Read a saved stack. Anything damaged is left out, and nothing usable gives null. */
  function load(text) {
    try {
      const raw = JSON.parse(text);
      if (!raw || !Array.isArray(raw.cards)) return null;
      const ids = new Set();
      const cards = raw.cards
        .filter(
          (c) =>
            c &&
            typeof c.text === 'string' &&
            c.text.trim() &&
            Number.isSafeInteger(c.id) &&
            c.id > 0 &&
            !ids.has(c.id) &&
            ids.add(c.id),
        )
        .map((c) => ({
          id: c.id,
          text: c.text,
          at: c.at === 'kept' ? 'kept' : 'pile',
          ...(c.example === true ? { example: true } : {}),
        }));
      const count = (n, or) => (Number.isSafeInteger(n) && n >= 0 ? n : or);
      return {
        next: Math.max(0, ...ids) + 1,
        cards,
        day: typeof raw.day === 'string' ? raw.day : '',
        hand: Array.isArray(raw.hand) ? raw.hand.filter((id) => ids.has(id)) : [],
        goal: count(raw.goal, HAND),
        kept: count(raw.kept, 0),
        gone: count(raw.gone, 0),
      };
    } catch {
      return null;
    }
  }

  /** Cut text into plain parts and web links. Only http and https count as links. */
  function links(text) {
    const parts = [];
    let at = 0;
    for (const found of text.matchAll(/https?:\/\/[^\s<>"]+/gi)) {
      let raw = found[0].replace(/[.,;:!?'’”]+$/, '');
      while (raw.endsWith(')') && raw.split(')').length > raw.split('(').length) raw = raw.slice(0, -1);
      let url;
      try {
        url = new URL(raw);
      } catch {
        continue;
      }
      if (found.index > at) parts.push({ text: text.slice(at, found.index) });
      parts.push({
        text: raw,
        url: url.href,
        site: url.hostname.replace(/^www\./, ''),
        rest: decode(url.pathname + url.search).replace(/\/$/, ''),
      });
      at = found.index + raw.length;
    }
    if (at < text.length) parts.push({ text: text.slice(at) });
    return parts;
  }
  function decode(text) {
    try {
      return decodeURI(text);
    } catch {
      return text;
    }
  }

  const api = {
    HAND,
    EXAMPLES,
    empty,
    pile,
    kept,
    isExample,
    split,
    deal,
    add,
    examples,
    top,
    decide,
    more,
    remove,
    again,
    toText,
    load,
    links,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Stack = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
