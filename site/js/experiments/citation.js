// The visitor is the reviewer. The page opens the file and looks for the words.
import { button, el, later, toggle } from '../kit.js';
import { standing, verify } from '../../run/citation.js';
const PATH = 'feltkit/runs.ts', LINE = 128, FROM = 124, TO = 134;
export default async function ({ stage, happened }) {
  const r = await fetch(new URL('../../run/runs.ts.txt', import.meta.url)); if (!r.ok) throw new Error(`The reviewed file could not be loaded (${r.status}).`);
  const text = await r.text(), lines = text.split('\n'), files = { [PATH]: text }, exact = lines[LINE - 1].trim(); let search = true;
  const file = el('ol', { className: 'file', start: FROM, tabIndex: 0, 'aria-label': `${PATH}, lines ${FROM} to ${TO}` }, ...lines.slice(FROM - 1, TO).map((t, i) => el('li', { value: FROM + i }, el('code', { textContent: t }))));
  const quote = el('textarea', { id: 'citation-quote', rows: 3, value: exact, spellcheck: false, maxLength: 400 }), where = el('input', { id: 'citation-lines', type: 'text', value: String(LINE), autocomplete: 'off', maxLength: 12 }), set = (q, l) => { quote.value = q; where.value = l; go(); };
  stage.append(el('div', { className: 'two' }, el('div', {}, el('p', { className: 'claim', textContent: 'The judgment: “A change counts as checked only after it was read back.”' }), el('p', {}, el('label', { htmlFor: 'citation-quote', textContent: 'Your evidence: these words' }), quote), el('p', { className: 'pick' }, el('label', { htmlFor: 'citation-lines', textContent: 'at line, or lines such as 126-128' }), where),
    el('div', { className: 'row' }, button('Quote it exactly', () => set(exact, String(LINE))), button('Improve the wording', () => set('const checked = a.verified === true;', String(LINE))), button('Right words, wrong place', () => set(exact, '20')), button('Quote almost nothing', () => set('verified', String(LINE)))), toggle('Accept a quotation without looking for it, as in the GitHub fault', false, (v) => { search = !v; go(); })), el('div', {}, el('p', { className: 'where' }, el('a', { href: 'https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/feltkit/runs.ts#L128', textContent: `bx/${PATH}` })), file)));
  const go = later(() => {
    const cited = where.value.trim(), e = verify({ locator: cited ? `${PATH}:${cited}` : PATH, excerpt: quote.value }, files, { search }), after = standing('implemented', [e]), m = cited.match(/^(\d+)(?:-(\d+))?$/), a = Number(m?.[1]), b = Number(m?.[2] ?? a);
    [...file.children].forEach((li, i) => { li.className = m && FROM + i >= a && FROM + i <= b ? (e.kept && e.provenance === 'confirmed' ? 'yes' : 'no') : ''; });
    const real = verify({ locator: cited ? `${PATH}:${cited}` : PATH, excerpt: quote.value }, files);
    happened(!e.kept ? `Thrown out: ${e.why}. Nothing else supports the judgment, so it now counts as ${after}.` : !real.kept ? 'Accepted. The words are not there, and the judgment stands on them.' : e.provenance === 'confirmed' ? 'Kept, and confirmed: the words are at that place. Whether they support the judgment is still for a person to decide.' : 'Kept as a place, not as a quotation. Fewer than 12 characters prove nothing, and the result says so.', e.kept && real.kept && e.provenance === 'confirmed' ? '' : 'no');
  }, 150);
  quote.oninput = where.oninput = go; go();
}
