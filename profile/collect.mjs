// Asks the public repositories in profile/work.json which of Boundry's packages they declare: node profile/collect.mjs
import { execFile } from 'node:child_process'; import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { promisify } from 'node:util';
const run = promisify(execFile), root = new URL('..', import.meta.url), names = Object.keys(JSON.parse(readFileSync(new URL('profile/work.json', root), 'utf8')).repositories), dir = mkdtempSync(join(tmpdir(), 'work-')), OURS = /^(@(feltdb|appport|authboundry|appboundry|boundry)\/|appport$|feltkit$|appboundry$|authboundry$)/;
async function one(name) {
  const d = join(dir, name), git = async (...a) => (await run('git', ['-C', d, ...a], { maxBuffer: 1 << 28 })).stdout, uses = new Set(), own = new Set();
  await run('git', ['clone', '-q', '--no-checkout', '--filter=blob:none', '--depth=1', `https://github.com/rkendel1/${name}.git`, d], { env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
  for (const f of (await git('ls-tree', '-r', '--name-only', 'HEAD')).split('\n').filter((v) => /^([^/]+\/){0,2}package\.json$/.test(v) && !/node_modules|vendor|template|fixture/.test(v)).slice(0, 40)) { let p = {}; try { p = JSON.parse(await git('show', `HEAD:${f}`)); } catch { continue; } own.add(p.name); for (const k of ['dependencies', 'devDependencies', 'peerDependencies']) for (const v of Object.keys(p[k] ?? {})) if (OURS.test(v)) uses.add(v); }
  rmSync(d, { recursive: true, force: true }); return [...uses].filter((v) => !own.has(v)).sort();
}
const out = {}; let next = 0; await Promise.all(Array.from({ length: 12 }, async () => { while (next < names.length) { const n = names[next++]; out[n] = await one(n); } })); rmSync(dir, { recursive: true, force: true });
writeFileSync(new URL('record/uses.json', root), `{\n${names.map((n) => ` ${JSON.stringify(n)}: ${JSON.stringify(out[n])}`).join(',\n')}\n}\n`);
console.log(`${names.length} repositories, ${Object.values(out).filter((v) => v.length).length} use at least one package`);
