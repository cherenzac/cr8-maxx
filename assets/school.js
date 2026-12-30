/* The fish at the bottom of the front page. Each one has a place in a word and swims to it,
   keeps clear of the pointer, and turns to face the way it goes. */
(function () {
  'use strict';
  const { calm, play } = globalThis.Cr8;
  const area = document.getElementById('school');
  const canvas = document.getElementById('fish');
  const pen = canvas.getContext('2d');
  const WORDS = ['cr8', 'make', 'learn', 'aloha'];
  const COLORS = ['#ffd23f', '#ffb98f', '#7fd0ee', '#ffffff', '#ff8f66'];
  const COUNT = 320;
  area.hidden = false;
  let [w, h, sharp] = [0, 0, 1];
  let word = 0;
  let gathered = false;
  const fish = Array.from({ length: COUNT }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    vx: 0,
    vy: 0,
    tx: 0,
    ty: 0,
    color: COLORS[((i * 7) % 11) % 5],
    size: 0.8 + Math.random() * 0.5,
    beat: Math.random() * 6,
  }));

  /** Even places inside the letters, found by drawing the word and reading which dots are filled. */
  function places(text) {
    const probe = Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
    const p = probe.getContext('2d', { willReadFrequently: true });
    let size = h * 0.92;
    p.font = `800 ${size}px "Bricolage Grotesque",sans-serif`;
    size *= Math.min(1, (w * 0.86) / p.measureText(text).width);
    p.font = `800 ${size}px "Bricolage Grotesque",sans-serif`;
    p.textAlign = 'center';
    p.textBaseline = 'middle';
    p.fillText(text, w / 2, h / 2 + size * 0.04);
    const data = p.getImageData(0, 0, probe.width, probe.height).data;
    let gap = 26;
    let spots = [];
    while (spots.length < COUNT && gap > 3) {
      spots = [];
      gap *= 0.94;
      for (let row = 0, y = gap / 2; y < h; y += gap * 0.86, row++)
        for (let x = (row % 2) * gap * 0.5; x < w; x += gap)
          if (data[(Math.floor(y) * probe.width + Math.floor(x)) * 4 + 3] > 130) spots.push([x, y]);
    }
    for (let i = spots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [spots[i], spots[j]] = [spots[j], spots[i]];
    }
    return spots;
  }
  function aim() {
    const spots = places(WORDS[word]);
    fish.forEach((f, i) => {
      const s = spots[i % spots.length];
      f.tx = s[0];
      f.ty = s[1];
    });
    canvas.setAttribute('aria-label', `A school of small fish that spell the word ${WORDS[word]}`);
  }
  function fit() {
    const was = w;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    sharp = Math.min(2, devicePixelRatio || 1);
    canvas.width = w * sharp;
    canvas.height = h * sharp;
    if (!was)
      fish.forEach((f) => {
        f.x *= w;
        f.y *= h;
      });
    aim();
    if (calm.matches) {
      fish.forEach((f) => {
        f.x = f.tx;
        f.y = f.ty;
        f.vx = 1;
        f.vy = 0;
      });
      draw(0);
    }
  }
  const mouse = { x: -999, y: -999 };
  function draw(t) {
    pen.setTransform(sharp, 0, 0, sharp, 0, 0);
    pen.clearRect(0, 0, w, h);
    const unit = Math.max(3.4, Math.min(6.4, w / 190));
    for (const f of fish) {
      const a = Math.abs(f.vx) + Math.abs(f.vy) < 0.25 ? Math.sin(t * 0.6 + f.beat) * 0.25 : Math.atan2(f.vy, f.vx);
      const tail = Math.sin(t * 9 + f.beat) * 0.5;
      const s = unit * f.size;
      pen.save();
      pen.translate(f.x, f.y);
      pen.rotate(a);
      pen.fillStyle = f.color;
      pen.beginPath();
      pen.moveTo(s * 1.5, 0);
      pen.quadraticCurveTo(0, -s, -s * 1.1, 0);
      pen.quadraticCurveTo(0, s, s * 1.5, 0);
      pen.moveTo(-s * 0.9, 0);
      pen.lineTo(-s * 2, -s * 0.8 + tail * s);
      pen.lineTo(-s * 2, s * 0.8 + tail * s);
      pen.fill();
      pen.restore();
    }
  }
  let going = false;
  let last = 0;
  function swim(at) {
    if (!going) return;
    requestAnimationFrame(swim);
    if (at - last < 24) return;
    last = at;
    const t = at / 1000;
    for (const f of fish) {
      // loose: they follow a slow current. gathered: each goes to its own place.
      let ax = gathered ? (f.tx - f.x) * 0.012 : Math.cos(f.y * 0.011 + t * 0.4 + f.beat * 0.2) * 0.09;
      let ay = gathered ? (f.ty - f.y) * 0.012 : Math.sin(f.x * 0.008 + t * 0.5 + f.beat * 0.2) * 0.07;
      const [dx, dy] = [f.x - mouse.x, f.y - mouse.y];
      const far = Math.hypot(dx, dy);
      if (far < 90) {
        const push = ((90 - far) / 90) * 1.5;
        ax += (dx / (far || 1)) * push;
        ay += (dy / (far || 1)) * push;
      }
      f.vx = (f.vx + ax) * 0.9;
      f.vy = (f.vy + ay) * 0.9;
      f.x += f.vx;
      f.y += f.vy;
      if (!gathered) {
        if (f.x < -20) f.x = w + 20;
        if (f.x > w + 20) f.x = -20;
        if (f.y < 0) f.vy += 0.3;
        if (f.y > h) f.vy -= 0.3;
      }
    }
    draw(t);
  }
  canvas.addEventListener('pointermove', (event) => {
    const box = canvas.getBoundingClientRect();
    mouse.x = event.clientX - box.left;
    mouse.y = event.clientY - box.top;
  });
  const leave = () => {
    mouse.x = -999;
    mouse.y = -999;
  };
  canvas.addEventListener('pointerleave', leave);
  canvas.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'mouse') leave();
  });
  document.getElementById('word').addEventListener('click', () => {
    word = (word + 1) % WORDS.length;
    play('drop');
    if (calm.matches) {
      fit();
      return;
    }
    gathered = false;
    fish.forEach((f) => {
      f.vx += (Math.random() - 0.5) * 16;
      f.vy += (Math.random() - 0.5) * 16;
    });
    setTimeout(() => {
      aim();
      gathered = true;
    }, 650);
  });
  let wait = 0;
  new IntersectionObserver(
    ([entry]) => {
      const should = entry.isIntersecting && !calm.matches;
      if (should && !going) {
        going = true;
        requestAnimationFrame(swim);
        wait = setTimeout(() => {
          gathered = true;
        }, 900);
      }
      if (!should) {
        going = false;
        clearTimeout(wait);
      }
    },
    { threshold: 0.25 },
  ).observe(canvas);
  (document.fonts ? document.fonts.load('800 100px "Bricolage Grotesque"') : Promise.resolve()).finally(() =>
    new ResizeObserver(fit).observe(canvas),
  );
})();
