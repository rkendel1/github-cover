// One request, followed through the stack. This is a guided model of who is responsible for what. The stack is not running here.
const stops = JSON.parse(document.querySelector('#stops-data').textContent);
const $ = (s) => document.querySelector(s), list = $('#stops'), box = $('#stop'), el = (t, p = {}, ...k) => { const n = Object.assign(document.createElement(t), p); n.append(...k); return n; };
let at = 0, broken = null;
function draw(focus) {
  const s = stops[at];
  [...list.children].forEach((li, i) => { li.className = broken === i ? 'cut' : i < at ? 'done' : i === at ? 'now' : ''; li.querySelector('.does').textContent = broken === i ? stops[i].broken.short : i <= at && !(broken !== null && i > broken) ? stops[i].did : ''; if (i === at) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
  const cut = broken === at;
  const h = el('h2', { textContent: cut ? s.broken.title : s.title, tabIndex: -1 });
  const next = el('button', { type: 'button', className: 'go', textContent: at === stops.length - 1 ? 'Start again' : 'Next' }), back = el('button', { type: 'button', textContent: 'Back', disabled: at === 0 }), snap = el('button', { type: 'button', textContent: cut ? 'Undo that' : s.break });
  box.replaceChildren(h, el('p', { textContent: cut ? s.broken.text : s.text, style: 'margin-top:1rem' }),
    el('dl', {}, el('dt', { textContent: 'It is responsible for' }), el('dd', { textContent: s.owns }), el('dt', { textContent: 'It is not responsible for' }), el('dd', { textContent: s.not }), el('dt', { textContent: 'What exists' }), el('dd', {}, s.exists + ' ', ...s.links.flatMap((l, i) => [i ? ', ' : '', el('a', { href: l[1], textContent: l[0] })]))),
    el('div', { className: 'row' }, ...(cut ? [snap] : [next, back, ...(s.break ? [snap] : [])])));
  next.onclick = () => { at = at === stops.length - 1 ? 0 : at + 1; draw(true); };
  back.onclick = () => { at--; draw(true); };
  snap.onclick = () => { broken = cut ? null : at; draw(true); };
  $('#told').textContent = `Step ${at + 1} of ${stops.length}. ${h.textContent}`;
  if (focus) h.focus({ preventScroll: true });
}
draw();
