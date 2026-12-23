// A stand-in for the resolver server: a few references in memory, served by the published AppPort server package to the
// original client's own `fetch` option. No request leaves the page.
import { AppPortError } from '@appport/protocol';
import { createApplication, defineCapability, defineStreamCapability } from '@appport/core';
import { s } from '@appport/schema';
import { createFetchHandler, createHttpBinding, createServer } from '@appport/server';
import { ResolverClient } from '../../originals/resolver/packages/client/src/client.ts';
const ANY = s.unknown(), QUIET = { debug() {}, info() {}, warn() {}, error() {} };
export async function resolverHost({ ttlSeconds, maxStaleSeconds, onWarning, entries }) {
  const refs = new Map(), watchers = new Set(), h = { down: false, muted: false, asked: 0 };
  h.put = (ref, kind, value, secret) => {
    const revision = (refs.get(ref)?.revision ?? 0) + 1, at = new Date().toISOString(); refs.set(ref, { ref, kind, value, secret, revision, at });
    if (!h.muted) for (const w of watchers) w({ ref, kind, revision, state: 'active', at }); return revision;
  };
  h.stop = (yes) => { h.down = yes; if (yes) for (const w of [...watchers]) w({ heartbeat: 'end' }); };
  const resolve = defineCapability({ name: 'resolver.resolve', version: 1, visibility: 'public', input: ANY, output: ANY, handler: ({ ref, reveal }) => {
    const r = refs.get(ref); if (!r) throw new AppPortError('NOT_FOUND', `${ref} is not known`); h.asked++;
    return { ref, kind: r.kind, revision: r.revision, currentRevision: r.revision, strategy: 'single', targets: [{ value: r.value, weight: 1 }], selected: { value: r.value, index: 0 }, ttlSeconds, updatedAt: r.at, ...(reveal && r.secret ? { secret: r.secret } : {}) };
  } });
  const watch = defineStreamCapability({ name: 'resolver.watch', version: 1, visibility: 'public', input: ANY, output: ANY, handler: async function* (_, { signal }) {
    const waiting = []; let wake; const push = (e) => { waiting.push(e); wake?.(); }; watchers.add(push); signal.addEventListener('abort', () => wake?.());
    try { yield { heartbeat: new Date().toISOString() }; while (!signal.aborted && !h.down) { while (waiting.length) yield waiting.shift(); await new Promise((r) => { wake = r; }); } } finally { watchers.delete(push); }
  } });
  for (const e of entries) h.put(...e);
  const application = createApplication({ application: { id: 'page.resolver', name: 'Resolver stand-in', version: '1.0.0' }, capabilities: [resolve, watch], logger: QUIET, transports: [{ kind: 'http', endpoint: '/appport', protocol: 'appport/1' }] });
  const handler = createFetchHandler(createHttpBinding({ server: createServer({ application }) }));
  h.client = await ResolverClient.connect({ url: 'https://resolver.page.example', apiKey: 'made-up', maxStaleSeconds, timeoutMs: 1500, onWarning, fetch: async (u, how) => { if (h.down) throw new TypeError('the resolver does not answer'); return handler(new Request(u, how)); } });
  return h;
}
