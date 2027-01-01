/* The picture: a motel by the sea with a room for each box in the form. A room with no way out has boards across its door. 1200 by 800.
   The page draws it for any form, and scripts/drawings/plays.mjs puts the same parts in the cover. */
(function (root) {
  'use strict';
  const W = 1200;
  const H = 800;
  const GROUND = 700;
  const MOST = 12; // rooms that fit and can still be read
  const INK = '#10202e';
  const n = (v) => Math.round(v * 10) / 10;
  const r = (x, y, w, h, f, more = '') =>
    `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" ${more}/>`;
  const p = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`;
  const l = (d, s, w, more = '') =>
    `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;

  const sky =
    `<linearGradient id="rn-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33406f"/><stop offset=".55" stop-color="#c9657c"/><stop offset="1" stop-color="#ffb56b"/></linearGradient>` +
    r(0, 0, W, 610, 'url(#rn-sky)') +
    [
      [70, 60],
      [290, 90],
      [400, 40],
      [560, 84],
      [720, 36],
      [900, 92],
      [1080, 50],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff" opacity=".8"/>`)
      .join('') +
    r(0, 560, W, 100, '#2b6f93') +
    l('M30 592h70M170 616h90M60 634h60', '#ffd9a0', 6, 'opacity=".7"') +
    p('M0 640Q300 626 620 642T1200 636V800H0Z', '#d9a066') +
    p(`M0 ${GROUND + 20}Q340 ${GROUND + 6} 700 ${GROUND + 24}T1200 ${GROUND + 14}V800H0Z`, '#4b4f5e') +
    l(`M60 764h90M260 768h90M460 770h90M660 770h90M860 768h90M1060 764h90`, '#ffd23f', 8);

  /** The sign by the road. words(text, x, y, size, fill) writes a line around x. */
  function sign(words, big, lines) {
    return (
      r(128, 380, 20, 340, '#5a3320') +
      r(188, 380, 20, 340, '#5a3320') +
      r(44, 176, 248, 260, INK, 'rx="18"') +
      r(56, 188, 224, 236, '#0b5f6b', 'rx="10"') +
      p('M96 176L168 112L240 176Z', '#ff6b35') +
      `<g class="count">${words(big, 168, 322, 128, '#ffd23f')}</g>` +
      lines.map((line, i) => words(line, 168, 364 + i * 36, 30, '#fffdf6')).join('')
    );
  }

  /** Where each of many rooms goes: { x, y, w, h } and the front of the building. */
  function plan(many) {
    const rows = many <= 3 ? 1 : many <= 8 ? 2 : 3;
    const across = Math.max(2, Math.ceil(many / rows));
    const [left, width] = [344, 816];
    const tall = rows === 1 ? 300 : rows === 2 ? 236 : 166;
    const top = GROUND - rows * tall;
    const rooms = Array.from({ length: many }, (_, i) => ({
      x: left + ((i % across) * width) / across,
      y: top + Math.floor(i / across) * tall,
      w: width / across,
      h: tall,
    }));
    return { rooms, left, width, top, rows, tall };
  }
  function house({ left, width, top, rows, tall }) {
    let out =
      r(left - 10, top, width + 20, GROUND - top + 8, '#f3dcc0') +
      p(`M${left - 34} ${top}L${left - 10} ${top - 40}H${left + width + 10}L${left + width + 34} ${top}Z`, '#ff6b35') +
      r(left - 34, top - 2, width + 68, 12, '#b8431a');
    for (let i = 1; i < rows; i++) out += r(left - 22, top + i * tall - 8, width + 44, 12, '#8f5a3a');
    return out + r(left - 22, GROUND, width + 44, 14, '#8f5a3a');
  }

  /**
   * One room. state: trap, loose or fine. The door (.leaf) and the boards (.boards) are parts of their own, so the page can move them.
   * words writes the name of the box over the door.
   */
  function room({ x, y, w, h }, name, state, words) {
    const size = Math.min(30, h * 0.15);
    const door = { w: Math.min(74, w * 0.36), h: h * 0.62 };
    const dx = x + w / 2 - door.w - 6;
    const dy = y + h - door.h - 8;
    const wx = x + w / 2 + 10;
    const light = state === 'fine' ? '#ffd23f' : state === 'loose' ? '#e9b98a' : '#3a4460';
    const pane = Math.min(64, w * 0.3);
    const leaf =
      r(dx, dy, door.w, door.h, state === 'trap' ? '#2b6f93' : '#3fa59c') +
      `<circle cx="${n(dx + door.w - 11)}" cy="${n(dy + door.h * 0.54)}" r="5" fill="#fffdf6"/>`;
    const boards = [
      [-0.18, 0.26, 1.18, 0.14],
      [-0.16, 0.5, 1.16, 0.66],
    ]
      .map(
        ([a, b, c, d]) =>
          l(`M${n(dx + door.w * a)} ${n(dy + door.h * b)}L${n(dx + door.w * c)} ${n(dy + door.h * d)}`, '#5a3320', 22) +
          l(`M${n(dx + door.w * a)} ${n(dy + door.h * b)}L${n(dx + door.w * c)} ${n(dy + door.h * d)}`, '#e0a15e', 16),
      )
      .join('');
    return (
      `<g class="room ${state}">` +
      words(name, x + w / 2, y + h * 0.2, size, INK, w - 14) +
      r(wx - 6, dy - 2, pane + 12, pane + 12, '#fffdf6') +
      r(wx, dy + 4, pane, pane, light, 'class="pane"') +
      r(dx - 7, dy - 7, door.w + 14, door.h + 7, '#fffdf6') +
      r(dx, dy, door.w, door.h, '#ffe79a') +
      p(`M${n(dx)} ${n(dy + door.h)}h${n(door.w)}v-${n(door.h * 0.3)}h-${n(door.w)}Z`, '#ffd23f') +
      (state === 'fine'
        ? `<g transform="translate(${n(dx)} 0) scale(.2 1) translate(${n(-dx)} 0)">${leaf}</g>`
        : `<g class="leaf">${leaf}</g>`) +
      (state === 'loose'
        ? `<g class="boards">${r(dx + door.w * 0.22, dy + door.h * 0.18, door.w * 0.56, door.w * 0.56, '#fffdf6')}${words('?', dx + door.w / 2, dy + door.h * 0.18 + door.w * 0.47, door.w * 0.52, '#b8330f')}</g>`
        : '') +
      (state === 'trap' ? `<g class="boards">${boards}</g>` : '') +
      `</g>`
    );
  }

  const api = { W, H, MOST, sky, sign, plan, house, room };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RoomScene = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
