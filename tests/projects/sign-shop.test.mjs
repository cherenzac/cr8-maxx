import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const shop = createRequire(import.meta.url)('../../projects/sign-shop/sign.js');

const SIGN = {
  shape: 'planks',
  wood: 'pine',
  paint: 'dark',
  place: 'desert',
  lines: [
    { text: 'Pie & Coffee', far: '3', arrow: 'left' },
    { text: 'A | B \\ C', far: '½ mi', arrow: 'right' },
  ],
};

test('every choice draws, with sound numbers', () => {
  for (const shape of Object.keys(shop.SHAPES))
    for (const wood of Object.keys(shop.WOODS))
      for (const paint of Object.keys(shop.PAINTS))
        for (const place of Object.keys(shop.PLACES)) {
          const svg = shop.render({ ...SIGN, shape, wood, paint, place });
          assert.doesNotMatch(svg, /NaN|undefined|Infinity/, [shape, wood, paint, place].join(' '));
        }
});

test('the same sign always draws the same', () => assert.equal(shop.render(SIGN), shop.render(SIGN)));

test('a link carries the whole sign', () => assert.deepEqual(shop.fromHash(shop.toHash(SIGN)), shop.clean(SIGN)));

test('odd input still makes a sign', () => {
  assert.equal(shop.clean(null).lines[0].text, 'Your sign');
  assert.equal(shop.clean({ lines: Array(20).fill({ text: 'x' }) }).lines.length, shop.MOST);
  assert.equal(shop.clean({ lines: [{ text: 'a日b', arrow: 'constructor' }], wood: '__proto__' }).lines[0].text, 'ab');
  assert.doesNotMatch(shop.render({ lines: [{ text: '<script>' }] }), /<script|>script/);
});

test('long lines shrink to stay on the board', () => {
  const size = (text) => Number(shop.render({ lines: [{ text }] }).match(/scale\(([\d.]+)\)/)[1]);
  assert.ok(size('WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW') < size('Hi') / 2);
});
