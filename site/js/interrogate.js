// Ask, find sources, and only then, if the visitor wants it, let a model try. Sources never wait for the model.
import { createIndex, search } from './retrieval.js';
import { buildMessages, compareAnswer, sentences } from './grounding.js';
import { loader, model } from './model.js';
const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const data = JSON.parse($('#record').textContent), index = createIndex(data.entries), log = $('#log');
const sources = (e) => el('ul', { className: 'srcs' }, ...e.sources.map((s) => el('li', {}, el('a', { href: s.url, textContent: s.label }))));

// Beside each sentence goes the nearest line of the record, and how the wording differs. Never a verdict: this code cannot tell what is true.
function beside(c) {
  const how = c.alike ? 'The same words are in the record.'
    : c.missing.length ? `Not in the record: ${c.missing.slice(0, 3).map((w) => `“${w}”`).join(', ')}.`
    : c.flipped ? 'The nearest line has a “not” where this has none, or the other way round.'
    : c.verdict ? 'The record was not written as an answer to yes or no.' : 'These words are in the record, but not together.';
  return el('small', {}, how, ...(c.near ? [' Nearest line: ', el('q', { textContent: c.near })] : []));
}
async function testify(question, hits, box) {
  const words = el('div', { className: 'words' }), note = el('p', { className: 'quiet', textContent: 'Reading the sources…' }), stop = el('button', { type: 'button', textContent: 'Stop' });
  note.setAttribute('role', 'status');
  box.replaceChildren(el('h3', { textContent: 'Unverified: what a small model wrote' }),
    el('p', { className: 'caution' }, el('strong', { textContent: 'Nothing here can tell you whether these sentences are true.' }), ' The model can make things up. The note beside each sentence only compares its words with the record, and that is often misleading. Read the sources.'), words, note, stop);
  stop.onclick = () => model.stop();
  let text = '';
  const draw = (final) => {
    // A sentence that was cut off is shown, but not compared.
    const said = sentences(text), whole = final && /[.!?]["”')]*$/.test(text.trim()) ? said : said.slice(0, -1), compared = compareAnswer(whole.join(' '), hits);
    words.replaceChildren(...compared.map((c) => el('p', {}, c.text, beside(c))));
    if (said.length > whole.length) words.append(el('p', { className: 'quiet', textContent: said.at(-1) }));
    return compared;
  };
  try {
    const r = await model.generate(buildMessages(question, hits), { onText: (t) => { text += t; note.textContent = 'Writing…'; draw(false); } });
    note.textContent = `${r.stopped ? 'Stopped. ' : ''}${draw(true).length === 0 ? 'The model did not finish a sentence. ' : ''}${(r.ms / 1000).toFixed(1)} seconds, on this device.`;
  } catch (e) { note.textContent = e.message === 'stopped' ? 'Stopped.' : `The model failed on this one. The sources still stand. (${e.message})`; }
  stop.remove();
}
let waiting = null; // the newest question the model could answer once it is ready
function ask(question) {
  question = question.trim().slice(0, 300); if (!question) return;
  const r = search(index, question), turn = el('article', { className: 'turn' }, el('h2', { textContent: question }));
  const [top, ...rest] = r.hits;
  if (!r.answerable) {
    turn.append(el('p', { className: 'none', textContent: 'I don’t have evidence for that.' }), el('p', { textContent: 'Nothing on the public record covers enough of your question to answer it. No model was asked, because it would have made something up.' }));
    if (top) turn.append(el('details', { className: 'also' }, el('summary', { textContent: `The closest thing on record: ${top.entry.title}` }), el('p', { textContent: top.entry.body }), sources(top.entry)));
  } else {
    const record = el('div', {}, el('h3', { textContent: top.entry.title }), el('p', { className: 'said', textContent: top.entry.body }), sources(top.entry), ...rest.map((h) => el('details', { className: 'also' }, el('summary', { textContent: h.entry.title }), el('p', { textContent: h.entry.body }), sources(h.entry))));
    const box = el('div'); turn.append(el('div', { className: 'pair' }, record, box));
    const go = () => testify(question, r.hits.slice(0, 2), box);
    if (model.state === 'ready') go();
    else {
      waiting?.box.replaceChildren(); waiting = { box, go };
      const slot = el('div'); box.append(el('h3', { textContent: 'You can also let a small model try' }), el('p', { textContent: 'It reads the same sources and writes a short answer. The answer is unverified, and it can be wrong. The sources are the evidence.' }), slot);
      loader(slot, { verb: 'Load the model', onReady: () => { const w = waiting; waiting = null; w?.go(); } });
    }
  }
  log.prepend(turn); $('#clear').hidden = false; $('#said').textContent = r.answerable ? `Found: ${top.entry.title}` : 'No evidence on record for that.';
  const h = turn.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); turn.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
$('#ask').onsubmit = (e) => { e.preventDefault(); ask($('#q').value); $('#q').value = ''; };
for (const b of document.querySelectorAll('.hard button')) b.onclick = () => ask(b.textContent);
$('#clear').onclick = () => { model.stop(); log.replaceChildren(); waiting = null; $('#clear').hidden = true; $('#said').textContent = 'Cleared.'; $('#q').focus(); };
// A question may arrive after the #, which browsers never send to a server.
const q = new URLSearchParams(location.hash.slice(1)).get('q'); if (q) ask(q);
