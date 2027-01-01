/* Room to Say No: finds the boxes in a form for an AI where the only way out is to invent something, and writes the form again with a way out.
   One file, no dependencies, and no AI model. It runs in a browser (globalThis.Room), in Node (require) and by itself:

     node room.js form.json          which boxes have no way out, and what to change
     node room.js form.json --fix    the form with those changes made

   A form is a JSON Schema, a tool definition or a list of tools. README.md explains how it decides, and what it can't see. */
(function (root) {
  'use strict';

  // ---- words that say "I don't know" ----
  const UNKNOWN =
    /^(unknown|unclear|unsure|uncertain|undetermined|unspecified|undisclosed|indeterminate|missing|null|n\/?a|not[ _-]?(applicable|available|stated|mentioned|given|provided|specified|found|known|sure|enough[ _-]?\w*|clear)|no[ _-]?(data|info|information|answer|evidence|mention)|insufficient\w*([ _-]\w+)*|(can'?t|cannot|can[ _]?not|could[ _]?not)[ _-]?(tell|say|determine|be[ _]determined))$/i;
  // These sound like a way out and are an answer. "Other" means it was named and is not on the list.
  const NEAR = /^(other|none|neutral|misc\w*|general|default|normal|medium)$/i;
  // A box the model is meant to write, so it always has something to put there.
  const WRITES =
    /(^|_)(summary|title|headline|subject|reply|response|answer|message|draft|explanation|reason|reasoning|rationale|thoughts?|steps?|plan|notes?|comment|feedback|query|prompt|output|code|label|description|suggestions?)$/i;
  // "Use 0 if the total is not stated": what to put there when the page doesn't say.
  const WHEN_MISSING =
    /\b(if|when|where|unless|otherwise)\b[^.;]*\b(no|none|unknown|unclear|unsure|missing|absent|blank|empty|unavailable|unspecified|unstated|stated|given|mentioned|provided|found|known|sure|says?)\b/i;

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const typesOf = (box) => (box.type === undefined ? [] : [box.type].flat());

  // ---- finding the forms in what was pasted ----
  const isSchema = (v) =>
    v && typeof v === 'object' && Boolean(v.properties || v.$ref || v.anyOf || v.items || v.$defs);
  /** The schemas in a schema, a tool, a request or a list of them: [{ name, schema, tool }]. They are the same objects, not copies. */
  function forms(value, name = '') {
    if (!value || typeof value !== 'object') return [];
    if (Array.isArray(value)) return value.flatMap((v) => forms(v, name));
    const own = value.name || name;
    for (const key of ['input_schema', 'inputSchema', 'parameters'])
      if (isSchema(value[key])) return [{ name: own, schema: value[key], tool: true }];
    if (isSchema(value)) return [{ name: value.title || own, schema: value, tool: false }];
    const inside = ['function', 'tools', 'json_schema', 'schema', 'format', 'text', 'output_config', 'response_format'];
    return inside.flatMap((key) => forms(value[key], own));
  }

  // ---- one box ----
  /** The part that "#/$defs/Address" points at. */
  const follow = (ref, top) =>
    String(ref)
      .replace(/^#\/?/, '')
      .split('/')
      .filter(Boolean)
      .reduce((v, key) => v?.[key.replace(/~1/g, '/').replace(/~0/g, '~')], top);

  /** Follows $ref, and puts the parts of allOf together. */
  function open(box, top, depth = 0) {
    if (!box || typeof box !== 'object' || depth > 20) return {};
    if (box.$ref) {
      const { $ref, ...rest } = box;
      return { ...open(follow($ref, top), top, depth + 1), ...rest };
    }
    if (box.allOf)
      return Object.assign({}, ...box.allOf.map((part) => open(part, top, depth + 1)), { ...box, allOf: undefined });
    return box;
  }
  const choicesOf = (box) => box.enum || (box.const === undefined ? null : [box.const]);

  /** What a box allows: { nil: null fits, values: the list it picks from, saysNull: it names null and its list does not }. */
  function allows(box, top) {
    const kinds = box.anyOf || box.oneOf;
    if (kinds) {
      const all = kinds.map((kind) => allows(open(kind, top), top));
      return {
        nil: box.nullable === true || all.some((a) => a.nil),
        values: all.every((a) => a.values) ? all.flatMap((a) => a.values) : null,
        saysNull: false,
      };
    }
    const values = choicesOf(box);
    const named = typesOf(box).includes('null') || box.nullable === true;
    const nil = values ? values.includes(null) : named || (!box.type && !box.properties && !box.items);
    return { nil, values: values && values.filter((v) => v !== null), saysNull: named && !nil };
  }

  /**
   * Looks at one box that has to be filled in. Gives { verdict, why, change }.
   *   trap    no way to say that the answer isn't there
   *   loose   free text: the model could write "not stated", and nothing tells it to
   *   fine    there is a way out, or the model is meant to write this one
   */
  function judge(name, box, top) {
    const { nil, values, saysNull } = allows(box, top);
    const said = String(box.description || '');
    const out = values && values.find((v) => UNKNOWN.test(String(v)));
    if (nil) return { verdict: 'fine', why: 'It can be null.' };
    if (out !== undefined && out !== null) return { verdict: 'fine', why: `"${out}" is one of the choices.` };
    if (values && values.length < 2)
      return { verdict: 'fine', why: 'It has only one value, so there is nothing to invent.' };
    if (saysNull)
      return {
        verdict: 'trap',
        why: 'The type allows null, but the list of choices does not, so null is refused.',
        change: 'null',
      };
    const kinds = box.anyOf || box.oneOf;
    if (kinds && !values) {
      const each = kinds.map((kind) => judge(name, open(kind, top), top));
      const way = each.find((e) => e.verdict === 'fine') || each.find((e) => e.verdict === 'loose');
      return (
        way || {
          verdict: 'trap',
          why: 'It can be several things, and none of them says that it is missing.',
          change: 'null',
        }
      );
    }
    const told = WHEN_MISSING.test(said);
    const type = typesOf(box)[0] || (values ? typeof values[0] : 'string');
    if (type === 'array')
      return box.minItems > 0
        ? { verdict: 'trap', why: `It needs at least ${box.minItems}, also when there are none.`, change: 'empty' }
        : { verdict: 'fine', why: 'The list can be empty.' };
    if (told && /\bnull\b|leave (it |this )?(out|blank|empty)|\bomit\b/i.test(said) && (values || type !== 'string'))
      return {
        verdict: 'trap',
        why: 'The description asks for an empty answer, and the form refuses one.',
        change: 'null',
      };
    if (told && type !== 'string')
      return {
        verdict: 'trap',
        why: 'The description says what to put when the answer is missing. Later, nobody can tell that from a real answer.',
        change: 'null',
      };
    if (values) {
      const near = values.find((v) => NEAR.test(String(v)));
      return {
        verdict: 'trap',
        why: near
          ? `It has to pick one. "${near}" is an answer too, not a way to say that it isn't there.`
          : `It has to pick one of ${values.length}, also when none is true.`,
        change: values.every((v) => typeof v === 'string') ? 'unknown' : 'null',
      };
    }
    if (type === 'boolean')
      return { verdict: 'trap', why: "Only yes or no fits. It can't say that nobody mentioned it.", change: 'null' };
    if (type === 'number' || type === 'integer')
      return {
        verdict: 'trap',
        why: "Only a number fits. It can't say that there isn't one.",
        change: 'null',
      };
    if (box.format || box.pattern || box.minLength > 0)
      return {
        verdict: 'trap',
        why: `Only ${box.format ? `a real-looking ${box.format}` : box.pattern ? 'text with the right shape' : 'text that is long enough'} fits.`,
        change: 'null',
      };
    if (told) return { verdict: 'fine', why: 'The description says what to write when the answer is missing.' };
    if (WRITES.test(name.replace(/([a-z])([A-Z])/g, '$1_$2')))
      return { verdict: 'fine', why: 'By its name, the model writes this one itself.' };
    return {
      verdict: 'loose',
      why: 'Any text fits, and nothing says what to write when the answer is missing.',
      change: 'null',
    };
  }

  // ---- the whole form ----
  /**
   * value is what was pasted, as an object. Gives { boxes, fixed }:
   *   boxes   [{ form, tool, path, verdict, why, change }] in the order of the form
   *   fixed   a copy of value with every change made
   */
  function check(value) {
    const fixed = clone(value);
    const boxes = [];
    for (const { name, schema, tool } of forms(fixed)) {
      const done = new Set(); // a part that two boxes share is changed once, and a form inside itself ends
      const walk = (part, path) => {
        const shape = target(part, schema);
        if (done.has(shape)) return;
        done.add(shape);
        for (const kind of shape.anyOf || shape.oneOf || shape.allOf || []) walk(kind, path);
        if (shape.items && !Array.isArray(shape.items)) walk(shape.items, `${path}[]`);
        for (const [key, box] of Object.entries(shape.properties || {})) {
          const here = path ? `${path}.${key}` : key;
          const full = open(box, schema);
          const group = Boolean(full.properties);
          const result = !(shape.required || []).includes(key)
            ? { verdict: 'fine', why: 'It can be left out.' }
            : group
              ? null
              : judge(key, full, schema);
          if (!result) {
            walk(box, here);
            continue;
          }
          if (result.change === 'unknown' && !box.enum) result.change = 'null'; // the list is shared, so leave it alone
          boxes.push({ form: name || '', tool, path: here, ...result });
          if (result.change) shape.properties[key] = change(box, full, result.change, tool);
          walk(box, here);
        }
      };
      walk(schema, '');
    }
    return { boxes, fixed };
  }
  /** The object that holds a part, behind any $ref. */
  function target(part, top, depth = 0) {
    if (!part?.$ref || depth > 20) return part || {};
    return target(follow(part.$ref, top), top, depth + 1);
  }

  /** The smallest change that gives a box a way out. */
  function change(box, full, kind, tool) {
    // "Use 0 if it isn't stated" can't stay beside "Null if it isn't stated".
    const kept = String(full.description || '')
      .trim()
      .split(/(?<=[.;])\s+/)
      .filter((part) => !WHEN_MISSING.test(part))
      .join(' ');
    const when = tool ? 'when nobody told you' : "when the input doesn't say";
    const say = (rule) => `${kept}${kept && !/[.!?]$/.test(kept) ? '.' : ''} ${rule}`.trim();
    const orNull = say(`Null ${when}.`);
    if (kind === 'empty') {
      const { minItems: _, ...rest } = box.$ref ? full : box;
      return { ...rest, description: say('Empty when there are none.') };
    }
    if (kind === 'unknown' && !box.$ref && box.enum)
      return { ...box, enum: [...box.enum, 'unknown'], description: say(`Pick unknown ${when}.`) };
    if (box.enum) return { ...box, type: addNull(box.type), enum: [...box.enum, null], description: orNull };
    if (box.$ref || box.anyOf || box.oneOf || !box.type) {
      const { description: _, ...rest } = box;
      const kinds = rest.anyOf && Object.keys(rest).length === 1 ? rest.anyOf : [rest];
      return { anyOf: [...kinds, { type: 'null' }], description: orNull };
    }
    return { ...box, type: addNull(box.type), description: orNull };
  }
  const addNull = (type) =>
    type === undefined ? undefined : [...new Set([type].flat()), 'null'].filter((t, i, all) => all.indexOf(t) === i);

  /** Reads JSON as people paste it: with comments, a comma too many or a code fence. Gives { value } or { problem }. */
  function read(text) {
    const body = String(text)
      .replace(/^\s*```\w*\n|\n```\s*$/g, '')
      .trim();
    if (!body) return { problem: 'Paste a JSON Schema or a tool definition.' };
    const tidy = (t) =>
      t
        .replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_, string) => string || '')
        .replace(/("(?:\\.|[^"\\])*")|,(?=\s*[}\]])/g, (_, string) => string || '');
    let value;
    try {
      value = JSON.parse(body);
    } catch {
      try {
        value = JSON.parse(tidy(body));
      } catch (error) {
        if (/class \w+\(|BaseModel/.test(body))
          return {
            problem: 'That looks like Python. Print it as JSON first: json.dumps(YourModel.model_json_schema()).',
          };
        if (/z\.(object|string|enum)\(/.test(body))
          return {
            problem: 'That looks like Zod. Print it as JSON first: JSON.stringify(z.toJSONSchema(yourSchema)).',
          };
        return { problem: `This isn't JSON yet: ${error.message.replace(/^JSON\.parse: |\.$/g, '')}.` };
      }
    }
    if (!forms(value).length)
      return { problem: 'There is no form in this. It needs "properties", or a tool with its parameters.' };
    return { value };
  }

  const count = (boxes, verdict) => boxes.filter((b) => b.verdict === verdict).length;
  /** The answer in one or two sentences. */
  function say(boxes) {
    const [traps, loose] = [count(boxes, 'trap'), count(boxes, 'loose')];
    if (!boxes.length) return 'This form has no boxes.';
    const more = loose
      ? ` ${loose} more ${loose === 1 ? 'takes' : 'take'} any text and never ${loose === 1 ? 'says' : 'say'} what to do when it's missing.`
      : '';
    if (!traps)
      return loose
        ? `No box forces the model to invent something.${more.replace(' more', '')}`
        : 'Every box has a way out.';
    if (boxes.length === 1) return 'The only box has no way out.';
    return `${traps} of ${boxes.length} boxes ${traps === 1 ? 'has' : 'have'} no way out.${more}`;
  }

  const api = { read, forms, check, say };
  if (typeof module === 'undefined' || !module.exports) {
    root.Room = api;
    // In a project whose package.json says "type": "module", Node reads .js files another way.
    if (typeof document === 'undefined' && typeof process !== 'undefined')
      console.error('Save this file as room.cjs and run that instead.');
    return;
  }
  module.exports = api;
  if (require.main === module) command(process.argv.slice(2));

  // ---- by itself, in a terminal ----
  function command(args) {
    const files = args.filter((a) => !a.startsWith('--') && a !== '-h');
    if (files.length !== 1 || args.includes('--help')) {
      console.log(`Where does your form force the model to make something up?

  node room.js form.json [--fix] [--json]

  form.json   a JSON Schema, a tool definition or a list of tools
  --fix       print the form again, with a way out in every box that had none
  --json      print everything as JSON

  Use - in place of form.json to read from a pipe.
  Pydantic: json.dumps(YourModel.model_json_schema())   Zod: JSON.stringify(z.toJSONSchema(yourSchema))
  It ends with code 1 when a box has no way out.`);
      process.exitCode = args.includes('--help') ? 0 : 2;
      return;
    }
    let text;
    try {
      text = require('node:fs').readFileSync(files[0] === '-' ? 0 : files[0], 'utf8');
    } catch {
      console.error(`Can't read ${files[0]}.`);
      process.exitCode = 2;
      return;
    }
    const { value, problem } = read(text);
    if (problem) {
      console.error(problem);
      process.exitCode = 2;
      return;
    }
    const { boxes, fixed } = check(value);
    process.exitCode = count(boxes, 'trap') ? 1 : 0;
    if (args.includes('--fix')) {
      process.exitCode = 0;
      console.log(JSON.stringify(fixed, null, 2));
      return;
    }
    if (args.includes('--json')) {
      console.log(JSON.stringify({ says: say(boxes), boxes, fixed }, null, 2));
      return;
    }
    console.log(`\n${say(boxes)}`);
    const wide = Math.max(...boxes.map((b) => b.path.length), 8) + 2;
    const FIX = { null: 'allow null', unknown: 'add "unknown"', empty: 'allow an empty list' };
    for (const [verdict, title] of [
      ['trap', 'No way out'],
      ['loose', 'Nothing says what to write'],
    ]) {
      const rows = boxes.filter((b) => b.verdict === verdict);
      if (rows.length) console.log(`\n${title}:`);
      let form = '';
      for (const b of rows) {
        if (b.form !== form && boxes.some((x) => x.form !== b.form)) console.log(` ${b.form}`);
        form = b.form;
        console.log(`  ${b.path.padEnd(wide)}${FIX[b.change].padEnd(21)}${b.why}`);
      }
    }
    if (boxes.some((b) => b.change)) console.log('\nRun it again with --fix to get the form with these changes.');
    console.log('');
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
