// The order of the lessons. Each name is a file in lessons/. A new lesson goes where the reader is ready for it.
export default [
  {
    name: 'How it works',
    about: 'What a model reads, what it can hold, and what it charges for.',
    lessons: ['vibe-coding', 'tokens', 'context-window', 'agents'],
  },
  {
    name: 'Spend less',
    about: 'Do the same work for a smaller bill.',
    lessons: ['kv-cache', 'prompt-caching', 'saving-tokens'],
  },
  {
    name: 'Choose what it sees',
    about: 'Better answers from better information.',
    lessons: ['context-engineering', 'retrieval'],
  },
  {
    name: 'Choose the model and prove it',
    about: 'Pick one for a reason, and know if it works.',
    lessons: ['model-routing', 'small-models', 'evals', 'cost-per-outcome'],
  },
  { name: 'Put it together', about: 'One drawing with everything in it.', lessons: ['whole-system'] },
];
