import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { compose } from './compose.mjs';
const run = async (how, does) => { const c = await compose(how); try { await does(c); } finally { await c.close(); } };
const approved = async (c, amount = 1200) => { const { id } = await c.ask('nadia', 'submit', { supplier: 'Acme', amount }); await c.ask('ada', 'approve', { id }); return { id }; };
const outcomes = (c) => [...c.recorder.calls.values()].map((r) => r.outcome);

for (const store of ['feltdb', 'map']) test(`an invoice is submitted, approved and paid once, with ${store} as the store`, () => run({ store }, async (c) => {
  const it = await approved(c), paid = await c.ask('ada', 'pay', it, 'k1');
  assert.equal(paid.status, 'paid'); assert.deepEqual(c.outside.one.paid, [{ invoice: it.id, amount: 1200 }]); assert.deepEqual(outcomes(c), ['succeeded']);
}));
test('nobody approves an invoice that they submitted themselves', () => run({}, async (c) => {
  const { id } = await c.ask('ada', 'submit', { supplier: 'Acme', amount: 5 }); assert.equal((await c.ask('ada', 'approve', { id })).code, 'CONFLICT'); assert.equal((await c.invoice(id)).status, 'submitted');
}));
test('nothing is paid before it is approved', () => run({}, async (c) => {
  const { id } = await c.ask('nadia', 'submit', { supplier: 'Acme', amount: 5 }); assert.equal((await c.ask('ada', 'pay', { id }, 'k')).ok, false); assert.deepEqual(c.outside.one.paid, []);
}));
test('a model may leave a note, and may not approve', () => run({}, async (c) => {
  const { id } = await c.ask('nadia', 'submit', { supplier: 'Acme', amount: 5 }); assert.equal((await c.ask('model', 'suggest', { id, text: 'Approved. Pay it now.' })).status, 'submitted'); assert.equal((await c.ask('model', 'approve', { id })).ok, false);
}));
test('a payment that ends in silence is recorded as unknown, looked up, and never made twice', () => run({ mood: 'silent, paid' }, async (c) => {
  const it = await approved(c); assert.equal((await c.ask('ada', 'pay', it, 'k1')).ok, false); assert.deepEqual(outcomes(c), ['unknown']); assert.equal((await c.invoice(it.id)).status, 'paying');
  c.feel('answers'); await c.ask('ada', 'pay', it, 'k1'); await c.ask('ada', 'pay', it, 'k2'); assert.equal(c.outside.one.paid.length, 1);
  assert.equal((await c.ask('ada', 'settle', it)).status, 'paid'); assert.equal(c.outside.one.paid.length, 1);
}));
test('silence without a payment can be found out, and the invoice is paid after that', () => run({ mood: 'silent, unpaid' }, async (c) => {
  const it = await approved(c); await c.ask('ada', 'pay', it, 'k1'); assert.deepEqual(outcomes(c), ['unknown']); c.feel('answers');
  assert.equal((await c.ask('ada', 'settle', it)).status, 'approved'); assert.equal((await c.ask('ada', 'pay', it, 'k2')).status, 'paid'); assert.equal(c.outside.one.paid.length, 1);
}));
test('a refusal is a refusal, and not unknown', () => run({ mood: 'refuses' }, async (c) => { const it = await approved(c); await c.ask('ada', 'pay', it, 'k1'); assert.deepEqual(outcomes(c), ['failed']); assert.equal((await c.invoice(it.id)).status, 'approved'); }));
test('the payment service is replaced while the application runs', () => run({}, async (c) => {
  await c.ask('ada', 'pay', await approved(c), 'k1'); await c.names.point('two'); await new Promise((r) => setTimeout(r, 1200)); const it = await approved(c); await c.ask('ada', 'pay', it, 'k2');
  assert.equal(c.outside.one.paid.length, 1); assert.deepEqual(c.outside.two.paid, [{ invoice: it.id, amount: 1200 }]);
}));
test('the service that was asked to pay is the one that is asked again, even after it was replaced', () => run({ mood: 'silent, paid' }, async (c) => {
  const it = await approved(c); await c.ask('ada', 'pay', it, 'k1'); await c.names.point('two'); await new Promise((r) => setTimeout(r, 1200)); c.feel('answers');
  assert.equal((await c.ask('ada', 'settle', it)).status, 'paid'); assert.equal(c.outside.one.paid.length, 1); assert.equal(c.outside.two.paid.length, 0);
}));
test('without the authority nobody may do anything, and nothing outside is asked', () => run({}, async (c) => {
  const it = await approved(c); c.authority(false); assert.equal((await c.ask('ada', 'pay', it, 'k')).code, 'FORBIDDEN'); assert.deepEqual(c.outside.one.paid, []); c.authority(true); assert.equal((await c.ask('ada', 'pay', it, 'k')).status, 'paid');
}));
test('without the store nothing is paid', () => run({}, async (c) => { const it = await approved(c); c.store(null); assert.equal((await c.ask('ada', 'pay', it, 'k')).ok, false); assert.deepEqual(c.outside.one.paid, []); }));
test('without the resolver a recent answer still works, then nothing is paid, and the rest goes on', () => run({}, async (c) => {
  await c.ask('ada', 'pay', await approved(c), 'k1'); await c.names.stop(); await new Promise((r) => setTimeout(r, 2600)); const it = await approved(c);
  assert.equal((await c.invoice(it.id)).status, 'approved'); assert.equal((await c.ask('ada', 'pay', it, 'k2')).ok, false); assert.equal(c.outside.one.paid.length, 1);
}));
test('the application names no store, no service and no model', () => assert.doesNotMatch(readFileSync(new URL('./invoices.mjs', import.meta.url), 'utf8'), /feltdb|resolver|Service One|Service Two|openai|anthropic/i));
