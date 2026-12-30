// Reads the color names in site.css and measures contrast between them (WCAG 2 ratio).
const table = (text) =>
  Object.fromEntries([...text.matchAll(/(--[a-z0-9-]+):\s*([^;}]+)/g)].map((m) => [m[1], m[2].trim()]));

export function tokens(css) {
  const light = table(css.match(/^:root\{([\s\S]*?)^\}/m)[1]);
  const dark = { ...light, ...table(css.match(/prefers-color-scheme:dark\)\{:root\{([\s\S]*?)^\}\}/m)[1]) };
  const settle = (all) =>
    Object.fromEntries(
      Object.keys(all).map((name) => {
        let value = all[name];
        for (let i = 0; i < 5 && value.startsWith('var('); i++) value = all[value.slice(4, -1)];
        return [name, value];
      }),
    );
  return { light: settle(light), dark: settle(dark) };
}

function brightness(hex) {
  const full = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&') : hex;
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [hi, lo] = [brightness(a), brightness(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
