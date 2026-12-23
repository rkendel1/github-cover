// What the application is composed with. Each part can be replaced or taken away while the application runs.
import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AppPortError } from '@appport/protocol';
import { createFeltDB, defineStateContract, field } from '@feltdb/core';
import { createResolverRuntime } from '@appport/resolver';
import { ResolverClient } from '@appport/resolver-client';
const gone = (what) => new AppPortError('INTERNAL_ERROR', what);

/** Two stores behind the three things that the application asks for: add, get and change. */
export const stores = {
  feltdb() {
    const text = field.string({ required: true }), fields = { supplier: text, amount: field.number({ required: true }), status: text, by: text, note: field.string(), service: field.string() };
    const c = createFeltDB({ namespace: `invoices-${randomBytes(4).toString('hex')}`, memory: true, contract: defineStateContract({ name: 'invoices', version: 1, collections: { invoices: { fields } } }) }).collection('invoices');
    return {
      name: 'FeltDB', get: (id) => c.get(id), all: () => c.all(),
      add: async (id, r) => { await c.insert(r, id, { requireAbsent: true }); return c.get(id); },
      change: async (was, to) => ((await c.updateIfVersion(was.id, was.__version, to)).updated ? c.get(was.id) : null),
    };
  },
  map() {
    const m = new Map(), copy = (id) => (m.has(id) ? { ...m.get(id) } : null);
    return {
      name: 'A JavaScript Map', get: async (id) => copy(id), all: async () => [...m.values()],
      add: async (id, r) => { m.set(id, { ...r, id, __version: 1 }); return copy(id); },
      change: async (was, to) => { const now = m.get(was.id); if (now.__version !== was.__version) return null; m.set(was.id, { ...now, ...to, __version: now.__version + 1 }); return copy(was.id); },
    };
  },
};

/** Two made-up payment services. No money moves. `mood` says how they behave when they are asked to pay. */
export function services(world, step) {
  const make = (id, name) => {
    const paid = [];
    return {
      id, name, paid,
      async pay({ invoice, amount }) {
        if (world.mood === 'refuses') { step('service', 'app', 'refused'); return { refused: `${name} refused the payment.` }; }
        if (world.mood !== 'silent, unpaid') paid.push({ invoice, amount });
        if (world.mood.startsWith('silent')) { step('service', 'app', 'no answer', false); throw new Error(`${name} did not answer.`); }
        step('service', 'app', `paid ${amount}`); return {};
      },
      async look(invoice) {
        if (world.mood.startsWith('silent')) { step('service', 'app', 'no answer', false); throw gone(`${name} does not answer.`); }
        const found = paid.some((p) => p.invoice === invoice); step('service', 'app', found ? 'yes, it was paid' : 'no, nothing was paid'); return found;
      },
    };
  };
  return { one: make('one', 'Service One'), two: make('two', 'Service Two') };
}

/** The published resolver, with its real server and client on this machine. It says which payment service a name means now. */
export async function directory(name, first, { ttlSeconds = 1, maxStaleSeconds = 1 } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'resolver-'));
  const runtime = await createResolverRuntime({ state: { memory: true }, environment: 'development', vaultDirectory: join(dir, 'vault'), vaultKey: randomBytes(32), verifierKey: randomBytes(32).toString('hex') });
  const server = await runtime.serve({ port: 0 }), url = server.url.replace(/\/$/, ''), operator = runtime.operator('example');
  const key = async (label, actions) => { const k = await runtime.resolver.createKey(operator, { name: label }); await runtime.resolver.grant(operator, { subject: k.principal, actions, pattern: '*' }); return k.secret; };
  const admin = await ResolverClient.connect({ url, apiKey: await key('operations', ['admin', 'read', 'write']), live: false });
  let revision = 0, running = true;
  const point = async (service) => { await admin.put({ ref: name, ...(revision ? {} : { kind: 'value' }), ttlSeconds, binding: { value: { service } }, expectedRevision: revision++ }); };
  await point(first);
  const client = await ResolverClient.connect({ url, apiKey: await key('invoices', ['read']), maxStaleSeconds, timeoutMs: 1000 });
  const stop = async () => { if (running) { running = false; await runtime.close(); } };
  return { point, stop, find: async () => (await client.resolve(name)).selected.value.service, close: async () => { await client.close().catch(() => {}); await admin.close().catch(() => {}); await stop(); rmSync(dir, { recursive: true, force: true }); } };
}
