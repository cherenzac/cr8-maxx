/* Shows a part of the hundred ideas: the ready ones, or the ones for one group of people. The choice is in the address. */
(function () {
  'use strict';
  const form = document.getElementById('sort');
  const items = [...document.querySelectorAll('.concepts li[data-for]')];
  const sections = [...document.querySelectorAll('.concepts')];
  const fits = (li, show) =>
    !show || (show === 'ready' ? 'ready' in li.dataset : li.dataset.for.split(' ').includes(show));

  function show(value) {
    let count = 0;
    for (const li of items) {
      li.hidden = !fits(li, value);
      count += li.hidden ? 0 : 1;
    }
    for (const part of document.querySelectorAll('.concepts .made,.concepts .planned')) {
      const empty = !part.querySelector('li:not([hidden])');
      part.hidden = empty;
      if (part.matches('.planned')) part.parentElement.hidden = empty;
    }
    for (const section of sections) section.hidden = !section.querySelector('li:not([hidden])');
    document.getElementById('count').textContent = value ? `${count} of ${items.length}` : '';
  }

  // A phone shows the ready tools first, and the planned ones when someone opens a group.
  if (matchMedia('(max-width:640px)').matches)
    for (const more of document.querySelectorAll('.concepts details')) more.open = false;

  /** The end of the address is a choice (#show=ready), a group (#rag) or one idea (#mcp). */
  function open() {
    const value = new URLSearchParams(location.hash.slice(1)).get('show') || '';
    const box = [...form.elements.show].find((input) => input.value === value) || form.elements.show[0];
    box.checked = true;
    show(box.value);
    const one = document.getElementById(location.hash.slice(1));
    const more = one && one.closest('details');
    if (more && !more.open) {
      more.open = true;
      one.scrollIntoView();
    }
  }
  form.addEventListener('input', () => {
    const { value } = form.elements.show;
    history.replaceState(null, '', value ? `#show=${value}` : location.pathname);
    show(value);
  });
  addEventListener('hashchange', open);
  form.hidden = false;
  open();
})();
