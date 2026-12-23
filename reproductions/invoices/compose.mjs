// Puts the application together with its parts, and writes down every step that crosses from one to another.
import { AppPortError } from '@appport/protocol';
import { createApplication, MemoryExternalCallRecorder } from '@appport/core';
import { authorizerFrom, combineAuthorizers, permissionAuthorizer } from '@appport/authorization';
import { application } from './invoices.mjs';
import { directory, services, stores } from './parts.mjs';
export const NAME = 'ref://prod/payments/service';
const QUIET = { debug() {}, info() {}, warn() {}, error() {} };
const CAN = { nadia: ['submit'], ada: ['submit', 'approve', 'pay', 'settle'], model: ['suggest'] };

export async function compose({ store = 'feltdb', service = 'one', mood = 'answers', ...how } = {}) {
  const world = { store: stores[store](), stored: true, authority: true, mood }, trace = [], step = (from, to, said, ok = true) => trace.push({ from, to, said, ok });
  const outside = services(world, step), names = await directory(NAME, service, how), recorder = new MemoryExternalCallRecorder();
  const kept = () => { if (!world.stored) { step('store', 'app', 'no answer', false); throw new AppPortError('INTERNAL_ERROR', 'The store does not answer.'); } return world.store; };
  let number = 1041, request = 0;
  const records = {
    async add(r) { const out = await kept().add(String(++number), r); step('app', 'store', `keep invoice ${out.id}: ${out.status}`); return out; },
    async get(id) { const r = await kept().get(id); if (!r) throw new AppPortError('NOT_FOUND', `There is no invoice ${id}.`); step('store', 'app', `invoice ${id}: ${r.status}, version ${r.__version}`); return r; },
    async change(was, to) { const r = await kept().change(was, to); if (!r) throw new AppPortError('CONFLICT', 'The invoice changed in the meantime.'); step('app', 'store', to.status ? `${was.status} → ${r.status}, version ${r.__version}` : `a note. Still ${r.status}`); return r; },
  };
  const payments = {
    named: (id) => ({ look: (invoice) => { step('app', 'service', `did you pay ${invoice}?`); return outside[id].look(invoice); } }),
    async find() {
      step('app', 'resolver', NAME); let id;
      try { id = await names.find(); } catch { step('resolver', 'app', 'no answer', false); throw new AppPortError('INTERNAL_ERROR', 'Nobody can say which payment service to use.'); }
      const s = outside[id]; step('resolver', 'app', s.name);
      return { ...s, pay: (p) => { step('app', 'service', `pay ${p.amount} for ${p.invoice}`); return s.pay(p); } };
    },
  };
  for (const [when, says] of [['started', () => 'about to pay'], ['finished', (c) => `outcome: ${c.outcome}`]]) { const does = recorder[when].bind(recorder); recorder[when] = async (c) => { await does(c); step('app', 'log', says(c), c.outcome !== 'unknown'); }; }
  const authorizer = combineAuthorizers([
    authorizerFrom('answers', () => world.authority || (step('authority', 'app', 'no answer', false), { allowed: false, code: 'FORBIDDEN', reason: 'Nobody can say who may do this.' })),
    authorizerFrom('permission', async (q) => { const d = await permissionAuthorizer({ resolvePermissions: ({ principal }) => (CAN[principal?.id] ?? []).map((o) => `invoices.${o}`) }).authorize(q); step('authority', 'app', d.allowed ? 'yes' : 'no', d.allowed); return d; }),
  ]);
  const app = createApplication({ application: { id: 'example.invoices', name: 'Invoices', version: '1.0.0' }, capabilities: application, authorizer, effects: { recorder }, services: { records, payments }, logger: QUIET, mode: 'development' });
  return {
    trace, outside, recorder, names, invoice: (id) => world.store.get(id),
    /** `key` names one intention. Asking again with the same key is not asking for a second payment. */
    async ask(who, operation, input, key) {
      step(who, 'app', `${operation} ${input.id ?? input.amount}`); step('app', 'authority', `may ${who} ${operation}?`);
      const r = await app.handleRequest({ protocol: 'appport/1', type: 'request', requestId: `r${++request}`, capability: { name: `invoices.${operation}`, version: 1 }, input, ...(key ? { idempotencyKey: key } : {}) }, { principal: { id: who, type: who === 'model' ? 'agent' : 'user' }, transport: 'inprocess' });
      step('app', who, r.ok ? r.output.status : r.error.message, r.ok); return r.ok ? { ok: true, ...r.output } : { ok: false, code: r.error.code, why: r.error.message };
    },
    feel(to) { world.mood = to; }, store(to) { if (to) { world.store = stores[to](); world.stored = true; } else world.stored = false; }, authority(on) { world.authority = on; }, close: () => names.close(),
  };
}
