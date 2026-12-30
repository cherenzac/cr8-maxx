import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const quilts = createRequire(import.meta.url)('../../projects/quilt-blocks/quilt.js');
const { BLOCKS, LAYOUTS, PALETTES } = quilts;
const every = (fn) => {
  for (const block of Object.values(BLOCKS))
    for (const layout of Object.keys(LAYOUTS))
      for (const border of [0, 5]) fn({ ...block, layout, border, across: 3, down: 4, patch: 2 });
};

test('every block and layout draws, with sound numbers and prints that exist', () => {
  every((s) => {
    for (const prints of ['yes', 'no']) {
      const svg = quilts.render({ ...s, prints });
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
      for (const [, id] of svg.matchAll(/(?:url\(|href=")#([\w-]+)/g))
        assert.ok(svg.includes(`id="${id}"`), `${id} is missing`);
    }
  });
});

test('the pieces on the list, sewn together, cover the quilt exactly', () => {
  every((s) => {
    const p = quilts.plan(s);
    let area = 0;
    for (const { cuts } of p.fabrics) {
      for (const cut of cuts) {
        if (cut.join) continue; // the border is measured below
        area += cut.triangles
          ? (cut.triangles * (cut.wide - 0.875) ** 2) / 2
          : cut.count * (cut.wide - 0.5) * (cut.tall - 0.5);
      }
    }
    const [w, h] = [p.w - s.border * 2, p.h - s.border * 2];
    assert.ok(Math.abs(area - w * h) < 1e-9, `${s.name}, ${s.layout}: ${area} is not ${w * h}`);
    const border = p.fabrics[1].cuts.find((cut) => cut.use === 'Border');
    assert.equal(Boolean(border), s.border > 0);
    if (border) assert.ok(border.count * 40 >= (p.w + p.h) * 2 - s.border * 4);
  });
});

test('a known quilt gives the numbers a quilter would', () => {
  const p = quilts.plan({ ...BLOCKS.sawtooth, across: 4, down: 5, patch: 3, border: 3 });
  assert.deepEqual([p.w, p.h, p.block, p.blocks], [54, 66, 12, 20]);
  const [a, b, c] = p.fabrics;
  assert.deepEqual(
    a.cuts.map((cut) => [cut.count, cut.wide]),
    [
      [80, 3.5],
      [80, 3.875],
    ],
  );
  assert.equal(b.cuts[0].triangles, 160);
  assert.deepEqual([c.cuts[0].count, c.yards], [80, 1]); // 11 to a strip, 8 strips of 3.5 inches, and a tenth more
  assert.equal(quilts.inches(3.875), '3⅞');
  assert.equal(quilts.inches(0.5), '½');
  assert.equal(quilts.inches(12), '12');
});

test('a block copied to all four sides looks the same after a quarter turn', () => {
  const same = ({ grid, patches }) =>
    patches.forEach((patch, at) => {
      const [r, c] = [Math.floor(at / grid), at % grid];
      const turned = quilts.turn(patch);
      if (!(grid % 2 && at === (grid * grid - 1) / 2)) assert.deepEqual(patches[c * grid + grid - 1 - r], turned);
    });
  Object.values(BLOCKS).forEach(same);
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 50; i++) same(quilts.surprise(random));
  same(quilts.tap(BLOCKS.dutchman, 6, 2, 3, true));
});

test('a tap changes one patch, or all four sides', () => {
  const plain = quilts.clean({ ...BLOCKS.nine });
  const one = quilts.tap(plain, 1, 1, 2, false);
  assert.equal(one.patches.filter((p, i) => String(p) !== String(plain.patches[i])).length, 1);
  assert.equal(
    quilts.tap(plain, 1, 1, 2, true).patches.filter((p, i) => String(p) !== String(plain.patches[i])).length,
    4,
  );
  let s = plain; // cut, turn the cut, and back to a whole square
  const cuts = [1, 2, 3].map(() => {
    s = quilts.tap(s, 0, 1, 'cut', false);
    return s.patches[0][0];
  });
  assert.deepEqual(cuts, [1, 2, 0]);
});

test('a link carries the whole quilt, and odd input still makes one', () => {
  const s = quilts.clean({
    ...BLOCKS.dutchman,
    colors: PALETTES.night.colors,
    prints: 'no',
    layout: 'strips',
    across: 7,
    down: 2,
    patch: 4,
    border: 0,
  });
  assert.deepEqual(quilts.fromHash(quilts.toHash(s)), s);
  for (const odd of [
    null,
    {},
    { grid: 9, patches: [[7, 7, 7]] },
    { colors: ['red', '"><script>'], layout: '__proto__', across: -4, down: 'x', patch: 99 },
  ]) {
    assert.doesNotMatch(quilts.render(odd), /NaN|undefined|script/);
  }
  for (const link of ['', '#block=', '#block=999.1', '#colors=zz&across=1e9'])
    assert.ok(quilts.plan(quilts.fromHash(link)).w > 0);
});
