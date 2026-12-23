// Takes result files from the runner and adds them to the record. The files come from a job that ran other code,
// so every field is checked and rebuilt here. Nothing is copied through.
//   node exhibits/record.mjs <results-dir>               writes record/runs.json
//   node exhibits/record.mjs --all-good <results-dir>    fails unless every exhibit passed and caught its broken line
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { good } from '../profile/state.mjs';
const KEEP = 12;
const count = (v) => (Number.isInteger(v) && v >= 0 && v < 1e6 ? v : null);
export function clean(raw, exhibits, { url, now = new Date() } = {}) {
  const x = exhibits.find((e) => e.id === raw?.exhibit);
  if (!x) return null;
  const measured = (m) => (Array.isArray(m) && m.length === 2 && m.every((v) => count(v) !== null) ? { measured: m.map(count) } : {});
  const part = (p, flag) => (p && typeof p === 'object' ? { [flag]: p[flag] === true, passed: count(p.passed), failed: count(p.failed), seconds: count(p.seconds), ...measured(p.measured) } : null);
  return { exhibit: x.id, repo: x.repo, commit: x.commit, at: now.toISOString().slice(0, 16) + 'Z', intact: part(raw.intact, 'ok'), sabotaged: part(raw.sabotaged, 'noticed'), where: 'github', ...(url ? { url } : {}) };
}
export const runUrl = (e = process.env) => { const u = `${e.GITHUB_SERVER_URL}/${e.GITHUB_REPOSITORY}/actions/runs/${e.GITHUB_RUN_ID}`; return /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/actions\/runs\/\d+$/.test(u) ? u : undefined; };
/** Every readable result in a folder, checked and rebuilt. */
export function readResults(dir, exhibits, how) {
  const files = dir && existsSync(dir) ? readdirSync(dir, { recursive: true }).filter((f) => String(f).endsWith('.json')).sort() : [];
  return files.map((f) => { try { return clean(JSON.parse(readFileSync(join(dir, String(f)), 'utf8').slice(0, 20_000)), exhibits, how); } catch { return null; /* an unreadable result is no result */ } }).filter(Boolean);
}
export function say(r, x) {
  const s = [];
  if (!r.intact) s.push(`**Exhibit ${r.exhibit} could not be run.** The code did not install or build.`);
  else if (!r.intact.ok) s.push(`**The test failed.** ${r.intact.failed ?? 'Some'} failed and ${r.intact.passed ?? 0} passed, in ${r.intact.seconds} seconds.`);
  else {
    s.push(`**As written:** ${r.intact.passed} passed, none failed, in ${r.intact.seconds} seconds.`);
    s.push(`**With one line broken:** ${r.sabotaged?.noticed ? `${r.sabotaged.failed} failed. The tests noticed.` : '**the tests did not notice.**'}\n\n> ${x.sabotage.says}`);
  }
  if (!(r.intact?.ok && r.sabotaged?.noticed)) s.push('This issue stays open until someone has looked at it.');
  s.push(`Code: [${x.repo}@${x.commit.slice(0, 7)}](https://github.com/${x.repo}/tree/${x.commit})${r.url ? ` · [Full log](${r.url})` : ''}`);
  return s.join('\n\n');
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { exhibits } = JSON.parse(readFileSync(new URL('./exhibits.json', import.meta.url), 'utf8')), strict = process.argv[2] === '--all-good', dir = process.argv[strict ? 3 : 2];
  const file = new URL('../record/runs.json', import.meta.url), results = readResults(dir, exhibits, { url: runUrl() });
  if (strict) {
    const bad = exhibits.filter((x) => !results.some((r) => r.exhibit === x.id && good(r)));
    for (const x of bad) console.error(`Exhibit ${x.id} (${x.repo}) did not pass, or did not catch its broken line.`);
    process.exit(bad.length ? 1 : 0);
  }
  const runs = [...JSON.parse(readFileSync(file, 'utf8')).runs, ...results];
  writeFileSync(file, JSON.stringify({ runs: exhibits.flatMap((x) => runs.filter((r) => r.exhibit === x.id).slice(-KEEP)) }, null, 1) + '\n');
}
