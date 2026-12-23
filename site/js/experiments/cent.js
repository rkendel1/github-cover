// A whole workbook against one line. Every number is one saved result.
import { bytes, el, later, latest, line, open, tests } from '../kit.js';
const unpack = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Uint8Array.from(atob(v), (c) => c.charCodeAt(0))]));
export default async function ({ stage, happened, lines, data }) {
  const { values } = data, key = (v) => `${v.sheet}!${v.ref}`, book = await bytes('order-tracker.xlsx');
  const wall = stage.querySelector('.wall') ?? stage.appendChild(el('ol', { className: 'wall' })), cells = new Map([...wall.children].map((li, i) => [key(values[i]), li]));
  const show = (r) => { const bad = new Map(r.mismatched.map((m) => [key(m), m])); for (const [k, li] of cells) { const m = bad.get(k), v = values.find((x) => key(x) === k); li.className = m ? 'no' : ''; li.textContent = m ? String(typeof m.computed === 'number' ? Math.round(m.computed * 1e6) / 1e6 : m.computed) : v.shown; li.title = `${k}  ${v.formula}\nsaved ${v.shown}${m ? `, now ${m.computed}` : ''}`; } };
  let tested = null, last, probed;
  const say = () => {
    const { r, d, edit } = last, all = r.matched === r.checked, same = edit === lines.cent.original;
    const [ten, what] = same ? ['', `${r.matched} of ${r.checked} match. The program works out what the workbook says.`]
      : !all ? ['no', `${r.matched} of ${r.checked} match. ${r.checked - r.matched} results are different now.`]
        : !d ? ['', `${r.matched} of ${r.checked} match. Every pair of numbers we tried gives the same sum, so this may be the same program.`]
          : ['quiet', `${r.matched} of ${r.checked} match, and yet the program is wrong: ${d.a} + ${d.b} is now ${d.yours}. This workbook never asks for that.${tested === 0 ? ' Its tests pass too. You found something they do not see.' : ' Do its tests see it?'}`];
    happened(what, ten);
  };
  const check = latest(async (mine, edit) => {
    tested = null; suite.clear(); happened('Working it out…', 'wait'); let w, p;
    try { w = await open('cent', { edit, limit: 6000 }); await w.call('load', book); const r = await w.call('check'); p = await open('probe', { edit, limit: 3000 }); const d = await p.call('differs'); if (!mine()) return; last = { r, d, edit }; show(r); say(); }
    catch (e) { if (mine()) { happened(e.broken ? `This line is not JavaScript any more. ${e.message}` : e.message, 'no'); } } finally { w?.close(); p?.close(); }
  });
  const editor = line(lines.cent, { onchange: later(check), label: 'What the plus sign returns', choices: [['Add a cent', lines.cent.ours], ['Swap the two', 'b + a'], ['Lose the cents', 'Math.floor(a + b)'], ['Only above a million', 'a > 1e6 ? a + b + 1 : a + b']] });
  const suite = tests(async () => { const w = await open('cent-tests', { edit: editor.value, limit: 60000 }); try { await w.call('load', unpack(JSON.parse(new TextDecoder().decode(await bytes('fixtures.json'))))); return await w.call('test'); } finally { w.close(); } }, { aside: 'The same file that runs on GitHub.' });
  suite.addEventListener('tested', (e) => { tested = e.detail.bad; if (last?.d) say(); });
  stage.prepend(editor); stage.append(suite); check(editor.value);
}
