/* The page: your pages in the boxes, a signpost for the finding you look at, and every finding below. */
(function () {
  'use strict';
  const T = globalThis.Two;
  const S = globalThis.TwoScene;
  const { calm, play } = globalThis.Cr8;
  const { $, make, say, copy, start } = globalThis.Tool;
  const form = $('controls');
  // Two pages of a made-up shop.
  const EXAMPLE = [
    `# Help center

Refunds take 10 days. You can send an item back within two weeks.
Our store is open on Sundays from 9 am to 5 pm.
Orders over $50 ship free. Express shipping costs $12.
Gift cards can be returned.
Every plan includes 3 seats.`,
    `# Answers for the support team

- Refunds take 3 days.
- You can send an item back within 14 days.
- The store is closed on Sundays.
- Orders over $35 ship free.
- Express shipping costs $12 and arrives the next day.
- Gift cards cannot be returned.
- Every plan includes 5 seats.`,
  ];
  const PAGE_SIZE = 12;

  let files = null; // [{ name, text }] when someone chose files, and nothing when the boxes are in use
  let found = { statements: 0, groups: [] };
  let at = 0; // the finding in the picture
  let many = PAGE_SIZE;

  const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const pen = document.createElement('canvas').getContext('2d');
  /** The largest size at which the words fit on a board, and the words. */
  function fit(text) {
    const words = /^no "not"/.test(text)
      ? 'yes'
      : /^(not|no|never|none|cannot|nor|nothing|nobody|neither|without|\w+n't)$/i.test(text)
        ? 'no'
        : text;
    for (let size = 84; size >= 34; size -= 5) {
      pen.font = `750 ${size}px "Bricolage Grotesque", sans-serif`;
      if (pen.measureText(words).width < 350) return [words, size];
    }
    return [`${words.slice(0, 18).trim()}...`, 34];
  }
  const write = (text, x, y, size, fill) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle">${escape(text)}</text>`;

  // ---- the picture ----
  function draw(animate) {
    const group = found.groups[at];
    const answers = group ? group.answers.slice(0, 4) : [];
    const boards = answers.map(
      (answer, i) => `<g class="board">${S.board(i, answers.length, ...fit(answer), write)}</g>`,
    );
    $('sheet').innerHTML =
      `<svg viewBox="0 0 ${S.W} ${S.H}" role="img" aria-label="${group ? `A signpost with ${answers.length} boards: ${escape(answers.join(', '))}` : 'A signpost with no boards'}">` +
      S.sky +
      S.post +
      boards.reverse().join('') +
      `<g transform="translate(250 716) scale(1.5)">${S.bird}</g></svg>`;
    if (!animate || calm.matches) return;
    $('sheet')
      .querySelectorAll('.board')
      .forEach((el, i) => {
        el.animate(
          [
            { transform: 'rotate(-38deg)', opacity: 0 },
            { transform: 'rotate(7deg)', opacity: 1, offset: 0.55 },
            { transform: 'rotate(-3deg)', offset: 0.8 },
            { transform: 'none' },
          ],
          { duration: 760, delay: i * 130, easing: 'ease-out', fill: 'backwards' },
        );
        el.style.transformOrigin = '602px 300px';
      });
    if (group) play('tap');
  }

  // ---- the words ----
  const count = (n, one, more = `${one}s`) => `${n.toLocaleString('en-US')} ${n === 1 ? one : more}`;
  function words() {
    const sure = found.groups.filter((g) => g.sure);
    const { length } = found.groups;
    $('answer').textContent = !found.statements
      ? 'Paste two pages to compare them.'
      : sure.length
        ? `Your pages disagree in ${count(sure.length, 'place')}.`
        : length
          ? `Nothing certain. ${count(length, 'pair')} to look at.`
          : 'No disagreement found.';
    $('about').textContent = !found.statements
      ? ''
      : `Read ${count(found.statements, 'sentence')}${files ? ` in ${count(files.length, 'file')}` : ''}. ${
          length
            ? "The parts that can't both be true are marked."
            : 'It only sees the same thing said in nearly the same words, so this does not prove that your pages agree.'
        }`;
    $('found').hidden = !found.statements;
  }

  const UNSURE = 'These may be about two different things. You decide.';
  function finding(group, i) {
    const list = make('ul');
    for (const { page, line, text, marks } of group.places.slice(0, 6)) {
      const quote = make('p');
      let from = 0;
      for (const [a, b] of marks) {
        quote.append(text.slice(from, a), make('mark', { textContent: text.slice(a, b) }));
        from = b;
      }
      quote.append(text.slice(from));
      list.append(make('li', {}, quote, make('small', { textContent: `${page}, line ${line}` })));
    }
    if (group.places.length > 6)
      list.append(make('li', {}, make('small', { textContent: `and ${group.places.length - 6} more` })));
    const button = make('button', { type: 'button', textContent: 'Show on the signpost' });
    button.addEventListener('click', () => {
      at = i;
      draw(true);
      $('sheet').scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    });
    const inside = [list, button];
    if (!group.sure) inside.unshift(make('p', { className: 'soft', textContent: UNSURE }));
    return make('li', { className: group.sure ? 'finding' : 'finding maybe' }, ...inside);
  }
  function listing() {
    $('findings').replaceChildren(...found.groups.slice(0, many).map(finding));
    $('more').hidden = found.groups.length <= many;
  }

  // ---- reading ----
  const boxes = () => [form.elements.one, form.elements.two];
  function update(animate = true) {
    const pages = files || boxes().map((box, i) => ({ name: ['Page one', 'Page two'][i], text: box.value }));
    found = T.look(pages.filter((page) => page.text.trim()));
    at = 0;
    many = PAGE_SIZE;
    words();
    listing();
    draw(animate);
  }
  let wait = 0;
  function change({ target }) {
    if (target.type === 'file') return;
    files = null;
    $('chosen').textContent = '';
    clearTimeout(wait);
    wait = setTimeout(update, 400);
  }
  async function choose(chosen) {
    const TEXT = /\.(md|mdx|markdown|txt|rst|html?)$/i;
    const list = [...chosen].filter((file) => TEXT.test(file.name) && file.size < 2e6).slice(0, 500);
    if (!list.length) {
      say('Choose .md, .txt or .html files.');
      return;
    }
    files = await Promise.all(
      list.map(async (file) => ({ name: file.webkitRelativePath || file.name, text: await file.text() })),
    );
    document.querySelector('.sample')?.setAttribute('hidden', '');
    $('chosen').textContent =
      `Reading ${count(files.length, 'file')}.${list.length < chosen.length ? ` Left out ${chosen.length - list.length}.` : ''}`;
    say('');
    update();
  }
  $('files').addEventListener('change', (event) => choose(event.target.files));
  $('open-files').addEventListener('click', () => $('files').click());
  $('more').addEventListener('click', () => {
    many += 50;
    listing();
  });
  addEventListener('dragover', (event) => event.preventDefault());
  addEventListener('drop', (event) => {
    if (!event.dataTransfer.files.length) return;
    event.preventDefault();
    choose(event.dataTransfer.files);
  });
  $('note').addEventListener('click', () => {
    if (!found.groups.length) return say('There is nothing to copy yet.');
    const text = found.groups.map(
      (g) =>
        `${g.sure ? 'Disagree' : 'Maybe'}: ${g.answers.join(' or ')}\n${g.places
          .slice(0, 6)
          .map((p) => `- ${p.page}, line ${p.line}: ${p.text}`)
          .join('\n')}`,
    );
    return copy(text.join('\n\n'), 'List copied.', 'Copying is blocked here.');
  });
  function open() {
    boxes().forEach((box, i) => (box.value = EXAMPLE[i]));
    update();
  }
  // Pages stay in the browser. Nothing from them goes in the address.
  start({ open, change, link: () => location.pathname });
  document.fonts.ready.then(() => draw(false));
})();
