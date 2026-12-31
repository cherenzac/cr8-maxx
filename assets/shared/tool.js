/* Shared by every tool that has a form of settings and shows what they make. The page's address keeps the settings,
   so a link opens the same thing. style/starter/ is the smallest page that uses it.

   The page needs <form id="controls"> and <p id="said">. Load save.js first when it has a Copy link button. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);

  /** A new element: make('b', { textContent: 'Hello' }), with anything to put inside it after that. */
  function make(tag, props = {}, ...inside) {
    const element = Object.assign(document.createElement(tag), props);
    element.append(...inside);
    return element;
  }

  /** Tells the person what just happened, under the buttons. */
  const say = (text) => {
    $('said').textContent = text;
  };

  /** One choice in a row where only one can be picked. chip is a small picture before the words. */
  function choice(box, name, value, words, chip) {
    const text = make('span', {}, ...(chip ? [chip] : []), words);
    const label = make('label', {}, make('input', { type: 'radio', name, value }), text);
    $(box).append(label);
    return label;
  }

  /** A small patch of color for a choice. background is any CSS background. */
  function chip(background) {
    const patch = make('i');
    patch.style.background = background;
    return patch;
  }
  /** A patch in the two inks of a Night Press print. */
  const inkChip = (inks) => chip(`linear-gradient(90deg, ${inks.a} 50%, ${inks.b} 50%)`);

  /** A choice for each entry of a table like { redwood: { name: 'Redwood' } }. draw(entry) makes its chip. */
  function choices(name, table, { box = name, draw } = {}) {
    for (const [key, entry] of Object.entries(table)) choice(box, name, key, entry.name, draw && draw(entry));
  }

  /** Says under the form which characters the lettering cannot draw. thing is "card" or "booklet". */
  function sayMissing(characters, thing) {
    const them = characters.length === 1 ? 'it' : 'them';
    $('left').textContent = characters.length
      ? `The lettering has no ${characters.join(' ')}, so the ${thing} leaves ${them} out.`
      : '';
  }

  /** Words as part of a file name: "Low Tide!" gives "low-tide". */
  const fileName = (words, otherwise, most = Infinity) =>
    words
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, most)
      .replace(/^-|-$/g, '') || otherwise;

  /**
   * Connects the page. Call it last.
   *   open()          reads the address and fills the form. It runs now, and again when the address changes
   *   change(event)   draws again after someone changes a setting
   *   link()          the settings as the end of an address, such as "#place=Big+Sur"
   * It returns keep(), which puts the settings in the address.
   */
  function start({ open, change, link }) {
    const keep = () => history.replaceState(null, '', link());
    if (change) {
      $('controls').addEventListener('input', (event) => {
        change(event);
        keep();
      });
    }
    $('controls').addEventListener('submit', (event) => event.preventDefault());
    addEventListener('hashchange', open);
    open();
    return keep;
  }

  /** Copies a text, says so, and puts a tick on the button. otherwise is what to say when the browser forbids it. */
  async function copy(text, done, otherwise) {
    try {
      await navigator.clipboard.writeText(text);
      say(done);
      if (globalThis.Cr8) Cr8.done();
    } catch {
      say(otherwise);
    }
  }
  // <button data-copy="id"> copies the text of that element, such as a command to run.
  document.querySelectorAll('[data-copy]').forEach((button) =>
    button.addEventListener('click', () =>
      copy($(button.dataset.copy).textContent, 'Copied.', 'Copying is blocked here. Select the text instead.'),
    ),
  );

  globalThis.Tool = { $, make, say, choice, choices, chip, inkChip, sayMissing, fileName, copy, start };
})();
