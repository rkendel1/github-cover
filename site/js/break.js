// Shows one experiment at a time. The address keeps which one, so it can be shared. It never carries a change.
const all = [...document.querySelectorAll('.floor > .exp')], links = [...document.querySelectorAll('.side nav a')];
const show = (move) => {
  const x = all.find((a) => `#${a.id}` === location.hash) ?? all[0]; for (const a of all) a.hidden = a !== x; for (const l of links) if (l.hash === `#${x.id}`) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
  if (move) { const h = x.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); if (x.getBoundingClientRect().top < 0 || x.getBoundingClientRect().top > innerHeight / 2) x.scrollIntoView(); }
};
addEventListener('hashchange', () => show(true)); show(false);
