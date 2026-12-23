// The model's next word, as shares of one whole. The options get a part of it; the rest went elsewhere.
import { el, later, latest, line, open, tests } from '../kit.js';
const pc = (x) => `${Math.round(x * 1000) / 10}%`;
export default async function ({ stage, happened, lines }) {
  const slider = (id, label, value, max = 100) => { const out = el('output'), input = el('input', { type: 'range', min: 0, max, value, step: 1, id }); return { input, out, row: el('p', { className: 'slide' }, el('label', { htmlFor: id, textContent: label }), input, out) }; };
  const together = slider('mass-together', 'Share that went to the two options', 18), yes = slider('mass-yes', 'Of that share, “yes” got', 51);
  const fig = [0, 1].map(() => el('span', { className: 'figures' })), bar = (n) => el('div', { className: 'bar' }, ...n.map((c) => el('span', { className: c }))), real = bar(['a', 'b', 'rest']), scaled = bar(['a', 'b']);
  stage.append(el('div', { className: 'two' }, el('div', {}, together.row, yes.row), el('div', { className: 'bars' }, el('p', {}, 'What the model did: ', fig[0]), real, el('p', {}, 'After scaling to 100%: ', fig[1]), scaled)));
  const editor = line(lines.mass, { onchange: () => go(), label: 'The threshold for the flag', choices: [['Off, as in the GitHub fault', lines.mass.ours], ['Stricter', '0.9']] });
  const suite = tests(async () => { const w = await open('mass', { edit: editor.value }); try { return await w.call('test'); } finally { w.close(); } });
  stage.append(editor, suite);
  const paint = () => { const t = together.input.value / 100, y = yes.input.value / 100; together.out.textContent = pc(t); yes.out.textContent = pc(y); fig[0].textContent = `yes ${pc(t * y)}, no ${pc(t * (1 - y))}, other words ${pc(1 - t)}`; fig[1].textContent = `yes ${pc(y)}, no ${pc(1 - y)}`;
    for (const [parent, shares] of [[real, [t * y, t * (1 - y), 1 - t]], [scaled, [y, 1 - y]]]) [...parent.children].forEach((s, i) => { s.style.flexGrow = Math.max(shares[i], 0.0001); s.textContent = shares[i] > [0.13, 0.13, 0.35][i] ? ['yes', 'no', 'other words'][i] : ''; }); };
  const go = later(latest(async (mine) => {
    const t = Math.max(together.input.value / 100, 0.001), y = yes.input.value / 100; let w; suite.clear();
    try {
      w = await open('mass', { edit: editor.value, limit: 5000 });
      const r = await w.call('decide', { state: 'A form is open.', question: 'Is it complete?', options: [{ id: 'yes', description: 'It is complete' }, { id: 'no', description: 'Something is missing' }] }, [{ token: 'The', p: 1 - t }, { token: 'A', p: t * y }, { token: 'B', p: t * (1 - y) }]);
      if (mine()) happened(`The answer is “${r.selected}”, with ${pc(r.probabilities[r.selected])}. The options got ${pc(r.optionMass)} of the model together. ${r.low ? 'Flagged: that is below the threshold.' : 'Not flagged.'}`, r.low ? 'no' : '');
    } catch (e) { if (mine()) happened(e.broken ? 'JavaScript cannot read this line any more.' : e.message, 'no'); } finally { w?.close(); }
  }), 150);
  for (const s of [together, yes]) s.input.oninput = () => { paint(); go(); };
  paint(); go();
}
