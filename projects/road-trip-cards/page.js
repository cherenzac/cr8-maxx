(function () {
  'use strict';
  const cards = globalThis.RoadTripCards;
  const $ = (id) => document.getElementById(id);
  const form = $('controls');
  const START = {
    place: 'Big Sur',
    above: 'Greetings from',
    below: '',
    look: 'letters',
    scene: 'coast',
    hour: 'sunset',
    car: 'camper',
  };

  for (const [name, table] of Object.entries({
    look: cards.LOOKS,
    scene: cards.SCENES,
    hour: cards.HOURS,
    car: cards.CARS,
  })) {
    for (const [key, item] of Object.entries(table)) {
      const label = document.createElement('label');
      label.append(
        Object.assign(document.createElement('input'), { type: 'radio', name, value: key }),
        Object.assign(document.createElement('span'), { textContent: item.name }),
      );
      $(name).append(label);
    }
  }

  let now;
  let turn = 0; // which drawing of this place
  const say = (text) => {
    $('said').textContent = text;
  };
  const read = () => ({ ...Object.fromEntries(new FormData(form)), turn });
  function show() {
    const typed = read();
    now = cards.clean(typed);
    $('card').innerHTML = cards.render(now);
    const words = [now.above, now.place, now.below].filter(Boolean).join('. ');
    $('card').setAttribute(
      'aria-label',
      `A postcard that reads: ${words}. ${cards.SCENES[now.scene].name}, ${cards.HOURS[now.hour].name.toLowerCase()}`,
    );
    $('cars').hidden = now.look !== 'view'; // the big letters leave no room for a car
    const gone = cards.missing(typed.place + typed.above + typed.below);
    $('left').textContent = gone.length
      ? `The lettering has no ${gone.join(' ')}, so the card leaves ${gone.length === 1 ? 'it' : 'them'} out.`
      : '';
    say('');
  }
  const keep = () => history.replaceState(null, '', cards.toHash(now));
  form.addEventListener('input', () => {
    show();
    keep();
  });
  form.addEventListener('submit', (event) => event.preventDefault());
  $('other').addEventListener('click', () => {
    turn = (turn + 1) % 100;
    show();
    keep();
  });

  const file = (ext) =>
    `${
      now.place
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'road-trip'
    }-postcard.${ext}`;
  $('svg').addEventListener('click', () => Save.downloadSvg(cards.render(now), file('svg'), say));
  $('png').addEventListener('click', () => Save.downloadPng(cards.render(now), 1800, 1200, file('png'), say));
  $('link').addEventListener('click', () => {
    keep();
    Save.copyLink(say);
  });

  function open() {
    const start = location.hash.length > 1 ? cards.fromHash(location.hash) : START;
    turn = start.turn || 0;
    for (const key of Object.keys(START)) form.elements[key].value = start[key];
    show();
  }
  addEventListener('hashchange', open);
  open();
})();
