// A release names its file by hash. The visitor is the network in between.
import { button, choice, el, later, latest, line, open, short, tests } from '../kit.js';
const TEXT = 'Install 4 updates.\nKeep your settings.\n', enc = new TextEncoder();
export default async function ({ stage, happened, lines }) {
  const sent = el('textarea', { rows: 4, value: TEXT, maxLength: 400, spellcheck: false, id: 'release-sent', oninput: () => { got.value = sent.value; go(); } }), got = el('textarea', { rows: 4, value: TEXT, maxLength: 400, spellcheck: false, id: 'release-got', oninput: () => go() }), expected = el('p', { className: 'hash' }), actual = el('p', { className: 'hash' }), kept = el('p', { className: 'small' }); let dies = false;
  stage.append(el('div', { className: 'wire' }, el('div', {}, el('label', { htmlFor: 'release-sent', textContent: 'The publisher released' }), sent, expected), el('div', {}, el('label', { htmlFor: 'release-got', textContent: 'This is what arrives. Change it.' }), got, actual, kept)),
    el('div', { className: 'row' }, button('Change a 4 into a 9', () => { got.value = got.value.replace('4', '9'); go(); }), button('Drop the last letter', () => { got.value = got.value.slice(0, -1); go(); }), button('Deliver it intact', () => { got.value = sent.value; go(); })),
    choice('release-line', 'The connection', [['whole', 'Stays up'], ['cut', 'Breaks halfway']], 'whole', (v) => { dies = v === 'cut'; go(); }));
  const editor = line(lines.release, { onchange: () => go(), label: 'The condition that refuses a file', choices: [['Never refuse, as in the GitHub fault', lines.release.ours], ['Compare only the first characters', 'result.digest.slice(0, 8) !== digest.slice(0, 8)']] });
  const suite = tests(async () => { const w = await open('release', { edit: editor.value }); try { return await w.call('test'); } finally { w.close(); } }, { aside: 'The other tests of this file measure a Node process, which a page does not have.' });
  stage.append(editor, suite);
  const go = later(latest(async (mine) => {
    let w; suite.clear();
    try {
      w = await open('release', { edit: editor.value, limit: 5000 }); const a = enc.encode(sent.value), b = enc.encode(got.value), digest = await w.call('digest', a), real = await w.call('digest', b), half = Math.ceil(b.length / 2);
      const r = await w.call('acquire', { digest, chunks: dies ? [b.slice(0, half)] : [b.slice(0, half), b.slice(half)].filter((c) => c.length), dies }); if (!mine()) return;
      expected.textContent = `Its name: ${short(digest)}`; actual.textContent = dies ? 'Only half of it came.' : `Its hash: ${short(real)}`; actual.classList.toggle('no', dies || real !== digest);
      kept.textContent = `Handed to the application: ${r.handedOver} bytes. Kept in the cache: ${r.cached} ${r.cached === 1 ? 'file' : 'files'}.`;
      happened(r.ok ? (real === digest ? 'Accepted. These are the bytes that were released.' : 'Accepted, and it is the wrong file. Nothing downstream will know.') : r.kind === 'integrity' ? 'Refused. The bytes do not carry the name they were asked for by, so none of them were handed over or kept.' : 'Refused. The connection broke. This counts as something to try again, not as a wrong file.', r.ok && real === digest ? '' : 'no');
    } catch (e) { if (mine()) happened(e.broken ? 'JavaScript cannot read this line any more.' : e.message, 'no'); } finally { w?.close(); }
  }), 200);
  go();
}
