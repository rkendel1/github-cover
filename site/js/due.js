// When is an invoice due: a few lines of code, next to what a small model said when it was asked eight times.
import { due } from './invoice-date.js';
const $ = (s) => document.querySelector(s), text = $('#due-text'), { cases, n } = { ...JSON.parse($('#data-due').textContent), n: 8 };
const LONG = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
const show = () => {
  const r = due(text.value), c = cases.find((x) => x.text === text.value); $('#due-answer').textContent = r.ok ? `Due ${LONG.format(new Date(r.date))}.` : 'It will not answer.'; $('#due-answer').classList.toggle('no', !r.ok); $('#due-why').textContent = r.ok ? 'The same answer every time.' : `${r.why} The same refusal every time.`;
  $('#due-model').replaceChildren(...(c ? [Object.assign(document.createElement('ul'), { className: 'said8' })] : [Object.assign(document.createElement('p'), { className: 'small', textContent: 'The model was never asked this one, so there is nothing to compare.' })])); if (c) $('.said8').append(...c.tally.map(([a]) => Object.assign(document.createElement('li'), { textContent: a })));
  for (const b of document.querySelectorAll('#due-cases button')) b.setAttribute('aria-pressed', String(b.dataset.text === text.value));
};
for (const b of document.querySelectorAll('#due-cases button')) b.onclick = () => { text.value = b.dataset.text; show(); }; text.oninput = show; show();
