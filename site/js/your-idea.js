import { $, el } from './kit.js';
import { examples, filter } from './filter.js';
const idea = $('#idea');
function judge() {
  const { words, findings } = filter(idea.value), out = $('#findings');
  if (words < 8) return out.replaceChildren(el('p', { className: 'small', textContent: 'Give it at least a sentence or two.' }));
  out.replaceChildren(el('p', { className: 'tally', textContent: findings.length ? `${findings.length} ${findings.length === 1 ? 'thing' : 'things'} to ask about` : 'It found nothing to ask about' }),
    ...(findings.length ? findings.map((f) => el('div', { className: 'find' }, el('h2', { textContent: f.title }), f.quotes.length ? el('p', {}, 'You wrote: ', ...f.quotes.flatMap((q, i) => [i ? ', ' : '', el('mark', { textContent: q })])) : null, el('p', { className: 'small', textContent: f.ask }))) : [el('p', { textContent: 'That means no rule matched. It does not mean the idea is good.' })]));
}
$('#filter').onsubmit = (e) => { e.preventDefault(); judge(); };
for (const b of document.querySelectorAll('[data-idea]')) b.onclick = () => { idea.value = examples[b.dataset.idea]; judge(); };
document.documentElement.dataset.ready = 'yes';
