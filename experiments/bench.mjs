// Runs the line that somebody changed in bench/. Their file replaces the original in its own repository, and that
// repository's own tests run: first as written, then with the change.
//   node experiments/bench.mjs --list    the files that differ from the original, as a list for GitHub
//   node experiments/bench.mjs <id>      runs one. It fails when the tests notice the change
import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync } from 'node:fs';
import { note, summary, tests } from './report.mjs';
import { find, prepare } from './run.mjs';
const { experiments } = JSON.parse(readFileSync(new URL('./experiments.json', import.meta.url), 'utf8')), bench = (x) => readFileSync(new URL(`../bench/${x.bench}`, import.meta.url), 'utf8');
export const changed = () => experiments.filter((x) => x.bench && createHash('sha256').update(bench(x)).digest('hex') !== x.sha256);
/** The first line that is different, with what it was and what it is. */
export function firstChange(was, now) { const a = was.split('\n'), b = now.split('\n'), i = b.findIndex((l, n) => l !== a[n]); return { line: (i < 0 ? b.length : i) + 1, was: a[i] ?? '', now: b[i] ?? '' }; }

const [id] = process.argv.slice(2);
if (id === '--list') console.log(JSON.stringify(changed().map(({ id, question }) => ({ id, question }))));
else if (id) {
  const x = find(id), text = bench(x), quiet = process.env.GITHUB_ACTIONS ? `quiet${process.pid}${Date.now()}` : null; if (quiet) console.log(`::stop-commands::${quiet}`);
  const p = prepare(x), c = firstChange(p.source, text); let written, r;
  try { written = p.suite(); p.write(text); r = p.suite(); } finally { p.done(); if (quiet) console.log(`::${quiet}::`); }
  const mine = { ...x, line: c.was.trim(), wrong: [{ line: c.now.trim(), says: 'The changed line' }] }, at = { file: `bench/${x.bench}`, line: c.line };
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary(mine, { written, wrong: [r] }));
  if (written.result !== 'past') { note('error', 'The original did not pass', 'So this run says nothing about the change.', at); process.exitCode = 1; }
  else if (r.result === 'past') note('notice', 'It got past', `All ${tests(r.passed)} still pass. They cannot tell this line from the original.`, at);
  else { note('error', r.result === 'caught' ? `Caught by ${r.failed} of ${tests(r.passed + r.failed)}` : 'It did not build', r.result === 'caught' ? r.by.map((n) => `✗ ${n}`).join('\n') : r.error, at); process.exitCode = 1; }
}
