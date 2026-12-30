import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const S = createRequire(import.meta.url)('../../projects/card-stack/stack.js');
const DAY = '2026-12-28';
const texts = Array.from({ length: 23 }, (_, i) => `note ${i + 1}`);
const full = () => S.add(S.empty(), texts, DAY).stack;

test('pasted text becomes cards by line or by paragraph', () => {
  assert.deepEqual(S.split('- one\r\n\r\n* two\n3. three\n[ ] four\n- [x] five\n---\n   \n2026 was good'), [
    'one',
    'two',
    'three',
    'four',
    'five',
    '2026 was good',
  ]);
  assert.deepEqual(S.split('a\nb\n \n\nc', 'paragraph'), ['a\nb', 'c']);
  assert.deepEqual(S.split(null), []);
});

test('five a day, the same five all day and others the next day', () => {
  const stack = full();
  assert.equal(stack.hand.length, 5);
  assert.deepEqual(S.deal(stack, DAY), stack);
  assert.notDeepEqual(S.deal(stack, '2026-12-29').hand, stack.hand);
  let done = stack;
  for (let i = 0; i < 5; i++) done = S.decide(done, i % 2 === 0);
  assert.equal(S.top(S.deal(done, DAY)), undefined, 'no sixth card on the same day');
  assert.deepEqual([done.kept, done.gone, S.kept(done).length, done.cards.length], [3, 2, 3, 21]);
  assert.equal(S.more(done, DAY).hand.length, 5);
  assert.equal(S.deal(done, '2026-12-29').hand.length, 5);
});

test('every card comes up once before the pile is empty', () => {
  const seen = [];
  let stack = full();
  for (let d = 1; S.pile(stack).length; d++) {
    stack = S.deal(stack, `2027-01-${String(d).padStart(2, '0')}`);
    while (S.top(stack)) {
      seen.push(S.top(stack).text);
      stack = S.decide(stack, true);
    }
  }
  assert.deepEqual(seen.sort(), [...texts].sort());
  assert.equal(S.pile(S.again(stack, '2027-02-01')).length, 23);
});

test('a change never alters the stack before it, so undo is exact', () => {
  const stack = full();
  const copy = JSON.stringify(stack);
  S.decide(stack, false);
  S.more(stack, DAY);
  S.again(stack, DAY);
  S.remove(stack, 1);
  S.add(stack, ['new'], DAY);
  assert.equal(JSON.stringify(stack), copy);
});

test('examples leave when a real card arrives, and stay when nothing new does', () => {
  const { stack } = S.add(S.examples(DAY), ['mine', 'mine'], DAY);
  assert.deepEqual(
    stack.cards.map((c) => c.text),
    ['mine'],
  );
  assert.deepEqual([S.isExample(stack), stack.hand.length], [false, 1]);
  assert.deepEqual(S.add(stack, ['mine'], DAY), { stack, added: 0, same: 1 });
});

test('a saved stack loads as it was, and damage does not break it', () => {
  const stack = S.decide(full(), true);
  assert.deepEqual(S.load(JSON.stringify(stack)), stack);
  for (const bad of [null, '', '{', '[]', '{"cards":3}']) assert.equal(S.load(bad), null);
  const odd = S.load('{"cards":[{"id":1,"text":"ok"},{"id":1,"text":"twin"},{"id":2},null],"hand":[1,9],"goal":-1}');
  assert.deepEqual([odd.cards.length, odd.hand, odd.goal, odd.next], [1, [1], 5, 2]);
});

test('the download can be pasted back in', () => {
  const { stack } = S.add(S.empty(), ['one', 'two\nlines', 'https://example.com/a'], DAY);
  assert.deepEqual(
    S.split(S.toText(stack.cards), 'paragraph'),
    stack.cards.map((c) => c.text),
  );
});

test('only web links become links, without the punctuation after them', () => {
  assert.deepEqual(
    S.links('see https://www.example.com/a_(b). ok').map((p) => p.url || p.text),
    ['see ', 'https://www.example.com/a_(b)', '. ok'],
  );
  assert.equal(S.links('(https://example.com/a)')[1].url, 'https://example.com/a');
  assert.ok(S.links('javascript:alert(1) data:text/html,x ftp://a.b').every((p) => !p.url));
  assert.equal(S.links('https://example.com/%E0%A4%A')[0].site, 'example.com');
});
