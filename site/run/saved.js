// The original approval rules of bx, with its original test file, on a stand-in for the platform they run on.
import '../../originals/bx/tests/unit/authority.test.ts';
import * as app from '../../originals/bx/feltkit/app.ts';
import * as asks from '../../originals/bx/feltkit/asks.ts';
import * as blueprints from '../../originals/bx/feltkit/blueprints.ts';
import * as catalog from '../../originals/bx/feltkit/catalog.ts';
import * as discovery from '../../originals/bx/feltkit/discovery.ts';
import * as runs from '../../originals/bx/feltkit/runs.ts';
import * as workflows from '../../originals/bx/feltkit/workflows.ts';
import { shapeOf } from '../../originals/bx/shared/discovery/shape.ts';
import { createTestApp, register } from '../stand-ins/feltkit.js';
import { run } from '../stand-ins/test.js';
import { serve } from './serve.js';
register(app.app, { app, asks, blueprints, catalog, discovery, runs, workflows });
const ref = (module, name) => ({ module, name }), ORIGIN = 'https://crm.example';
let ada, applicationId;
const operation = async () => (await ada.query(ref('catalog', 'application'), { id: applicationId })).operations.find((o) => o.name === 'customer.update');
serve({
  // What bx would have observed in the browser: one page of customers, and the request that changes one of them.
  begin: async () => {
    const t = await createTestApp(), w = await t.provisionTenant('Acme', 'ada'), one = { id: 'c1', name: 'Acme', city: 'Oslo' }; ada = t.as('ada', { tenant: w.id });
    const at = { origin: ORIGIN, query: [], status: 200, appAuth: 'browser' };
    ({ applicationId } = await ada.mutation(ref('discovery', 'observe'), { batch: { page: { origin: ORIGIN, path: '/customers', title: 'Customers', heading: 'Customers', kind: 'list', landmarks: [], navigation: [], forms: [], controls: [], tables: [] }, requests: [{ ...at, method: 'GET', path: '/api/customers/{customerId}', pathParams: ['customerId'], response: shapeOf(one) }, { ...at, method: 'PATCH', path: '/api/customers/{customerId}', pathParams: ['customerId'], request: shapeOf({ city: 'Oslo' }), response: shapeOf(one) }] } }));
    const o = await operation(); return { stage: o.stage, title: o.title };
  },
  ask: async (city) => ada.mutation(ref('runs', 'check'), { operationId: (await operation()).id, input: { customerId: 'c1', city } }),
  approve: (id) => ada.mutation(ref('runs', 'approve'), { id }), deny: (id) => ada.mutation(ref('runs', 'deny'), { id }),
  claim: async (id) => { const job = await ada.mutation(ref('runs', 'claim'), { id }); return job && { effect: job.effect, input: job.input, method: job.mechanism.method, path: job.mechanism.path, readBack: job.readBack?.how, from: job.readBack?.mechanism.path }; },
  settle: (id, report) => ada.mutation(ref('runs', 'settle'), { id, evidence: [], ...report }),
  look: async (id) => { const o = await operation(), r = (await ada.query(ref('runs', 'list'))).find((x) => x.id === id), e = await ada.query(ref('catalog', 'operation'), { id: o.id }).catch(() => null); return { stage: o.stage, status: r?.status, verified: r?.verified, error: r?.error, evidence: (e?.evidence ?? []).map((x) => ({ kind: x.kind, summary: x.summary })) }; },
  test: () => run((n) => n.startsWith('a write waits for its person') || n === 'input is strict' || n.startsWith('seeing is not knowing')),
});
