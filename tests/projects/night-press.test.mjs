import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
const press = createRequire(import.meta.url)('../../projects/night-press/press.js');

test('the same settings always give the same print', () => {
  const s = { word: 'harbor', pattern: 'turns', inks: 'swim', detail: 5 };
  assert.equal(press.render(s), press.render(s));
  assert.notEqual(press.render(s), press.render({ ...s, word: 'harbour' }));
});

test('every pattern draws both plates in every size, with sound numbers', () => {
  for (const pattern of Object.keys(press.PATTERNS)) {
    for (const format of Object.keys(press.FORMATS)) {
      for (const detail of [1, 9]) {
        const svg = press.render({ word: 'check', pattern, format, detail });
        assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `${pattern} ${format}`);
        const plates = svg.split('mix-blend-mode:multiply').slice(1);
        assert.equal(plates.length, 2);
        for (const plate of plates) assert.match(plate, /<(path|circle|rect) /, `${pattern} has an empty plate`);
        assert.ok(svg.length < 900000, `${pattern} is ${svg.length} characters`);
      }
    }
  }
});

test('bad input falls back to something printable', () => {
  assert.deepEqual(press.clean(null), press.clean({}));
  const s = press.clean({
    word: '   ',
    pattern: 'constructor',
    inks: '__proto__',
    format: 'x',
    detail: 'many',
    misprint: 99,
  });
  assert.deepEqual(s, { word: 'hello', pattern: 'tides', inks: 'coral', format: 'poster', detail: 4, misprint: 9 });
});

test('the word cannot put markup into the SVG', () => {
  assert.doesNotMatch(press.render({ word: '"><script>alert(1)</script>' }), /script|alert/);
});

test('a link carries every setting', () => {
  const s = press.clean({
    word: 'día & noche #1',
    pattern: 'dots',
    inks: 'plum',
    format: 'phone',
    detail: 7,
    misprint: 0,
  });
  assert.deepEqual(press.fromHash(press.toHash(s)), s);
});

// Past prints are a promise. If this fails, a change altered what an earlier date shows:
// give new patterns and inks a later "since" date instead of editing the old ones.
test('the first daily print never changes', () => {
  const digest = createHash('sha256')
    .update(press.render(press.forDate('2026-12-26')))
    .digest('hex')
    .slice(0, 16);
  assert.equal(digest, '81a0e241fb7d895e');
});
