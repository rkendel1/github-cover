// The experiments run original code. These tests check that it is original, that it behaves here as it does on GitHub,
// and that each reproduction agrees with what it reproduces.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash, webcrypto } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { lines } from '../../build/bundles.mjs';
import { readJson } from '../../build/content.mjs';
import { checkCopies } from '../../build/originals.mjs';
import { open } from '../../build/worker.mjs';
import { sha256 } from '../../site/stand-ins/crypto.js';
import { standing, verify } from '../../site/run/citation.js';
const { exhibits } = readJson('exhibits/exhibits.json'), { proofs } = readJson('proofs/proofs.json'), { runs } = readJson('record/runs.json');
const file = (p) => readFileSync(new URL(`../../${p}`, import.meta.url)), proof = (id) => proofs.find((p) => p.id === id), tried = async (name, edit) => (await open(name, edit)).call('test');
const failed = (r) => r.filter((t) => !t.passed).map((t) => t.name.split(' › ').at(-1));

test('every copied file is the original, byte for byte', () => { assert.deepEqual(checkCopies(), []); });
test('each gap is in the line that GitHub breaks, at the commit that GitHub tests', () => {
  for (const [name, l] of Object.entries(lines)) { const x = exhibits.find((e) => e.id === l.exhibit); assert.equal(l.before + l.original + l.after, x.sabotage.find, name); assert.equal(l.before + l.ours + l.after, x.sabotage.replace, name); assert.equal(l.commit, x.commit, name); }
});
test('SHA-256 in the page is SHA-256', async () => {
  for (const n of [0, 1, 55, 56, 63, 64, 65, 119, 120, 1000, 70001]) { const b = webcrypto.getRandomValues(new Uint8Array(Math.min(n, 65536))), long = Buffer.concat([b, Buffer.alloc(n - b.length, 7)]); assert.equal(sha256(new Uint8Array(long)), createHash('sha256').update(long).digest('hex'), String(n)); }
});

test('cent: all 19 original tests give the results that GitHub recorded, as written and broken', async () => {
  const load = Object.fromEntries(['fixtures', 'fixtures/shapes', 'docs/evaluation'].flatMap((d) => readdirSync(new URL(`../../originals/xls-intel/${d}`, import.meta.url), { withFileTypes: true }).filter((f) => f.isFile()).map((f) => [`/${d}/${f.name}`, new Uint8Array(file(`originals/xls-intel/${d}/${f.name}`))]))), on = runs.find((r) => r.exhibit === 2);
  const go = async (edit) => { const w = await open('cent-tests', edit); await w.call('load', load); return w.call('test'); };
  const good = await go(), bad = await go(lines['cent-tests'].ours);
  assert.equal(good.length, on.intact.passed); assert.deepEqual(failed(good), []); assert.equal(failed(bad).length, on.sabotaged.failed); assert.deepEqual(failed(bad).sort(), [...proof(2).tests].sort());
});
test('cent: 106 of 106 match as written, 93 with a cent too many, and one total is 375.73, never 375.75', async () => {
  const book = new Uint8Array(file('originals/xls-intel/fixtures/order-tracker.xlsx')), check = async (edit) => { const w = await open('cent', edit); await w.call('load', book); return w.call('check'); };
  const good = await check(), bad = await check(lines.cent.ours); assert.deepEqual([good.matched, good.checked, bad.matched], [106, 106, 93]);
  const total = bad.mismatched.find((m) => Math.abs(Number(m.cached) - 375.73) < 1e-9); assert.ok(total, JSON.stringify(bad.mismatched[0])); assert.equal(Number(total.computed).toFixed(2), '375.75');
  assert.equal((await check('b + a')).matched, 106); assert.equal((await check('a + b + (a > 1e6 ? 1 : 0)')).matched, 106, 'a wrong line that the workbook never reaches');
});
for (const [name, id, n] of [['mass', 7, 5], ['release', 5, 8], ['saved', 4, 3]]) test(`${name}: the original tests pass as written, and the one that GitHub names fails when the line is broken`, async () => {
  const good = await tried(name), bad = await tried(name, lines[name].ours); assert.equal(good.length, n); assert.deepEqual(failed(good), []);
  assert.ok(failed(bad).length >= 1); for (const f of failed(bad)) assert.ok(proof(id).tests.includes(f), f);
});
test('mass: the flag follows the share, and the answer does not change', async () => {
  const input = { state: 'x', question: 'y?', options: [{ id: 'yes', description: 'a' }, { id: 'no', description: 'b' }] }, slot = (t) => [{ token: 'The', p: 1 - t }, { token: 'A', p: t * 0.51 }, { token: 'B', p: t * 0.49 }];
  const w = await open('mass'), low = await w.call('decide', input, slot(0.18)), high = await w.call('decide', input, slot(0.98)), off = await (await open('mass', '0')).call('decide', input, slot(0.18));
  assert.deepEqual([low.selected, high.selected, low.low, high.low, off.low], ['yes', 'yes', true, false, false]); assert.ok(Math.abs(low.probabilities.yes - 0.51) < 1e-9);
});
test('release: wrong bytes are refused and not kept, and a lost connection is something else', async () => {
  const w = await open('release'), digest = await w.call('digest', new Uint8Array([1, 2, 3])), of = (chunks, more) => w.call('acquire', { digest, chunks: chunks.map((c) => new Uint8Array(c)), ...more });
  const bad = await of([[1, 2], [4]]), lost = await of([[1, 2]], { dies: true }), good = await of([[1, 2], [3]]);
  assert.deepEqual([good.ok, good.handedOver, good.cached > 0], [true, 3, true]); assert.deepEqual([bad.ok, bad.handedOver, bad.cached], [false, 0, 0]); assert.deepEqual([lost.ok, lost.handedOver, lost.cached], [false, 0, 0]); assert.notEqual(bad.kind, lost.kind);
});
test('saved: nothing starts without an approval, and “saved” alone is not “checked”', async () => {
  const w = await open('saved'); await w.call('begin'); const id = await w.call('ask', 'Bergen'); await assert.rejects(w.call('claim', id));
  await w.call('approve', id); assert.ok(await w.call('claim', id)); await w.call('settle', id, { outcome: 'succeeded', output: { id: 'c1', name: 'Acme', city: 'Bergen' }, verified: false });
  const said = await w.call('look', id); const again = await w.call('ask', 'Bergen'); await w.call('approve', again); await w.call('claim', again); await w.call('settle', again, { outcome: 'succeeded', output: { id: 'c1', name: 'Acme', city: 'Bergen' }, verified: true }); const read = await w.call('look', again);
  assert.deepEqual([said.status, said.verified, said.stage === read.stage], ['succeeded', false, false]); assert.deepEqual([read.status, read.verified, read.stage], ['succeeded', true, 'VALIDATED']);
});
test('provider: a running client follows the change, and with the fault it keeps the first answer', async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), other = { provider: 'provider-two', model: 'model-b', key: 'second' };
  for (const [edit, want] of [[undefined, 'provider-two'], ['hit', 'provider-one']]) { const w = await open('provider', edit); await w.call('begin', { ttlSeconds: 5, maxStaleSeconds: 5 }); assert.equal((await w.call('ask')).provider, 'provider-one'); await w.call('point', other); await wait(300); assert.equal((await w.call('ask')).provider, want); }
});

test('byte: the original identity code, compiled, gives the ID that the original program printed', async () => {
  const { instance } = await WebAssembly.instantiate(file('originals/portability/identity.wasm'), {}), x = instance.exports, put = (b) => { const p = x.alloc(b.length); new Uint8Array(x.memory.buffer, p, b.length).set(b); return [p, b.length]; };
  const app = file('originals/portability/hello/app.wasm'), manifest = file('originals/portability/hello/app.manifest.json'), printed = file('originals/portability/hello/inspect.txt').toString();
  const n = x.identify(...put(manifest), ...put(app)), id = JSON.parse(new TextDecoder().decode(new Uint8Array(x.memory.buffer, x.answer(), n))).id;
  assert.equal(id, printed.match(/Application ID:\s+(sha256:\w+)/)[1]); assert.equal(createHash('sha256').update(app).digest('hex'), printed.match(/SHA256:\s+(\w+)/)[1]); assert.equal(app.length, 508);
});

// The original is Python. Its two neighbours, the target and the standard, are replaced by the few lines that this check asks of them.
const PY = `
import sys, json, types, importlib.util
job = json.load(sys.stdin); pkg = types.ModuleType('b'); pkg.__path__ = []; targets = types.ModuleType('b.targets'); targets.normalize_path = lambda p: p
sys.modules['b'] = pkg; sys.modules['b.targets'] = targets
spec = importlib.util.spec_from_loader('b.assessment', loader=None); m = importlib.util.module_from_spec(spec); m.__package__ = 'b'; sys.modules['b.assessment'] = m
exec(compile(job['code'], 'assessment.py', 'exec'), m.__dict__)
class T:
    kind = 'repository'; ref = '.'
    def has_file(self, p): return p in job['files']
    def read(self, p): return job['files'][p]
    def kind_of(self, p): return 'source'
    def file_sha256(self, p): return ''
class S: evidence_caps = {'source': 'verified'}; evidence_locators = {'source': 'file'}
print(json.dumps([m.verify_evidence({**e, 'kind': 'source'}, T(), S()) for e in job['evidence']]))
`;
test('citation: the rewritten check agrees with the original Python, for every citation and with the fault', () => {
  const x = exhibits.find((e) => e.id === 6), code = file(`originals/boundry-review/${x.sabotage.file}`).toString(), text = file('originals/bx/feltkit/runs.ts').toString(), all = text.split('\n'), files = { 'feltkit/runs.ts': text, 'short.txt': 'one\ntwo\n' };
  const evidence = [];
  for (let i = 1; i <= all.length; i += 7) for (const d of [0, 2, 3, 4, 9, -5]) evidence.push({ locator: `feltkit/runs.ts:${i}`, excerpt: all[i - 1 + d] ?? 'nothing at all here' });
  evidence.push(...[['', 'x'], ['  ', 'x'], ['feltkit/runs.ts', all[127]], ['feltkit/runs.ts:128', all[127].replace('verified', 'approved')], ['feltkit/runs.ts:120-130', `${all[121]}\n   ${all[122]}`], ['feltkit/runs.ts:0', all[0]], ['feltkit/runs.ts:9-3', all[0]], ['feltkit/runs.ts:99999', all[0]], ['nope.ts:1', 'made up entirely'], ['feltkit/runs.ts:128', 'const'], ['feltkit/runs.ts:128', undefined], ['short.txt:2', 'two'], ['short.txt:3', undefined], ['short.txt:1-2', 'one two and more']].map(([locator, excerpt]) => ({ locator, ...(excerpt ? { excerpt } : {}) })), { locator: 'feltkit/runs.ts:128', excerpt: 'const', note: 'See this.' });
  for (const [search, source] of [[true, code], [false, code.replace(x.sabotage.find, x.sabotage.replace)]]) {
    const original = JSON.parse(execFileSync('python3', ['-I', '-c', PY], { input: JSON.stringify({ code: source, files, evidence }), encoding: 'utf8', maxBuffer: 1e8 }));
    evidence.forEach((e, i) => { const [kept, why] = original[i], mine = verify(e, files, { search }), at = JSON.stringify(e); assert.equal(mine.kept, kept !== null, at); if (kept) assert.deepEqual([mine.provenance, mine.locator, mine.note ?? null], [kept.provenance, kept.locator, kept.note ?? null], at); else assert.equal(mine.why, why, at); });
    if (search) assert.ok(original.filter(([k]) => k).length > 20 && original.filter(([k]) => !k).length > 20, 'both answers are common in this comparison');
  }
  assert.equal(standing('satisfied', [{ kept: false }]), 'unverified'); assert.equal(standing('satisfied', [{ kept: false }, { kept: true }]), 'satisfied');
});
