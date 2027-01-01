/* The forms the page opens on. All three are made up. */
(function (root) {
  'use strict';
  const form = (name, properties) =>
    JSON.stringify(
      { name, schema: { type: 'object', properties, required: Object.keys(properties), additionalProperties: false } },
      null,
      2,
    );
  const EXAMPLES = {
    ticket: form('support_ticket', {
      summary: { type: 'string' },
      order_number: { type: 'string' },
      sentiment: { type: 'string', enum: ['happy', 'neutral', 'angry'] },
      refund_amount: { type: 'number', description: 'In dollars. Use 0 if no amount is stated.' },
      phone: { type: ['string', 'null'], description: 'Null if it is not given' },
      first_seen: { type: 'string', format: 'date', description: 'When the problem began' },
      plan: { type: ['string', 'null'], enum: ['free', 'pro', 'team'] },
      products: { type: 'array', items: { type: 'string' }, minItems: 1 },
    }),
    invoice: form('invoice', {
      supplier: { type: 'string', description: 'Empty if the page has no supplier' },
      currency: { type: 'string', enum: ['USD', 'EUR', 'GBP', 'other'] },
      total: { type: 'number' },
      due_date: { type: ['string', 'null'], format: 'date' },
      paid: { type: 'boolean' },
      lines: {
        type: 'array',
        items: {
          type: 'object',
          properties: { text: { type: 'string', description: 'Copied from the page' }, amount: { type: 'number' } },
          required: ['text', 'amount'],
          additionalProperties: false,
        },
      },
    }),
    tool: JSON.stringify(
      {
        name: 'book_table',
        description: 'Books a table at a restaurant',
        input_schema: {
          type: 'object',
          properties: {
            restaurant: { type: 'string' },
            people: { type: 'integer' },
            time: { type: 'string', format: 'date-time' },
            outdoors: { type: 'boolean' },
            note: { type: 'string', description: 'Anything the kitchen should know' },
          },
          required: ['restaurant', 'people', 'time', 'outdoors'],
        },
      },
      null,
      2,
    ),
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = EXAMPLES;
  else root.RoomExamples = EXAMPLES;
})(typeof globalThis !== 'undefined' ? globalThis : this);
