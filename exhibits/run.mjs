// Re-runs one exhibit: clone the public repository at a pinned commit, run its own tests, then break one
// named line and run them again. The first run should pass and the second should fail. Both are reported as they happen.
//   node exhibits/run.mjs <id> <out.json> [work-dir]
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { counts, tail } from './parse.mjs';

const [id, out, work] = process.argv.slice(2);
const { exhibits } = JSON.parse(readFileSync(new URL('./exhibits.json', import.meta.url), 'utf8'));
const x = exhibits.find((e) => String(e.id) === id);
if (!x || !out) { console.error('usage: node exhibits/run.mjs <1-7> <out.json> [work-dir]'); process.exit(2); }
if (work) mkdirSync(work, { recursive: true });
const dir = mkdtempSync(join(work ?? tmpdir(), `exhibit-${x.id}-`));
const env = { ...process.env, CI: '1', NO_COLOR: '1', PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: '1' };
// The code under test learns nothing about this runner: no tokens, and no files that steer later steps.
for (const k of Object.keys(env)) if (/TOKEN|SECRET|PASSWORD|_KEY$|^GITHUB_|^ACTIONS_/i.test(k)) delete env[k];
delete env.FORCE_COLOR; delete env.NODE_TEST_CONTEXT;

function sh(command, minutes = 20) {
  console.log(`\n$ ${command}`);
  const r = spawnSync('bash', ['-c', command], { cwd: dir, env, encoding: 'utf8', timeout: minutes * 60_000, maxBuffer: 64e6 });
  const text = `${r.stdout ?? ''}${r.stderr ?? ''}`;
  process.stdout.write(text.slice(-6000));
  return { ok: r.status === 0, text };
}
function suite() {
  const started = Date.now();
  const runs = x.test.map((c) => sh(c));
  const text = runs.map((r) => r.text).join('\n');
  // Some exhibits also print what they measured, as “measured 3 of 4”. It is recorded, and decides nothing.
  const m = x.measure ? /^measured (\d+) of (\d+)$/m.exec(sh(x.measure).text) : null;
  return { ok: runs.every((r) => r.ok), ...counts(text), ...(m ? { measured: [Number(m[1]), Number(m[2])] } : {}), seconds: Math.round((Date.now() - started) / 1000), text };
}

const result = { exhibit: x.id, repo: x.repo, commit: x.commit, at: new Date().toISOString().slice(0, 16) + 'Z', intact: null, sabotaged: null, error: null };
try {
  for (const c of ['git init -q .', `git remote add origin https://github.com/${x.repo}`, `git fetch -q --depth 1 origin ${x.commit}`, 'git checkout -q FETCH_HEAD', ...x.setup]) {
    if (!sh(c).ok) throw new Error(`setup failed: ${c}`);
  }
  const intact = suite();
  result.intact = { ok: intact.ok, passed: intact.passed, failed: intact.failed, seconds: intact.seconds, ...(intact.measured ? { measured: intact.measured } : {}) };
  if (!intact.ok) result.error = tail(intact.text);
  if (intact.ok) {
    const file = join(dir, x.sabotage.file), source = readFileSync(file, 'utf8');
    if (source.split(x.sabotage.find).length !== 2) throw new Error('the line to break was not found exactly once');
    writeFileSync(file, source.replace(x.sabotage.find, () => x.sabotage.replace));
    const broken = suite();
    // A sabotage that stops the code from compiling proves nothing: only a failing test counts as noticing.
    result.sabotaged = { noticed: !broken.ok && broken.failed > 0, passed: broken.passed, failed: broken.failed, seconds: broken.seconds, ...(broken.measured ? { measured: broken.measured } : {}) };
  }
} catch (e) { result.error = String(e.message).slice(0, 300); }
rmSync(dir, { recursive: true, force: true });
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(result, null, 2) + '\n');
console.log('\n' + JSON.stringify(result, null, 2));
