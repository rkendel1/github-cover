// The original acquisition and cache code of distribution-protocol, with its original test file.
import '../../originals/distribution-protocol/packages/conformance/src/acquire-stream.test.mjs';
import { ArtifactCache, TransportRegistry, acquireFromSource } from '../../originals/distribution-protocol/packages/protocol/src/index.mjs';
import { sha256 } from '../stand-ins/crypto.js';
import { placed, rm } from '../stand-ins/files.js';
import { run } from '../stand-ins/test.js';
import { serve } from './serve.js';
serve({
  digest: (bytes) => `sha256:${sha256(bytes)}`,
  acquire: async ({ digest, size, chunks, dies }) => {
    await rm('/visitor'); const seen = [];
    const transports = new TransportRegistry().register({ scheme: 'page', canHandle: (u) => u.startsWith('page://'), acquire: async () => (async function* () { for (const c of chunks) { seen.push(c.length); yield c; } if (dies) throw new Error('the connection was cut'); })() });
    const r = await acquireFromSource({ digest, size, uri: 'page://carrier', transports, artifactCache: new ArtifactCache({ root: '/visitor' }) });
    return { ok: r.ok, outcome: r.outcome, kind: r.kind, actual: r.actual, reason: r.reason, handedOver: r.bytes?.length ?? 0, cached: placed().filter((p) => p.startsWith('/visitor')).length, chunks: seen.length };
  },
  // Two tests measure the memory of a Node process, one writes to its error stream. A page has neither.
  test: () => run((n) => !/without being buffered|memory|silent|128/.test(n)),
});
