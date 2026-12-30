// Draws the coast behind the trail on the timeline page. One picture holds two stops and repeats sideways without a seam,
// so the trail gets longer with every project and nobody has to draw more of it.
const W = 520; // two stops, 260 each
const H = 400;
const COLORS = {
  day: {
    sky: '#e4f3f8',
    far: '#c3dfe0',
    sea: '#b7dfec',
    glint: '#e9f7f8',
    hill: '#c5e3c4',
    near: '#a9d3ae',
    path: '#fff8ea',
    edge: '#7fae88',
  },
  night: {
    sky: '#14223f',
    far: '#24406a',
    sea: '#1b355c',
    glint: '#3d5f8a',
    hill: '#1d4150',
    near: '#17343f',
    path: '#e9b872',
    edge: '#0f2530',
  },
};
const n = (v) => String(Math.round(v * 10) / 10);

/** A smooth line that ends where it began. It runs a little past both edges, so its ends never show. */
function wave(base, parts) {
  const points = [];
  for (let x = -10; x <= W + 10; x += 10)
    points.push(
      `${x} ${n(base + parts.reduce((y, [size, times, shift]) => y + size * Math.sin(((x / W) * times + shift) * 2 * Math.PI), 0))}`,
    );
  return `M${points.join('L')}`;
}
const land = (line, fill) => `<path d="${line}V${H}H-10Z" fill="${fill}"/>`;

// The trail is high at the first stop (x = 130) and low at the second (x = 390).
export const trailLine = wave(290, [[-24, 1, 0]]);

export function trail(hour) {
  const c = COLORS[hour];
  let glints = '';
  for (let i = 0; i < 9; i++) glints += `M${((i * 137) % 480) + 8} ${n(186 + ((i * 53) % 48))}h${18 + ((i * 7) % 16)}`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<rect width="${W}" height="${H}" fill="${c.sky}"/>` +
    land(
      wave(150, [
        [14, 2, 0.1],
        [9, 5, 0.3],
        [20, 1, 0.6],
      ]),
      c.far,
    ) +
    `<rect y="172" width="${W}" height="${H - 172}" fill="${c.sea}"/>` +
    `<path d="${glints}" stroke="${c.glint}" stroke-width="3" stroke-linecap="round"/>` +
    land(
      wave(252, [
        [-20, 1, 0],
        [5, 3, 0.2],
      ]),
      c.hill,
    ) +
    land(
      wave(322, [
        [-24, 1, 0.04],
        [6, 2, 0.4],
      ]),
      c.near,
    ) +
    `<path d="${trailLine}" fill="none" stroke="${c.edge}" stroke-width="15"/>` +
    `<path d="${trailLine}" fill="none" stroke="${c.path}" stroke-width="10"/></svg>\n`
  );
}
