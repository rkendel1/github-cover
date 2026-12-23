// Runs one experiment. It fetches a public repository at a fixed commit, runs its own tests, and then runs them again for
// each wrong version of one line. It reports what happened, whether or not that is what we expect.
//   node experiments/run.mjs <id> <out.json> [work-dir]
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { counts, failing, tail } from './parse.mjs';
const HERE = fileURLToPath(new URL('..', import.meta.url));

/** A copy of the code under test, ready to run. `file` is the one with the line in it. */
export function prepare(x, work) {
  if (work) mkdirSync(work, { recursive: true });
  const dir = mkdtempSync(join(work ?? tmpdir(), `experiment-${x.id}-`));
  const env = { ...process.env, CI: '1', NO_COLOR: '1', PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: '1' };
  // The code under test learns nothing about this machine: no tokens, and no files that steer later steps.
  for (const k of Object.keys(env)) if (/TOKEN|SECRET|PASSWORD|_KEY$|^GITHUB_|^ACTIONS_/i.test(k)) delete env[k];
  delete env.FORCE_COLOR; delete env.NODE_TEST_CONTEXT;
  const sh = (command, minutes = 20) => {
    console.log(`\n$ ${command}`);
    const r = spawnSync('bash', ['-c', command], { cwd: dir, env, encoding: 'utf8', timeout: minutes * 60_000, maxBuffer: 64e6 }), text = `${r.stdout ?? ''}${r.stderr ?? ''}`;
    process.stdout.write(text.slice(-6000)); return { ok: r.status === 0, text };
  };
  const get = x.repo ? ['git init -q .', `git remote add origin https://github.com/${x.repo}`, `git fetch -q --depth 1 origin ${x.commit}`, 'git checkout -q FETCH_HEAD'] : [];
  if (!x.repo) cpSync(join(HERE, x.folder), dir, { recursive: true, filter: (p) => !p.includes('node_modules') });
  for (const c of [...get, ...x.setup]) if (!sh(c).ok) { rmSync(dir, { recursive: true, force: true }); throw new Error(`setup failed: ${c}`); }
  const file = join(dir, x.file), source = readFileSync(file, 'utf8');
  const suite = () => {
    const started = Date.now(), runs = x.test.map((c) => sh(c)), text = runs.map((r) => r.text).join('\n'), ok = runs.every((r) => r.ok), n = counts(text);
    // One experiment also prints what it measured, as “measured 3 of 4”. That is recorded, and decides nothing.
    const m = x.measure ? /^measured (\d+) of (\d+)$/m.exec(sh(x.measure).text) : null;
    // Code that no longer builds shows nothing. Only a failing test counts as noticing.
    return { result: ok ? 'past' : n.failed > 0 ? 'caught' : 'broken', ...n, seconds: Math.round((Date.now() - started) / 1000), ...(m ? { measured: [Number(m[1]), Number(m[2])] } : {}), ...(ok ? {} : { by: failing(text), error: n.failed > 0 ? undefined : tail(text) }) };
  };
  return { dir, source, suite, write: (text) => writeFileSync(file, text), done: () => rmSync(dir, { recursive: true, force: true }) };
}
export const find = (id) => JSON.parse(readFileSync(new URL('./experiments.json', import.meta.url), 'utf8')).experiments.find((e) => String(e.id) === String(id) || e.slug === id);
export function swap(source, from, to) { if (source.split(from).length !== 2) throw new Error('the line was not found exactly once'); return source.replace(from, () => to); }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [id, out, work] = process.argv.slice(2), x = find(id);
  if (!x || !out) { console.error('usage: node experiments/run.mjs <experiment> <out.json> [work-dir]'); process.exit(2); }
  const quiet = process.env.GITHUB_ACTIONS ? `quiet${process.pid}${Date.now()}` : null; // Test output cannot give GitHub commands.
  if (quiet) console.log(`::stop-commands::${quiet}`);
  const result = { experiment: x.id, repo: x.repo ?? null, commit: x.commit ?? null, at: new Date().toISOString().slice(0, 16) + 'Z', written: null, wrong: [], error: null };
  try {
    const p = prepare(x, work);
    try {
      result.written = p.suite();
      if (result.written.result === 'past') for (const w of x.wrong) { p.write(swap(p.source, w.find ?? x.line, w.line)); result.wrong.push(p.suite()); }
    } finally { p.done(); }
  } catch (e) { result.error = String(e.message).slice(0, 300); }
  if (quiet) console.log(`::${quiet}::`);
  mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, JSON.stringify(result, null, 2) + '\n');
  console.log('\n' + JSON.stringify(result, null, 2));
  const { report } = await import('./report.mjs'); report(x, result);
}
