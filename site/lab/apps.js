// Experiment A. One small invoice application, written twice. Both are run for real, by the same host.

// 1. Coupled: it reaches for what it needs, by name, when it starts.
export function coupled(world) {
  const db = world.storage.open();
  const auth = world.identity.connect();
  const rates = world.currency.load();
  const mail = world.notify.connect();
  return {
    'Save an invoice': () => db.insert('1042', { total: 1200, status: 'open' }),
    'Show the total in euros': () => (1200 * rates.EUR).toFixed(2),
    'Approve as Ada': () => { if (auth.user('ada').role !== 'approver') throw new Error('not allowed'); db.insert('1042', { ...db.find('1042'), status: 'approved' }); return db.find('1042').status; },
    'Tell the supplier': () => mail.send('Invoice 1042 is approved'),
  };
}

// 2. Declared: it lists capabilities, and each feature says which it needs. The host decides what to supply.
export const declared = {
  'Save an invoice': { needs: ['store'], run: ({ store }) => store.put('1042', { total: 1200, status: 'open' }) },
  'Show the total in euros': { needs: ['convert'], run: ({ convert }) => convert(1200, 'EUR').toFixed(2) },
  'Approve as Ada': { needs: ['store', 'role'], run: ({ store, role }) => { if (role('ada') !== 'approver') throw new Error('not allowed'); store.put('1042', { ...store.get('1042'), status: 'approved' }); return store.get('1042').status; } },
  'Tell the supplier': { needs: ['tell'], run: ({ tell }) => tell('Invoice 1042 is approved') },
};

// The outside world, and two storage products that do the same job with different method names.
const table = () => { const rows = new Map(); return { open: () => ({ insert: (k, v) => { rows.set(k, v); return 'saved'; }, find: (k) => rows.get(k) }) }; };
const document_ = () => { let text = '{}'; return { open: () => ({ write: (k, v) => { text = JSON.stringify({ ...JSON.parse(text), [k]: v }); return 'saved'; }, read: (k) => JSON.parse(text)[k] }) }; };
export function world({ storage = 'table', identity = true, currency = true, notify = true } = {}) {
  return {
    ...(storage === 'table' ? { storage: table() } : storage === 'document' ? { storage: document_() } : {}),
    ...(identity ? { identity: { connect: () => ({ user: () => ({ role: 'approver' }) }) } } : {}),
    ...(currency ? { currency: { load: () => ({ EUR: 0.85 }) } } : {}),
    ...(notify ? { notify: { connect: () => ({ send: () => 'sent' }) } } : {}),
  };
}
// The declared application needs a host that maps products to capabilities. This is the price of it: these lines.
export function grant(w, kind) {
  const caps = {};
  if (w.storage) { const s = w.storage.open(); caps.store = kind === 'document' ? { put: s.write, get: s.read } : { put: s.insert, get: s.find }; }
  if (w.identity) { const a = w.identity.connect(); caps.role = (who) => a.user(who).role; }
  if (w.currency) { const r = w.currency.load(); caps.convert = (n, to) => n * r[to]; }
  if (w.notify) { const m = w.notify.connect(); caps.tell = (t) => m.send(t); }
  return caps;
}
const attempt = (f) => { try { return { ok: true, value: String(f()) }; } catch (e) { return { ok: false, value: e.message }; } };
export function runCoupled(options) {
  let app; const start = attempt(() => { app = coupled(world(options)); return 'started'; });
  return Object.keys(declared).map((name) => ({ name, ...(app ? attempt(app[name]) : { ok: false, value: `never started: ${start.value}` }) }));
}
export function runDeclared(options) {
  const caps = grant(world(options), options.storage), names = { store: 'storage', role: 'identity', convert: 'currency', tell: 'notifications' };
  return Object.entries(declared).map(([name, f]) => { const missing = f.needs.filter((n) => !caps[n]); return { name, ...(missing.length ? { ok: false, value: `off: needs ${missing.map((m) => names[m]).join(' and ')}` } : attempt(() => f.run(caps))) }; });
}
