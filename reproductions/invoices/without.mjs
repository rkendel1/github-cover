// Takes one part away, or puts another in its place, and tries everything a person can do. Prints what still works.
import { writeFileSync } from 'node:fs';
import { compose } from './compose.mjs';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const HOW = {
  'Nothing': async () => {},
  'Another store in its place': async (c) => c.store('map'),
  'Another payment service in its place': async (c) => { await c.names.point('two'); await wait(1300); },
  'The store': async (c) => c.store(null),
  'Whoever says who may do what': async (c) => c.authority(false),
  'The answer to “which payment service?”': async (c) => { await c.names.stop(); },
  'The payment service': async (c) => c.feel('silent, unpaid'),
};
const STEPS = [['nadia', 'submit'], ['ada', 'approve'], ['ada', 'pay']];
/** Everything is there until the step in question. Then the part goes away, and that one step is tried. */
const one = async (how, n) => {
  const c = await compose({});
  try {
    let id; const ask = async ([who, op]) => { const r = await c.ask(who, op, op === 'submit' ? { supplier: 'Acme', amount: 1200 } : { id }, op === 'pay' ? 'k1' : undefined); id ??= r.id; return r; };
    for (const s of STEPS.slice(0, n)) await ask(s);
    await how(c); const r = await ask(STEPS[n]); return r.ok ? r.status : r.why;
  } finally { await c.close().catch(() => {}); }
};
const rows = []; // One row at a time: every application here starts a resolver of its own.
for (const [name, how] of Object.entries(HOW)) rows.push([name, Object.fromEntries(await Promise.all(STEPS.map(async ([, op], n) => [op, await one(how, n)])))]);
const out = JSON.stringify(Object.fromEntries(rows), null, 1) + '\n'; if (process.argv[2]) writeFileSync(process.argv[2], out); else process.stdout.write(out);
