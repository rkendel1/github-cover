// Stands in for `@feltdb/feltkit`, the platform bx is written for. It keeps collections in memory, checks the roles that
// bx declares, and undoes a call that fails. It does not check argument types, store anything, or talk to a server.
export class Refused extends Error { constructor(code, message) { super(message); this.name = 'Refused'; this.code = code; } }
export const fail = (code, message) => { throw new Refused(code, message); };
const schema = () => new Proxy(() => {}, { get: (_, k) => (k === 'then' ? undefined : schema()), apply: () => schema() });
export const s = new Proxy({}, { get: () => () => schema() });
export const feltkit = (options) => ({ options, collection: (name) => ({ collection: name }), query: (d) => ({ kind: 'query', ...d }), mutation: (d) => ({ kind: 'mutation', ...d }) });

let modules = {}, application;
export const register = (app, m) => { application = app; modules = m; };
export const createApi = () => new Proxy({}, { get: (_, module) => new Proxy({}, { get: (__, name) => ({ module, name }) }) });

export async function createTestApp() {
  const tenants = new Map(); let serial = 0;
  const id = (what) => `${what}_${++serial}`;
  const roleOf = (t, who) => (who.roles?.length && who.type === 'service' ? who.roles : tenants.get(t)?.members.get(who.id) ? [tenants.get(t).members.get(who.id)] : []);
  const allowed = (roles, access) => roles.some((r) => (application.options.roles[r] ?? []).some((g) => g === access || (g.endsWith('.*') && access.startsWith(g.slice(0, -1)))));
  const call = async (kind, ref, args = {}, who, tenant) => {
    const f = modules[ref.module]?.[ref.name]; if (!f || f.kind !== kind) fail('NOT_FOUND', `No such ${kind}: ${ref.module}.${ref.name}.`);
    const space = tenants.get(tenant); if (!space) fail('FORBIDDEN', 'Not a member of this workspace.');
    if (!allowed(roleOf(tenant, who), f.access)) fail('FORBIDDEN', `This needs the permission ${f.access}.`);
    const before = kind === 'mutation' ? structuredClone(space.data) : null, rows = (c) => (space.data[c.collection] ??= []);
    const db = {
      get: async (c, k) => structuredClone(rows(c).find((r) => r.id === k) ?? null),
      insert: async (c, r) => { const k = id(c.collection); rows(c).push({ ...structuredClone(r), id: k }); return k; },
      patch: async (c, k, p) => { const r = rows(c).find((x) => x.id === k); if (!r) fail('NOT_FOUND', 'No such record.'); Object.assign(r, structuredClone(p)); },
      delete: async (c, k) => { space.data[c.collection] = rows(c).filter((r) => r.id !== k); },
      find: async (c, where = {}, how = {}) => { let out = rows(c).filter((r) => Object.entries(where).every(([k, v]) => r[k] === v)); const o = how.orderBy?.[0]; if (o) out = [...out].sort((a, b) => (a[o.field] < b[o.field] ? -1 : a[o.field] > b[o.field] ? 1 : 0) * (o.direction === 'desc' ? -1 : 1)); return structuredClone(how.limit ? out.slice(0, how.limit) : out); },
    };
    const ctx = { db, auth: { requirePrincipal: () => who }, afterCommit: { work: () => {} }, crypto: { token: () => id('token') }, tenancy: { members: async () => [...space.members].map(([k, role]) => ({ principal: { id: k }, role })) } };
    try { return structuredClone(await f.handler(ctx, args)); } catch (e) { if (before) space.data = before; throw e; }
  };
  const provisionTenant = async (name, owner) => { const t = { id: id('tenant'), name, data: {}, members: new Map([[owner, 'owner']]) }; tenants.set(t.id, t); return { id: t.id }; };
  return { provisionTenant, tenancy: { provision: async ({ tenantId, principal, role }) => { tenants.get(tenantId).members.set(principal.id, role); } }, close: async () => {},
    as: (who, { tenant } = {}) => { const p = typeof who === 'string' ? { id: who, type: 'user' } : who; return { mutation: (ref, args) => call('mutation', ref, args, p, tenant), query: (ref, args) => call('query', ref, args, p, tenant) }; } };
}
