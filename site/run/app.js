// Runs the invoice application and lets the page replace, change or remove what it is composed with.
import { AppPortError } from '@appport/protocol';
import { createApplication, MemoryExternalCallRecorder } from '@appport/core';
import { authorizerFrom, combineAuthorizers, permissionAuthorizer } from '@appport/authorization';
import { createFeltDB, defineStateContract, field } from '@feltdb/core/browser';
import { application as capabilities } from './invoices.js';
import { resolverHost } from './resolver-host.js';
import { serve, tell } from './serve.js';
const QUIET = { debug() {}, info() {}, warn() {}, error() {} }, REF = 'ref://prod/payments/service';
const step = (part, said, ok = true) => tell({ part, said, ok }), gone = (what) => new AppPortError('INTERNAL_ERROR', what);
const PEOPLE = () => ({ nadia: ['invoices.submit'], ada: ['invoices.submit', 'invoices.approve', 'invoices.pay', 'invoices.settle'], model: ['invoices.suggest'] });
let app, host, records, people, world, recorder, services, number;

/* Data. Two suppliers for the three things the application asks for: add, get, change. */
const suppliers = {
  feltdb() {
    const contract = defineStateContract({ name: 'invoices', version: 1, collections: { invoices: { fields: { supplier: field.string({ required: true }), amount: field.number({ required: true }), status: field.string({ required: true }), by: field.string({ required: true }), note: field.string(), service: field.string() } } } });
    const c = createFeltDB({ namespace: `page-${Math.random()}`, memory: true, contract }).collection('invoices');
    return {
      add: async (id, r) => { await c.insert(r, id, { requireAbsent: true }); return c.get(id); }, get: (id) => c.get(id),
      change: async (was, to) => { const r = await c.updateIfVersion(was.id, was.__version, to); return r.updated ? c.get(was.id) : null; }, all: () => c.all(),
    };
  },
  map() {
    const m = new Map();
    return {
      add: async (id, r) => { m.set(id, { ...r, id, __version: 1 }); return { ...m.get(id) }; }, get: async (id) => (m.has(id) ? { ...m.get(id) } : null),
      change: async (was, to) => { const now = m.get(was.id); if (now.__version !== was.__version) return null; m.set(was.id, { ...now, ...to, __version: now.__version + 1 }); return { ...m.get(was.id) }; }, all: async () => [...m.values()],
    };
  },
};
const NAMES = { feltdb: 'FeltDB', map: 'A plain Map' };
const data = {
  async add(r) { this.up(); const id = String(++number), out = await records.add(id, r); step('data', `${NAMES[world.data]} stored invoice ${id}, version ${out.__version}.`); return out; },
  async get(id) { this.up(); const r = await records.get(id); if (!r) { step('data', `There is no invoice ${id}.`, false); throw new AppPortError('NOT_FOUND', `There is no invoice ${id}.`); } step('data', `Read invoice ${id}: ${r.status}, version ${r.__version}.`); return r; },
  async change(was, to) { this.up(); const r = await records.change(was, to); if (!r) { step('data', 'Someone else changed it first. Nothing was written.', false); throw new AppPortError('CONFLICT', 'The invoice changed in the meantime.'); } step('data', to.status ? `${was.status} → ${r.status}, version ${r.__version}.` : `Kept the note. Still ${r.status}, version ${r.__version}.`); return r; },
  up() { if (world.data === 'gone') { step('data', 'No store answers.', false); throw gone('The invoice store is not available.'); } },
};

/* Outside. Two made-up payment services with different interfaces, adapted to what the application asks for. */
const outside = () => {
  const paid = { one: new Map(), two: new Map() };
  const make = (key, name, raw) => ({ id: key, name, paid: paid[key], look: async (id) => { if (world.service.startsWith('silent')) { step('outside', `${name} still does not answer.`, false); throw gone(`${name} does not answer.`); } const f = paid[key].has(id); step('outside', `${name} ${f ? 'has' : 'has no'} payment for invoice ${id}.`); return f; }, pay: async ({ invoice, amount }) => {
    const mode = world.service;
    if (mode === 'refuses') { step('outside', `${name}: refused. Nothing was paid.`, false); return { refused: `${name} refused the payment.` }; }
    if (mode !== 'silent-before') raw(invoice, amount);
    if (mode.startsWith('silent')) { step('outside', `${name}: no answer.`, false); throw new Error(`${name} did not answer.`); }
    step('outside', `${name}: paid ${amount}.`); return {};
  } });
  return { one: make('one', 'Service One', (id, amount) => paid.one.set(id, { sum: amount })), two: make('two', 'Service Two', (id, amount) => paid.two.set(id, { cents: Math.round(amount * 100), reference: id })) };
};
const payments = { named: (id) => services[id], async find() {
  let r; try { r = await host.client.resolve(REF); } catch { step('configuration', 'The resolver does not answer, and the last answer is too old to use.', false); throw gone('Nobody can say which payment service to use.'); }
  const age = Math.round((Date.now() - r.at) / 1000), s = services[r.selected.value.service]; step('configuration', `${REF} → ${s.name}${host.down ? `. From memory: the resolver does not answer` : `, revision ${r.revision}`}.`, true, age); return s;
} };

async function start(to) {
  world = { data: 'feltdb', service: 'answers', authority: 'answers', provider: 'one', resolver: 'answers', ...to }; people = PEOPLE(); number = 1041; records = suppliers[world.data === 'gone' ? 'feltdb' : world.data](); services = outside(); recorder = new MemoryExternalCallRecorder();
  const started = recorder.started.bind(recorder), finished = recorder.finished.bind(recorder);
  recorder.started = async (c) => { await started(c); step('operations', 'Recorded: a payment is about to be attempted.'); }; recorder.finished = async (c) => { await finished(c); step('operations', `Recorded the outcome: ${c.outcome}.`, c.outcome === 'succeeded'); };
  host = await resolverHost({ ttlSeconds: 1, maxStaleSeconds: 20, onWarning() {}, entries: [[REF, 'service', { service: world.provider }]] });
  const authorizer = combineAuthorizers([
    authorizerFrom('contract', () => { step('operations', 'The request has the right shape.'); return true; }),
    authorizerFrom('authority', () => { if (world.authority === 'gone') { step('authority', 'It does not answer, so nobody may do anything.', false); return { allowed: false, code: 'FORBIDDEN', reason: 'The authority does not answer.' }; } return true; }),
    authorizerFrom('watched', async (q) => { const d = await permissionAuthorizer({ resolvePermissions: ({ principal }) => people[principal?.id] ?? [] }).authorize(q), who = WHO[q.principal?.id]; step('authority', d.allowed ? `${who} may do this.` : `${who} may not do this.`, d.allowed); return d; })]);
  const watched = capabilities.map((c) => ({ ...c, handler: (input, context) => { step('application', TELLS[c.name.split('.')[1]](input)); return c.handler(input, context); } }));
  app = createApplication({ application: { id: 'page.invoices', name: 'Invoices', version: '1.0.0' }, capabilities: watched, authorizer, effects: { recorder }, services: { records: data, payments }, logger: QUIET, mode: 'development' });
}
const TELLS = { submit: () => 'A new invoice.', suggest: ({ id }) => `A note on invoice ${id}.`, approve: ({ id }) => `Can invoice ${id} be approved?`, pay: ({ id }) => `Can invoice ${id} be paid?`, settle: ({ id }) => `What happened to invoice ${id}?` };
const WHO = { nadia: 'Nadia', ada: 'Ada', model: 'The model' }; let n = 0;
serve({
  start,
  async set(to) {
    if (to.data && to.data !== world.data && to.data !== 'gone' && world.data !== 'gone') { records = suppliers[to.data](); } else if (to.data && to.data !== 'gone' && to.data !== (world.kept ?? 'feltdb')) records = suppliers[to.data]();
    if (to.data && to.data !== 'gone') world.kept = to.data;
    if (to.provider) host.put(REF, 'service', { service: to.provider }); if (to.resolver) host.stop(to.resolver === 'gone');
    if (to.ada) people.ada = to.ada === 'approver' ? PEOPLE().ada : []; Object.assign(world, to);
  },
  async call(who, name, input, key) {
    const r = await app.handleRequest({ protocol: 'appport/1', type: 'request', requestId: `r${++n}`, capability: { name: `invoices.${name}`, version: 1 }, input, ...(key ? { idempotencyKey: key } : {}) }, { principal: { id: who, type: who === 'model' ? 'agent' : 'user' }, transport: 'inprocess' });
    return r.ok ? { ok: true, value: r.output } : { ok: false, code: r.error.code, message: r.error.message, details: r.error.details };
  },
  look: async () => ({ world, invoices: await records.all(), calls: [...recorder.calls.values()].map(({ id, outcome, error, detail }) => ({ id, outcome, error, detail })), moved: Object.fromEntries(Object.entries(services).map(([k, v]) => [k, [...v.paid].map(([id, p]) => ({ id, ...p }))])) }),
  contract: () => app.manifest().capabilities.filter((c) => c.name.startsWith('invoices.')),
});
