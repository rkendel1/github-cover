// Prints what every part said while one payment ended in silence. The page about it is drawn from this.
import { writeFileSync } from 'node:fs';
import { compose } from './compose.mjs';
const c = await compose({ mood: 'silent, paid' });
try {
  const a = await c.ask('nadia', 'submit', { supplier: 'Acme', amount: 1200 }), it = { id: a.id };
  await c.ask('ada', 'approve', it); const from = c.trace.length; await c.ask('ada', 'pay', it, 'k1'); const middle = c.trace.length; c.feel('answers'); await c.ask('ada', 'settle', it);
  const out = { before: middle - from, steps: c.trace.slice(from), payments: c.outside.one.paid.length + c.outside.two.paid.length };
  if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(out, null, 1) + '\n'); else console.log(JSON.stringify(out, null, 1));
} finally { await c.close(); }
