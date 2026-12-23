// The original client of resolver, asking a stand-in server that lives in this page.
import { resolverHost } from './resolver-host.js';
import { serve, tell } from './serve.js';
const REF = 'ref://prod/chat/model'; let h;
serve({
  begin: async ({ ttlSeconds, maxStaleSeconds }) => {
    h = await resolverHost({ ttlSeconds, maxStaleSeconds, onWarning: (w) => tell({ kind: w.kind }), entries: [
      ['ref://prod/keys/first', 'secret', { custody: 'page' }, 'made-up-key-1'], ['ref://prod/keys/second', 'secret', { custody: 'page' }, 'made-up-key-2'],
      [REF, 'model', { provider: 'provider-one', model: 'model-a', credential: 'ref://prod/keys/first' }]] });
  },
  // What a running application does: ask for the name, and use whatever comes back.
  ask: async () => {
    const before = h.asked, r = await h.client.resolve(REF), { provider, model } = r.selected.value, out = { provider, model, revision: r.revision };
    try { out.key = (await h.client.model(REF)).apiKey; } catch (e) { out.noKey = e.message; }
    return { ...out, requests: h.asked - before };
  },
  point: ({ provider, model, key }) => h.put(REF, 'model', { provider, model, credential: `ref://prod/keys/${key}` }),
  mute: (yes) => { h.muted = yes; }, stop: (yes) => h.stop(yes),
});
