(function () {
  'use strict';
  const press = globalThis.NightPress;
  const $ = (id) => document.getElementById(id);
  const form = $('controls');
  const print = $('print');
  const WORDS = ['harbor', 'paper moon', 'first coffee', 'slow train', 'tin roof', 'marigold', 'low tide', 'night market', 'gravel', 'pinwheel', 'long weekend', 'lighthouse', 'papaya', 'thunder', 'back porch', 'velvet', 'kite string', 'sawdust', 'monsoon', 'orchard'];

  function choices(box, name, table, swatch) {
    for (const [key, item] of Object.entries(table)) {
      const label = document.createElement('label');
      const input = Object.assign(document.createElement('input'), { type: 'radio', name, value: key });
      const text = document.createElement('span');
      if (swatch) {
        const chip = document.createElement('i');
        chip.style.background = `linear-gradient(90deg, ${item.a} 50%, ${item.b} 50%)`;
        text.append(chip);
      }
      text.append(item.name);
      label.append(input, text);
      box.append(label);
    }
  }
  choices($('patterns'), 'pattern', press.PATTERNS, false);
  choices($('inks'), 'inks', press.INKS, true);
  for (const [key, f] of Object.entries(press.FORMATS)) $('format').add(new Option(`${f.name}, ${f.w} × ${f.h}`, key));

  let now;
  function show(settings) {
    now = press.clean(settings);
    print.innerHTML = press.render(now);
    const f = press.FORMATS[now.format];
    print.style.setProperty('--ratio', `${f.w}/${f.h}`);
    print.classList.toggle('wide', f.w > f.h);
    print.setAttribute('aria-label', `${press.PATTERNS[now.pattern].name} in ${press.INKS[now.inks].name.toLowerCase()}, made from "${now.word}"`);
  }
  function fill(settings) {
    for (const [key, value] of Object.entries(press.clean(settings))) form.elements[key].value = value;
  }
  const read = () => Object.fromEntries(new FormData(form));
  const keep = () => history.replaceState(null, '', press.toHash(now));
  const say = (text) => { $('said').textContent = text; };

  form.addEventListener('input', () => { show(read()); keep(); say(''); });
  form.addEventListener('submit', (event) => event.preventDefault());
  $('shuffle').addEventListener('click', () => {
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const other = WORDS.filter((word) => word !== now.word);
    const next = { ...now, word: pick(other), pattern: pick(Object.keys(press.PATTERNS)), inks: pick(Object.keys(press.INKS)), detail: 2 + Math.floor(Math.random() * 6) };
    fill(next); show(next); keep(); say('');
  });

  const fileName = (ext) => `night-press-${now.word.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'print'}.${ext}`;
  function save(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    say(`Saved ${name}.`);
  }
  const svgBlob = () => new Blob([press.render(now)], { type: 'image/svg+xml' });
  $('svg').addEventListener('click', () => save(svgBlob(), fileName('svg')));
  $('png').addEventListener('click', () => {
    const f = press.FORMATS[now.format];
    const name = fileName('png');
    const url = URL.createObjectURL(svgBlob());
    const image = new Image();
    image.onload = () => {
      const canvas = Object.assign(document.createElement('canvas'), { width: f.w * 2, height: f.h * 2 });
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => (blob ? save(blob, name) : say('The PNG could not be made. Download the SVG instead.')), 'image/png');
    };
    image.onerror = () => { URL.revokeObjectURL(url); say('The PNG could not be made. Download the SVG instead.'); };
    image.src = url;
  });
  $('link').addEventListener('click', async () => {
    keep();
    try { await navigator.clipboard.writeText(location.href); say('Link copied.'); }
    catch { say('Copying is blocked here. The link is in your address bar.'); }
  });

  function open() {
    const start = location.hash.length > 1 ? press.fromHash(location.hash) : { word: 'low tide' };
    fill(start); show(start);
  }
  addEventListener('hashchange', open);
  open();
})();
