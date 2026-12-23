// Counts what profile/work.json talks about, from the public repositories themselves: node profile/collect.mjs
import { execFile } from 'node:child_process'; import { promisify } from 'node:util'; import { readFileSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const run = promisify(execFile), root = new URL('..', import.meta.url), work = JSON.parse(readFileSync(new URL('profile/work.json', root), 'utf8')), names = work.questions.flatMap((q) => Object.keys(q.repositories));
const quotes = Object.fromEntries(work.questions.map((q) => q.quote)), dir = mkdtempSync(join(tmpdir(), 'work-')), PEOPLE = /^(rkendel1|Randy|Randy Kendel)$/, AGENTS = /^(Claude|copilot-swe-agent\[bot\]|Copilot|Eve|v0|da-prompt factory)$/, plain = (s) => s.replace(/[*_`]|\]\([^)]*\)|\[/g, '').replace(/\s+/g, ' ').replace(/’/g, "'");
const OURS = /^(@(feltdb|appport|authboundry|appboundry|boundry)\/|appport$|feltkit$|appboundry$|authboundry$)/;
async function one(name) {
  const d = join(dir, name), git = async (...a) => (await run('git', ['-C', d, ...a], { maxBuffer: 1 << 28 })).stdout;
  await run('git', ['clone', '-q', '--no-checkout', '--filter=blob:none', '--single-branch', `https://github.com/rkendel1/${name}.git`, d], { env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
  const commit = (await git('rev-parse', 'HEAD')).trim(), log = (await git('log', '--format=%an%x09%cs')).trim().split('\n').map((l) => l.split('\t')), files = (await git('ls-tree', '-r', '--name-only', 'HEAD')).split('\n').filter((f) => /^([^/]+\/){0,2}package\.json$/.test(f) && !/node_modules|vendor|template|fixture/.test(f)).slice(0, 40), uses = new Set(), own = new Set();
  for (const f of files) { let p = {}; try { p = JSON.parse(await git('show', `HEAD:${f}`)); } catch { continue; } own.add(p.name); for (const k of ['dependencies', 'devDependencies', 'peerDependencies']) for (const v of Object.keys(p[k] ?? {})) if (OURS.test(v)) uses.add(v); }
  if (quotes[name]) { const readme = plain(await git('show', 'HEAD:README.md')); if (!readme.includes(plain(quotes[name]))) throw new Error(`${name}: the README does not say “${quotes[name]}”`); }
  const by = (r) => log.filter((l) => r.test(l[0])).length, person = by(PEOPLE), agent = by(AGENTS); rmSync(d, { recursive: true, force: true });
  return [name, { commit, commits: log.length, person, agent, other: log.length - person - agent, last: log.map((l) => l[1]).sort().at(-1), uses: [...uses].filter((v) => !own.has(v)).sort() }];
}
const out = {}; let next = 0;
await Promise.all(Array.from({ length: 12 }, async () => { while (next < names.length) { const n = names[next++]; const [k, v] = await one(n); out[k] = v; } }));
rmSync(dir, { recursive: true, force: true });
writeFileSync(new URL('record/work.json', root), `${JSON.stringify({ at: new Date().toISOString().slice(0, 10), repositories: Object.fromEntries(names.map((n) => [n, out[n]])) }, null, 1)}\n`);
const all = Object.values(out); console.log(names.length, 'repositories', all.reduce((s, v) => s + v.commits, 0), 'commits; person', all.reduce((s, v) => s + v.person, 0), 'agent', all.reduce((s, v) => s + v.agent, 0), 'other', all.reduce((s, v) => s + v.other, 0), '; use ours', all.filter((v) => v.uses.length).length);
