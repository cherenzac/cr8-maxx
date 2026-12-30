import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { contrast } from '../../scripts/lib/colors.mjs';
const cards = createRequire(import.meta.url)('../../projects/road-trip-cards/postcard.js');
const CARD = {
  place: 'Lake & Pine #2',
  above: 'Hello from',
  below: 'See you soon!',
  look: 'view',
  scene: 'lake',
  hour: 'night',
  car: 'pickup',
  turn: 7,
};

test('every scene, hour, style and vehicle draws, with sound numbers', () => {
  for (const scene of Object.keys(cards.SCENES))
    for (const hour of Object.keys(cards.HOURS))
      for (const look of Object.keys(cards.LOOKS))
        for (const car of Object.keys(cards.CARS))
          for (const turn of [0, 1, 2]) {
            assert.doesNotMatch(
              cards.render({ place: 'Tide Pools', scene, hour, look, car, turn }),
              /NaN|undefined|Infinity/,
              [scene, hour, look, car, turn].join(' '),
            );
          }
});

test('a place always gets the same view, and another place or turn gets another', () => {
  assert.equal(cards.render(CARD), cards.render({ ...CARD }));
  assert.notEqual(cards.render(CARD), cards.render({ ...CARD, turn: 8 }));
  assert.notEqual(cards.render({ ...CARD, place: 'A', above: '' }), cards.render({ ...CARD, place: 'B', above: '' }));
});

test('a link carries the whole card, with an empty line kept empty', () => {
  assert.deepEqual(cards.fromHash(cards.toHash(CARD)), cards.clean(CARD));
  assert.equal(cards.fromHash(cards.toHash({ ...CARD, above: '' })).above, '');
});

test('names stay inside the card and keep every word', () => {
  for (const place of ['Ely', 'Truth or Consequences', 'WWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'a b c d e f g h']) {
    const { size, lines } = cards.fit(place, 1000, 500, 0.88, 55);
    assert.equal(lines.join(' '), place);
    assert.ok(lines.length <= 3 && size > 0);
    for (const line of lines) assert.ok((cards.measure(line, 55) * size) / 1000 <= 1000.01, line);
  }
});

test('odd input still makes a card, and the page can say what was left out', () => {
  assert.equal(cards.clean(null).place, 'Somewhere');
  assert.equal(cards.clean({ scene: '__proto__', hour: 'noon', turn: 'x' }).scene, 'coast');
  assert.deepEqual(cards.missing('Kyōto 京'), [...new Set([...'Kyōto 京'].filter((ch) => cards.missing(ch).length))]);
  assert.doesNotMatch(cards.render({ place: '<script>alert(1)</script>' }), /<script|alert/);
});

test('the words can be read on the rays', () => {
  for (const [name, hour] of Object.entries(cards.HOURS))
    for (const ray of hour.rays)
      assert.ok(contrast(hour.word, ray) >= 3, `${name}: ${contrast(hour.word, ray).toFixed(2)}`);
});
