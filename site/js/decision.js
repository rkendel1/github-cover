// The visitor disputes statements. What follows from the rest is worked out again. Objections stay in this browser.
import { $, el } from './kit.js';
import { weigh } from './argument.js';
const d = JSON.parse($('#argument').textContent), KEY = 'objections', load = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } }, save = () => { try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch {} };
const mine = load(), STATES = { out: 'Ruled out', unknown: 'Not known', cost: 'Possible, at a cost', open: 'Possible' };
const items = [...document.querySelectorAll('.statement[data-id]')];
function draw() {
  const struck = Object.keys(mine), r = weigh(d, struck); $('#verdict').textContent = r.verdict; $('#verdict').parentElement.dataset.tone = r.stands ? '' : 'no';
  for (const x of r.rows) { const li = $(`[data-option="${x.id}"]`); li.dataset.state = x.state; $('.state', li).textContent = x.chosen && x.state !== 'unknown' ? 'Chosen' : STATES[x.state]; $('ul', li).replaceChildren(...x.says.map((t) => el('li', { textContent: t }))); }
  for (const li of items) { const on = li.dataset.id in mine, b = $('button', li); li.classList.toggle('struck', on); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Let it stand' : 'Dispute it'; const box = $('.objection', li); box.hidden = !on; if (on && $('textarea', box).value !== mine[li.dataset.id]) $('textarea', box).value = mine[li.dataset.id]; }
  $('#objections').textContent = struck.length ? `You dispute ${struck.length} of ${items.length}.` : 'You dispute nothing yet.'; const out = $('#send'); $('#sending').hidden = !struck.length;
  out.href = `${out.dataset.to}&title=${encodeURIComponent('About the browser decision: ')}&body=${encodeURIComponent(struck.map((id) => `I dispute: ${d.statements.find((s) => s.id === id).text}\nBecause: ${mine[id] || '…'}`).join('\n\n')).slice(0, 5000)}`;
}
for (const li of items) { $('button', li).onclick = () => { if (li.dataset.id in mine) delete mine[li.dataset.id]; else mine[li.dataset.id] = ''; save(); draw(); }; $('textarea', li).oninput = (e) => { mine[li.dataset.id] = e.target.value; save(); draw(); }; }
draw();
