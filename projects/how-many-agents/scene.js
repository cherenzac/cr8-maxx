/* The picture: one swimming lane for each agent, and one for the person who checks. 1200 by 800.
   The page draws it for any plan, and scripts/drawings/plays.mjs puts the same parts in the cover. */
(function (root) {
  'use strict';
  const W = 1200;
  const H = 800;
  const LEFT = 176;
  const RIGHT = 1150;
  const TOP = 92;
  const FLOATS = ['#ff8a5c', '#ffd23f', '#5fd3c4', '#ffb3c1', '#c9e36b', '#ffc07a', '#a9dcec', '#e7c6f0'];
  const INK = '#10202e';
  const n = (v) => Math.round(v * 10) / 10;
  const r = (x, y, w, h, f, more = '') =>
    `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" ${more}/>`;
  const color = (i) => FLOATS[i % FLOATS.length];

  /** Where everything goes for one run: { lanes, height, x(minutes), y(lane) }. */
  function layout(run, check) {
    const lanes = run.agents + (check ? 1 : 0);
    const height = Math.min(150, (H - TOP - 26) / lanes);
    const top = TOP + (H - TOP - 26 - height * lanes) / 2;
    return {
      lanes,
      height,
      x: (minutes) => LEFT + (minutes / run.minutes) * (RIGHT - LEFT),
      y: (lane) => top + lane * height,
    };
  }

  /** The water, the ropes between the lanes, and the lane of the person at the bottom. write(text, x, y, size, fill) */
  function pool(run, check, write) {
    const { lanes, height, y } = layout(run, check);
    let out = r(0, 0, W, H, '#1f7fae') + r(0, y(0), W, height * lanes, '#2b93c2');
    if (check) out += r(0, y(lanes - 1), W, height, '#0b4f7d');
    for (let i = 0; i <= lanes; i++)
      out += `<path d="M0 ${n(y(i))}H${W}" stroke="#fff" stroke-width="7" stroke-dasharray="26 16" stroke-linecap="round" opacity="${i % lanes ? 0.75 : 0}"/>`;
    const size = Math.min(34, height * 0.34);
    for (let i = 0; i < run.agents; i++)
      out += write(`Agent ${i + 1}`, 28, y(i) + height / 2 + size * 0.35, size, '#fff');
    if (check) out += write('You', 28, y(lanes - 1) + height / 2 + size * 0.35, size, '#ffd23f');
    return out;
  }

  /** A line at each hour, or every few minutes when the plan is short. */
  function clock(run, check, write, say) {
    const { x, y, lanes, height } = layout(run, check);
    const step = [5, 10, 15, 30, 60, 120, 240, 480, 960, 1920].find((s) => run.minutes / s <= 6) || run.minutes / 5;
    let out = '';
    for (let t = 0; t <= run.minutes; t += step) {
      if (run.minutes - t < step * 0.45 && t) break;
      out +=
        `<path d="M${n(x(t))} ${n(y(0))}V${n(y(0) + lanes * height)}" stroke="#0b2f4d" stroke-width="2" opacity=".22"/>` +
        write(t ? say(t) : 'Start', x(t), y(0) - 18, 24, '#fff');
    }
    return out;
  }

  /** One task in its agent's lane. The pale part at the front is the time it takes to catch up. */
  function float(tasks, run, check, i, write, fits) {
    const { x, y, height } = layout(run, check);
    const { agent, start, wait, end } = run.blocks[i];
    const [from, to] = [x(start) + 3, x(end) - 3];
    const tall = height * 0.66;
    const top = y(agent) + (height - tall) / 2;
    const size = Math.min(27, tall * 0.36);
    const words = fits(tasks[i].name, to - x(start + wait) - 22, size);
    return (
      r(from + 4, top + 7, Math.max(4, to - from), tall, '#0b2f4d', 'rx="12" opacity=".22"') +
      r(from, top, Math.max(4, to - from), tall, color(i), 'rx="12"') +
      (wait ? r(from, top, Math.max(2, x(start + wait) - from), tall, '#fff', 'rx="12" opacity=".5"') : '') +
      (words ? write(words, x(start + wait) + 14, top + tall / 2 + size * 0.36, size, INK) : '')
    );
  }

  /** One check in the person's lane, in the color of the task. */
  function tick(run, check, i) {
    const { x, y, lanes, height } = layout(run, check);
    const { from, checked } = run.blocks[i];
    const tall = height * 0.46;
    const top = y(lanes - 1) + (height - tall) / 2;
    const wide = Math.max(4, x(checked) - x(from) - 5);
    const [mx, my] = [x(from) + 2 + wide / 2, top + tall / 2];
    const s = Math.min(1, wide / 40, tall / 40);
    return (
      r(x(from) + 2, top, wide, tall, color(i), 'rx="9"') +
      (s > 0.45
        ? `<path d="M${n(mx - 11 * s)} ${n(my)}l${n(8 * s)} ${n(9 * s)}l${n(14 * s)} ${n(-18 * s)}" fill="none" stroke="${INK}" stroke-width="${n(5 * s)}" stroke-linecap="round" stroke-linejoin="round"/>`
        : '')
    );
  }

  const api = { W, H, layout, pool, clock, float, tick, color };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CrewScene = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
