(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  $('make').addEventListener('click', () => { $('said').textContent = `You wrote: ${$('words').value}`; });
})();
