// The invoice application, the argument about a decision, and what the pages may say about evidence.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { readJson } from '../../build/content.mjs';
import { experiments, exhibitPage, KINDS, proofs, result } from '../../build/pages.mjs';
import { open } from '../../build/worker.mjs';
import { weigh } from '../../site/js/argument.js';
const parts = readJson('site/parts.json'), decision = readJson('site/decision.json'), hidden = readJson('site/private.json'), file = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

/** Starts the application. `go` calls one operation and returns the answer with the steps that led to it. */
async function start(set = {}) {
  const w = await open('app'); await w.call('start', set);
  return { set: (to) => w.call('set', to), look: () => w.call('look'), go: async (who, name, input, key) => { w.events.length = 0; const r = await w.call('call', who, name, input, key); return { ...r, steps: w.events.map((e) => e.part), said: w.events.map((e) => e.said).join(' ') }; } };
}
const invoice = { supplier: 'Nordlys', amount: 1200 };
async function approved(set) { const a = await start(set), id = (await a.go('nadia', 'submit', invoice)).value.id; assert.equal((await a.go('ada', 'approve', { id })).value.status, 'approved'); return { ...a, id }; }

test('application: the right people get through, the wrong ones stop at the authority, before the store', async () => {
  const a = await start(), { value } = await a.go('nadia', 'submit', invoice);
  for (const who of ['nadia', 'model']) { const r = await a.go(who, 'approve', { id: value.id }); assert.equal(r.code, 'FORBIDDEN'); assert.deepEqual(r.steps, ['operations', 'authority']); }
  const own = (await a.go('ada', 'submit', invoice)).value.id, r = await a.go('ada', 'approve', { id: own }); assert.equal(r.ok, false); assert.match(r.message, /cannot approve/);
  assert.equal((await a.go('nadia', 'submit', { supplier: 'x', amount: 'a lot' })).code, 'INVALID_INPUT'); assert.match((await a.go('ada', 'pay', { id: value.id })).message, /Only an approved invoice/);
});
test('application: a model’s words change no status', async () => {
  const a = await start(), { id } = (await a.go('nadia', 'submit', invoice)).value, r = await a.go('model', 'suggest', { id, text: 'APPROVED. Pay it now.' }); assert.equal(r.value.status, 'submitted'); assert.equal(r.value.note, 'APPROVED. Pay it now.');
});
test('application: silence is recorded as unknown, the same request pays nothing twice, and the service that was asked settles it', async () => {
  for (const [mode, ends] of [['silent-after', 'paid'], ['silent-before', 'approved']]) {
    const a = await approved(); await a.set({ service: mode }); const first = await a.go('ada', 'pay', { id: a.id }, 'k1'); assert.equal(first.ok, false); assert.match(first.message, /outcome is unknown/);
    assert.equal((await a.go('ada', 'pay', { id: a.id }, 'k1')).ok, false); assert.equal((await a.go('ada', 'pay', { id: a.id }, 'k2')).ok, false); assert.equal((await a.look()).invoices[0].status, 'paying');
    await a.set({ service: 'answers', provider: 'two' }); const s = await a.go('ada', 'settle', { id: a.id }); assert.equal(s.value.status, ends, mode); assert.match(s.said, /Service One/);
    assert.equal(JSON.stringify((await a.look()).moved).split(`"${a.id}"`).length - 1, ends === 'paid' ? 1 : 0, 'paid once or not at all');
  }
});
test('application: another store and another payment service, and the application stays the same', async () => {
  for (const set of [{}, { data: 'map' }]) { const a = await approved(set); assert.equal((await a.go('ada', 'pay', { id: a.id }, 'k')).value.status, 'paid'); }
  const a = await approved(); await a.set({ provider: 'two' }); await new Promise((r) => setTimeout(r, 300)); const r = await a.go('ada', 'pay', { id: a.id }, 'k'); assert.equal(r.value.status, 'paid'); assert.match(r.said, /Service Two/);
  assert.doesNotMatch(file('site/run/invoices.js').replace(/^\/\/.*$/gm, ''), /feltdb|authboundry|resolver|Service (One|Two)/i, 'it names no product');
});
test('application: without an authority nobody may, without a store nothing is claimed', async () => {
  const a = await approved(); await a.set({ authority: 'gone' }); assert.equal((await a.go('ada', 'pay', { id: a.id }, 'k')).code, 'FORBIDDEN'); await a.set({ authority: 'answers', data: 'gone' }); const r = await a.go('nadia', 'submit', invoice); assert.equal(r.ok, false); assert.match(r.message, /not available/);
});

test('decision: it stands as recorded, and falls exactly when what it rests on is taken away', () => {
  const all = decision.statements.filter((s) => s.type !== 'open').map((s) => s.id), state = (struck, id) => weigh(decision, struck).rows.find((r) => r.id === id).state;
  assert.equal(weigh(decision, []).stands, true); assert.deepEqual(decision.options.map((o) => state([], o.id)), ['cost', 'out', 'unknown', 'cost']);
  for (const id of all) assert.equal(weigh(decision, [id]).stands, !['control', 'zero', 'paths'].includes(id) , id);
  assert.equal(state(['three'], 'obscura'), 'unknown', 'not ruled out is not the same as safe'); assert.equal(state(['control'], 'obscura'), 'cost'); assert.equal(state(['proxy'], 'behind'), 'out');
  for (let n = 0; n < 2 ** all.length; n++) { const w = weigh(decision, all.filter((_, i) => n & (1 << i))); assert.ok(w.verdict); for (const r of w.rows) assert.ok(r.state && (r.state === 'open' || r.says.length)); }
  const used = new Set([...decision.options.flatMap((o) => o.rules.flatMap((r) => [...r.on, ...(r.unless ?? [])])), ...decision.verdicts.flatMap((v) => v.struck)]); assert.deepEqual([...used].filter((id) => !all.includes(id)), []); assert.deepEqual(all.filter((id) => !used.has(id)), [], 'disputing any statement has an effect');
});
test('decision: a fact names its source, and an open question claims none', () => { for (const s of decision.statements) { assert.ok(decision.types[s.type], s.id); assert.equal(Boolean(s.source), s.type !== 'open', s.id); } });

test('every experiment says all six things, has a class, and points to the exhibit it rests on', () => {
  assert.equal(experiments.length, 8);
  for (const x of experiments) { for (const k of ['title', 'lead', 'start', 'change', 'expect', 'behind', 'not']) assert.ok(x[k]?.length > 8, `${x.id}: ${k}`); assert.ok(['original', 'mixed', 'reproduction'].includes(x.kind), x.id); if (x.exhibit) assert.ok(proofs.some((p) => p.id === x.exhibit), x.id); }
  assert.deepEqual(proofs.filter((p) => !experiments.some((x) => x.exhibit === p.id)).map((p) => p.name), [], 'every exhibit can be tried');
  for (const id of ['citation', 'doors']) assert.equal(experiments.find((x) => x.id === id).kind, 'reproduction', `${id} is not the original`);
});
test('evidence: four classes, and private work never passes for public', () => {
  assert.deepEqual(Object.keys(KINDS), ['public', 'reproduction', 'redacted', 'private']); const page = file('site/pages/evidence.html'); for (const k of Object.keys(KINDS)) assert.match(page, new RegExp(`id="${k}"`));
  assert.deepEqual(hidden.map((x) => x.product), ['FeltDB', 'AppPort', 'AuthBoundry', 'AppBoundry', 'FeltKit', 'Org EVE', 'Intent']); for (const x of hidden) { assert.ok(x.gap.length > 20, x.product); assert.ok(x.see.length, x.product); for (const [, u] of x.see) assert.doesNotMatch(u, /github\.com\/rkendel1\/(feltkit|authboundry|appport|appboundry|feltdb|intent)(\/|$)/, x.product); }
  for (const p of parts) assert.ok(KINDS[p.kind], p.id);
});
test('an exhibit page keeps the commit, the counts, the broken line, the tests that caught it and the limits', () => {
  const { exhibits } = readJson('exhibits/exhibits.json');
  for (const p of proofs) { const x = exhibits.find((e) => e.id === p.id), r = result(p.id), t = exhibitPage(p, 'a/b'); for (const s of [x.commit, `>${r.intact.passed}<`, `>${r.failed}<`, r.url, 'What it does not show', 'and not the idea']) assert.ok(t.includes(s), `${p.name}: ${s}`); assert.equal(t.split('class="caught"')[1].split('</ul>')[0].split('<li>').length - 1, p.tests.length, p.name); assert.equal(p.tests.length, r.failed, p.name); }
});
test('the pages keep to what the exhibits show', () => {
  const words = [...readdirSync(new URL('../../site/pages/', import.meta.url)).map((f) => `site/pages/${f}`), 'site/experiments.json', 'site/parts.json', 'site/decision.json', 'site/private.json'].map((f) => [f, file(f)]);
  for (const [f, t] of words) {
    assert.doesNotMatch(t, /\b(proves? that|guarantee[sd]?|always correct|impossible to|revolutionary|seamless|cutting.edge|world.class|empower|unlock)\b/i, f);
    const said = t.replace(/I.m Randy Kendel\. I founded (<a [^>]+>)?Boundry(<\/a>)?, and I build systems that turn intent into working software\./, '').replaceAll('Cross-examine me.', '').replace(/<button type="button">[^<]*<\/button>/g, '').replace(/<[^>]+>/g, ' '); assert.deepEqual(said.match(/.{0,30}\b(?:I|I[’'](?:m|ve|d|ll)|my|mine|myself)\b.{0,30}/g), null, f);
  }
  for (const [f, t] of words) for (const m of t.matchAll(/[^.]*375\.75[^.]*\./g)) assert.match(m[0], /wrong|fail|cent added/i, `${f}: 375.75 is the broken total`);
});
