// Small helpers for writing HTML.
export const escape = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const list = (items) => `<ul>${items.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`;

/** List items on lines of their own, indented to sit inside a list in a section. */
export const lines = (items) => items.join('\n      ');

const date = (iso, options) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { day: 'numeric', timeZone: 'UTC', ...options });
export const day = (iso) => date(iso, { month: 'long' }); // December 28
export const dayAndYear = (iso) => date(iso, { month: 'long', year: 'numeric' }); // December 28, 2026
export const shortDay = (iso) => date(iso, { month: 'short' }); // Dec 28

/** The way back to the front page from a folder: "projects/sign-shop/" gives "../../". */
export const wayUp = (folder) => '../'.repeat(folder.split('/').length - 1);
