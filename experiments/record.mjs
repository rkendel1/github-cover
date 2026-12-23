// Takes result files from the runner and adds them to the record. The files come from a job that ran other code,
// so every field is checked and rebuilt here. Nothing is copied through.
//   node experiments/record.mjs <results-dir>                  writes record/runs.json
//   node experiments/record.mjs --as-expected <results-dir>    fails unless every wrong line did what the pages say
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expected } from '../profile/state.mjs';
import { table } from './report.mjs';
const KEEP = 8, RESULTS = ['caught', 'past', 'broken'];
const count = (v) => (Number.isInteger(v) && v >= 0 && v < 1e6 ? v : null);
/** A test name is text from somewhere else: no code marks, no tags, no mentions, one short line. */
const name = (v) => (typeof v === 'string' ? v.replace(/[^\p{L}\p{N}\p{Zs}.,:;'’“”"()/+=_–—×?!%-]/gu, '').slice(0, 160).trim() : '');
export function clean(raw, experiments, { url, now = new Date() } = {}) {
  const x = experiments.find((e) => e.id === raw?.experiment);
  if (!x) return null;
  const part = (p) => (p && typeof p === 'object' && RESULTS.includes(p.result) ? {
    result: p.result, passed: count(p.passed), failed: count(p.failed), seconds: count(p.seconds),
    ...(Array.isArray(p.measured) && p.measured.length === 2 && p.measured.every((v) => count(v) !== null) ? { measured: p.measured.map(count) } : {}),
    ...(p.result === 'caught' && Array.isArray(p.by) ? { by: p.by.slice(0, 12).map(name).filter(Boolean) } : {}),
  } : null);
  const wrong = Array.isArray(raw.wrong) ? raw.wrong.slice(0, x.wrong.length).map(part) : [];
  return { experiment: x.id, ...(x.commit ? { commit: x.commit } : {}), lines: x.wrong.map((w) => w.line), at: now.toISOString().slice(0, 16) + 'Z', written: part(raw.written), wrong: wrong.includes(null) ? [] : wrong, ...(url ? { url } : {}) };
}
export const runUrl = (e = process.env) => { const u = `${e.GITHUB_SERVER_URL}/${e.GITHUB_REPOSITORY}/actions/runs/${e.GITHUB_RUN_ID}`; return /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/actions\/runs\/\d+$/.test(u) ? u : undefined; };
/** Every readable result in a folder, checked and rebuilt. */
export function readResults(dir, experiments, how) {
  const files = dir && existsSync(dir) ? readdirSync(dir, { recursive: true }).filter((f) => String(f).endsWith('.json')).sort() : [];
  return files.map((f) => { try { return clean(JSON.parse(readFileSync(join(dir, String(f)), 'utf8').slice(0, 60_000)), experiments, how); } catch { return null; /* an unreadable result is no result */ } }).filter(Boolean);
}
export function say(r, x) {
  const code = x.repo ? `Code: [${x.repo}@${x.commit.slice(0, 7)}](https://github.com/${x.repo}/tree/${x.commit})` : `Code: \`${x.folder}\``, end = `${code}${r.url ? ` · [This run](${r.url})` : ''}`;
  if (!r.written) return `**${x.question}** could not be run. The code did not install or build. This issue stays open until someone has looked at it.\n\n${end}`;
  if (r.written.result !== 'past') return `**The tests failed as written.** ${r.written.failed ?? 'Some'} failed and ${r.written.passed ?? 0} passed. This issue stays open until someone has looked at it.\n\n${end}`;
  return `**${x.question}**\n\n${table(x, r)}\n\n${expected(r, x) ? '' : 'One of these did not do what the page says. This issue stays open until someone has looked at it.\n\n'}${end}`;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { experiments } = JSON.parse(readFileSync(new URL('./experiments.json', import.meta.url), 'utf8')), strict = process.argv[2] === '--as-expected', dir = process.argv[strict ? 3 : 2];
  const file = new URL('../record/runs.json', import.meta.url), results = readResults(dir, experiments, { url: runUrl() });
  if (strict) {
    const bad = experiments.filter((x) => !results.some((r) => r.experiment === x.id && expected(r, x)));
    for (const x of bad) console.error(`${x.id} ${x.slug}: did not run, or a wrong line did something else than the page says.`);
    process.exit(bad.length ? 1 : 0);
  }
  const runs = [...JSON.parse(readFileSync(file, 'utf8')).runs, ...results];
  writeFileSync(file, JSON.stringify({ runs: experiments.flatMap((x) => runs.filter((r) => r.experiment === x.id).slice(-KEEP)) }, null, 1) + '\n');
}
