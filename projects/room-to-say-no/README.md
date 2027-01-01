# Room to Say No

Structured output makes a model fill in every required box. When the answer isn't there, a box that takes only a number gets a number anyway. Give this tool your JSON Schema or tool definition. It lists the boxes with no way out, and gives the form back with one in each.

**Try it:** https://cherenzac.github.io/cr8-maxx/projects/room-to-say-no/

```sh
curl -O https://raw.githubusercontent.com/cherenzac/cr8-maxx/main/projects/room-to-say-no/room.js
node room.js form.json
```

This is the support ticket on the page:

```
5 of 8 boxes have no way out. 1 more takes any text and never says what to do when it's missing.

No way out:
  sentiment      add "unknown"        It has to pick one. "neutral" is an answer too, not a way to say that it isn't there.
  refund_amount  allow null           The description says what to put when the answer is missing. Later, nobody can tell that from a real answer.
  first_seen     allow null           Only a real-looking date fits.
  plan           allow null           The type allows null, but the list of choices does not, so null is refused.
  products       allow an empty list  It needs at least 1, also when there are none.

Nothing says what to write:
  order_number   allow null           Any text fits, and nothing says what to write when the answer is missing.

Run it again with --fix to get the form with these changes.
```

One file, no dependencies, no AI model, and nothing leaves your computer. It ends with code 1 when a box has no way out, so a build can stop on it. `--json` prints everything as data.

`node room.js form.json --fix > fixed.json` writes the form again. It adds a way out and a few words that say when to use it, and leaves the rest alone. Your code has to expect the new null, so change both together.

It takes a JSON Schema, a tool with `input_schema`, `inputSchema` or `parameters`, a `response_format`, or a list of tools. For Pydantic, print `json.dumps(YourModel.model_json_schema())`. For Zod, print `JSON.stringify(z.toJSONSchema(yourSchema))`.

## How it decides

Only required boxes count, because an optional one can be left out.

| The box | What it says | The change |
| --- | --- | --- |
| A list of choices without "unknown", "not stated" or the like | No way out. "Other" and "neutral" are answers too | Adds `"unknown"` |
| A type that allows null, and a list of choices that doesn't | No way out. The list wins, so null is refused | Adds null to the list |
| A number, or yes or no | No way out | Allows null |
| Text with a `format`, a `pattern` or a `minLength` | No way out | Allows null |
| A list with `minItems` above 0 | No way out | Takes `minItems` away |
| "Use 0 if it isn't stated" on a number | No way out. Later nobody can tell that 0 from a real one | Allows null, and takes that sentence away |
| Any text, with nothing about a missing answer | The model could write "not stated", and nothing tells it to | Allows null |
| Text named summary, title, reply or the like | Fine. The model writes it itself | None |

It keeps every box required and allows null. [The Claude docs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting#a-value-is-made-up-or-missing) ask for that, because a model may skip an optional box even when the answer is there. [OpenAI's examples](https://developers.openai.com/docs/guides/structured-outputs) do the same.

## What it got wrong

We ran it on the five forms in those two guides. In two it found a yes or no that can't say "not mentioned", which is fair. In the form that designs web pages it flagged the kind of each part, like button or section. Nobody can fail to find that on a page, because the model makes it up on purpose. The tool can't tell those two apart.

## What it leaves out

- It reads the form and not the prompt. If your prompt already says what to do, the form still decides what fits.
- A way out is needed, and a model may not use it. Send a page that has nothing to do with the form, and count the boxes that come back filled.
- Older Claude models, 5.5 and before, [count boxes that allow null toward a limit](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/schema-rules#property-ordering). A very large form can reach it.

## Where the idea comes from

[PhantomFill: When the Form Demands an Answer, Language Models Invent One](https://arxiv.org/abs/2607.20492), July 2026. It gave 13 models posts with the replies left out and asked how people had reacted. Made-up answers in 100 tries:

| Model | In plain words | In a form with no way out | In a form with one |
| --- | --- | --- | --- |
| GPT-5.5 | 2 | 100 | 0 |
| Claude Opus 4.8 | 0 | 13 | 9 |
| Claude Sonnet 4.6 | 98 | 90 | 90 |
| Mistral 7B | 82 | 100 | 100 |

Each number is from 40 tries, and 53 for Opus in a form. Opus refused to fill in the form with no way out in 39 of them. The paper also asks for a check like this one. The rules and the words here are our own.

## In the folder

- `room.js` is the tool. It works in the browser, with `require('./room.js')` and by itself.
- `examples.js` holds the three forms the page opens on. They are made up.
- `scene.js` draws the motel, `page.js` and `page.css` run the page, and the build writes `cover.svg` and `play.svg`.
- The tests are in `tests/projects/room-to-say-no.test.mjs`.
