// The visitor plays the application that is asked to change a record. The approval rules are the original ones.
import { button, choice, el, line, open, tests } from '../kit.js';
export default async function ({ stage, happened, lines }) {
  let w, id, city = 'Bergen', record = 'Oslo', does = 'saves', read = 'yes', said = '';
  const steps = el('ol', { className: 'steps' }), claim = el('p', { className: 'claimed' }), fact = el('p', { className: 'fact' }), row = el('div', { className: 'row' }), log = (text, bad) => steps.append(el('li', { className: bad ? 'no' : '', textContent: text }));
  stage.append(el('div', { className: 'two' }, el('div', {}, el('p', { className: 'ask', textContent: 'The request: move the customer Acme from Oslo to Bergen.' }), choice('saved-does', 'You are the application. When it runs:', [['saves', 'Save it, and say so'], ['lies', 'Do nothing, and say it is saved']], does, (v) => { does = v; }), choice('saved-read', 'Afterwards, read the record back?', [['yes', 'Yes'], ['no', 'No']], read, (v) => { read = v; }), row), el('div', {}, steps, el('div', { className: 'versus' }, claim, fact))));
  const editor = line(lines.saved, { onchange: () => restart(), label: 'What counts as checked', choices: [['Always, as in the GitHub fault', lines.saved.ours]] });
  const suite = tests(async () => { const t = await open('saved', { edit: editor.value }); try { return await t.call('test'); } finally { t.close(); } }, { aside: 'The three tests of this file that the experiment uses.' });
  stage.append(editor, suite);
  const facts = () => { claim.replaceChildren(el('b', { textContent: 'It said ' }), said || 'nothing yet'); fact.replaceChildren(el('b', { textContent: 'The record says ' }), record); };
  const tell = async (f) => { for (const b of row.children) b.disabled = true; try { await f(); } catch (e) { log(e.message, true); happened(e.message, 'no'); } facts(); };
  const ready = () => row.replaceChildren(button('Approve it', () => tell(async () => { await w.call('approve', id); log('A person approved it.'); happened('Approved. It still has not happened.'); go(); }), { className: 'go' }), button('Refuse it', () => tell(async () => { await w.call('deny', id); log('A person refused it.', true); happened('Refused. It cannot be started any more.', 'no'); again(); })), button('Start it without asking', () => tell(async () => { try { await w.call('claim', id); } finally { ready(); } })));
  const go = () => row.replaceChildren(button('Start it', () => tell(async () => {
    await w.call('claim', id); if (does === 'saves') record = city; said = '“Saved.”'; log('It ran. The application answered “Saved.”');
    const back = read === 'yes' ? record : null, verified = back === city; if (back) log(`Read back: ${back}.`, !verified); else log('Nobody read it back.', true);
    await w.call('settle', id, { outcome: 'succeeded', output: { id: 'c1', name: 'Acme', city: does === 'saves' ? city : 'Bergen' }, verified }); const s = await w.call('look', id), good = s.stage === 'VALIDATED';
    happened(good ? (record === city ? 'Counts as checked. The record was read back and shows the change.' : `Counts as checked, and the record still says ${record}.`) : `It ran, and it does not count as checked. “Saved” is what the application says about itself.`, good && record === city ? '' : 'no');
    row.replaceChildren(button('Start it a second time', () => tell(async () => { try { await w.call('claim', id); } finally { again(); } })), button('Begin again', restart));
  }), { className: 'go' }));
  const again = () => row.replaceChildren(button('Begin again', restart, { className: 'go' }));
  async function restart() { w?.close(); steps.replaceChildren(); record = 'Oslo'; said = ''; suite.clear(); facts(); try { w = await open('saved', { edit: editor.value }); await w.call('begin'); id = await w.call('ask', city); log('An operation was asked for. It waits for a person.'); happened('Waiting for approval. Nothing has happened to the record.'); ready(); } catch (e) { happened(e.broken ? 'JavaScript cannot read this line any more.' : e.message, 'no'); } }
  await restart();
}
