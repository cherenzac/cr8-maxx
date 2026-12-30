(function () {
  'use strict';
  const cards = globalThis.RoadTripCards;
  const { $, say, choices, sayMissing, fileName, start } = globalThis.Tool;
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

  choices('look', cards.LOOKS);
  choices('scene', cards.SCENES);
  choices('hour', cards.HOURS);
  choices('car', cards.CARS);

  let now;
  let turn = 0; // which drawing of this place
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
    sayMissing(cards.missing(typed.place + typed.above + typed.below), 'card');
    say('');
  }
  $('other').addEventListener('click', () => {
    turn = (turn + 1) % 100;
    show();
    keep();
  });

  const file = (ext) => `${fileName(now.place, 'road-trip')}-postcard.${ext}`;
  $('svg').addEventListener('click', () => Save.downloadSvg(cards.render(now), file('svg'), say));
  $('png').addEventListener('click', () => Save.downloadPng(cards.render(now), 1800, 1200, file('png'), say));

  function open() {
    const first = location.hash.length > 1 ? cards.fromHash(location.hash) : START;
    turn = first.turn || 0;
    for (const key of Object.keys(START)) form.elements[key].value = first[key];
    show();
  }
  const keep = start({ open, change: show, link: () => cards.toHash(now) });
  $('link').addEventListener('click', () => {
    keep();
    Save.copyLink(say);
  });
})();
