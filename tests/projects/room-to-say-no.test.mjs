import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const file = fileURLToPath(new URL('../../projects/room-to-say-no/room.js', import.meta.url));
const R = require(file);
const EXAMPLES = require('../../projects/room-to-say-no/examples.js');
const form = (properties, more = {}) => ({ type: 'object', properties, required: Object.keys(properties), ...more });
/** The verdict on one box. */
const one = (box, name = 'thing') => R.check(form({ [name]: box })).boxes[0].verdict;

test('a box with one way in and no way out is a trap', () => {
  for (const box of [
    { type: 'number' },
    { type: 'boolean' },
    { type: 'string', enum: ['low', 'high'] },
    { type: 'string', enum: ['cash', 'card', 'other'] },
    { enum: [1, 2, 3] },
    { type: 'string', format: 'date' },
    { type: 'string', pattern: '^A' },
    { type: 'array', items: { type: 'string' }, minItems: 1 },
    { type: ['string', 'null'], enum: ['free', 'pro'] },
    { type: 'integer', description: 'Use 0 if the count is not stated' },
    { type: 'string', enum: ['a', 'b'], description: 'Leave blank when unknown' },
    { anyOf: [{ type: 'number' }, { type: 'boolean' }] },
  ])
    assert.equal(one(box), 'trap', JSON.stringify(box));
});
test('a box with a way out is fine, and so is one the model writes itself', () => {
  for (const box of [
    { type: ['number', 'null'] },
    { anyOf: [{ type: 'string', format: 'date' }, { type: 'null' }] },
    { type: 'string', enum: ['low', 'high', 'not stated'] },
    { type: 'string', enum: ['yes', 'no', 'insufficient_evidence'] },
    { type: ['string', 'null'], enum: ['free', null] },
    { type: 'number', nullable: true },
    { type: 'array', items: { type: 'string' } },
    { const: 'invoice' },
    { type: 'string', description: 'Empty if the page has no supplier' },
  ])
    assert.equal(one(box), 'fine', JSON.stringify(box));
  assert.equal(one({ type: 'string' }, 'summary'), 'fine');
  assert.equal(one({ type: 'string' }, 'finalAnswer'), 'fine');
  assert.equal(one({ type: 'string' }, 'order_number'), 'loose');
  assert.equal(R.check({ properties: { a: { type: 'number' } } }).boxes[0].why, 'It can be left out.');
});
const PYDANTIC = {
  $defs: {
    Level: { enum: ['low', 'high'], type: 'string' },
    Address: form({ city: { type: 'string' }, zip: { type: 'string', pattern: '^\\d{5}$' } }),
  },
  ...form({
    level: { $ref: '#/$defs/Level' },
    home: { $ref: '#/$defs/Address' },
    work: { anyOf: [{ $ref: '#/$defs/Address' }, { type: 'null' }] },
    score: { minimum: 0, type: 'integer' },
    lines: { type: 'array', items: form({ amount: { type: 'number' } }) },
  }),
};
const TREE = form({ kind: { type: 'boolean' }, children: { type: 'array', items: { $ref: '#' } } });
test('it finds boxes in lists, in shared parts and in a form inside itself, once each', () => {
  const paths = (value) => R.check(value).boxes.map((b) => `${b.path} ${b.verdict}`);
  assert.deepEqual(paths(PYDANTIC), [
    'level trap',
    'home.city loose',
    'home.zip trap',
    'work fine',
    'score trap',
    'lines fine',
    'lines[].amount trap',
  ]);
  assert.deepEqual(paths(TREE), ['kind trap', 'children fine']);
});
test('the fixed form has no traps, keeps every box and old choice, and is not changed by a second fix', () => {
  const all = [...Object.values(EXAMPLES).map((text) => R.read(text).value), PYDANTIC, TREE];
  for (const value of all) {
    const before = JSON.stringify(value);
    const { boxes, fixed } = R.check(value);
    assert.equal(JSON.stringify(value), before, 'it changed what it was given');
    const again = R.check(fixed);
    assert.ok(boxes.some((b) => b.change));
    assert.ok(again.boxes.every((b) => b.verdict === 'fine'));
    assert.deepEqual(
      again.boxes.map((b) => b.path),
      boxes.map((b) => b.path),
    );
    assert.deepEqual(again.fixed, fixed);
    for (const part of before.match(/"(required|enum)":\[[^\]]*/g))
      assert.ok(JSON.stringify(fixed).includes(part), part);
  }
});
test('the fix takes away the sentence it replaces, and keeps the rest', () => {
  const { fixed } = R.check(
    form({ total: { type: 'number', description: 'In dollars. Use 0 if no amount is stated.' } }),
  );
  assert.deepEqual(fixed.properties.total, {
    type: ['number', 'null'],
    description: "In dollars. Null when the input doesn't say.",
  });
});
test('it reads tools, lists of tools and requests, and says what is wrong with anything else', () => {
  const schema = form({ amount: { type: 'number' } });
  for (const value of [
    { name: 'refund', input_schema: schema },
    { type: 'function', function: { name: 'refund', parameters: schema } },
    [{ name: 'refund', inputSchema: schema }],
    { tools: [{ name: 'refund', inputSchema: schema }] },
    { response_format: { type: 'json_schema', json_schema: { name: 'refund', schema } } },
    { output_config: { format: { type: 'json_schema', schema } } },
  ])
    assert.equal(R.check(value).boxes.length, 1, JSON.stringify(value));
  assert.ok(R.read('```json\n{"properties":{"a":{"type":"number",},}} // a note\n```').value);
  assert.equal(
    R.read('{"properties":{"a":{"type":"string","description":"see https://x.y, } // no"}}}').value.properties.a.type,
    'string',
  );
  assert.match(R.read('class A(BaseModel): x: int').problem, /Python/);
  assert.match(R.read('z.object({})').problem, /Zod/);
  assert.match(R.read('{"a":1}').problem, /no form/);
  assert.match(R.read('').problem, /Paste/);
});
test('the command ends with 1 on a trap, and the README shows what it prints', () => {
  const go = (args, input) => spawnSync(process.execPath, [file, ...args], { input, encoding: 'utf8' });
  const first = go(['-'], EXAMPLES.ticket);
  assert.equal(first.status, 1);
  const readme = readFileSync(new URL('../../projects/room-to-say-no/README.md', import.meta.url), 'utf8');
  assert.ok(readme.includes(first.stdout.trim()));
  const fixed = go(['-', '--fix'], EXAMPLES.ticket);
  assert.equal(fixed.status, 0);
  assert.equal(go(['-'], fixed.stdout).status, 0);
  assert.equal(go(['-'], 'nothing').status, 2);
});
