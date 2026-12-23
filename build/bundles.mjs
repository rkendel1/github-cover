// Bundles the original source files for the browser. In one line of each, the condition or value that the demonstration
// breaks on GitHub becomes a gap that the page fills in: with the original text, with ours, or with the visitor's.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), at = (...p) => join(ROOT, ...p);
const { exhibits } = JSON.parse(readFileSync(at('exhibits/exhibits.json'), 'utf8'));
export const GAP = '__THE_LINE__';
/** The editable part of each line. The whole line is the one the exhibit changes on GitHub, so the two cannot drift apart. */
const PARTS = { cent: [2, 'a + b'], 'cent-tests': [2, 'a + b'], provider: [3, 'hit && !hit.invalid && age < hit.result.ttlSeconds * 1000'], saved: [4, 'r.effect === "read" || a.verified === true'], release: [5, 'result.digest !== digest'], mass: [7, '0.5'] };
export const lines = Object.fromEntries(Object.entries(PARTS).map(([name, [id, original]]) => {
  const x = exhibits.find((e) => e.id === id), { file, find, replace } = x.sabotage, i = find.indexOf(original), before = find.slice(0, i), after = find.slice(i + original.length);
  if (i < 0 || !replace.startsWith(before) || !replace.endsWith(after)) throw new Error(`${name}: the editable part is not the part that exhibit ${id} changes`);
  const code = readFileSync(at('originals', x.repo.split('/')[1], file), 'utf8'), n = code.split('\n').findIndex((l) => l.includes(find)) + 1;
  if (!n || code.split(find).length !== 2) throw new Error(`${name}: ${file} does not hold that line exactly once`);
  return [name, { exhibit: id, repo: x.repo, commit: x.commit, file, line: n, before, original, after, ours: replace.slice(before.length, replace.length - after.length) }];
}));
const stand = (f) => at('site/stand-ins', f), alias = {
  'node:crypto': stand('crypto.js'), crypto: stand('crypto.js'), 'node:fs': stand('files.js'), fs: stand('files.js'), path: stand('files.js'), 'node:fs/promises': stand('files.js'), 'node:path': stand('files.js'), 'node:os': stand('files.js'), 'node:url': stand('files.js'), 'node:assert/strict': stand('assert.js'), 'node:test': stand('test.js'), vitest: stand('test.js'),
  '@feltdb/feltkit/testing': stand('feltkit.js'), '@feltdb/feltkit/client': stand('feltkit.js'), '@feltdb/feltkit': stand('feltkit.js'), '@mlc-ai/web-llm': stand('absent.js'), '@appport/resolver-core': at('originals/resolver/packages/core/src/index.ts'),
};
const gap = (name) => ({ name: 'gap', setup(b) {
  const l = lines[name], file = l && at('originals', l.repo.split('/')[1], l.file); if (!l) return;
  b.onLoad({ filter: /\/originals\// }, ({ path }) => { if (path !== file) return; const code = readFileSync(path, 'utf8'); return { contents: code.replace(l.before + l.original + l.after, () => l.before + GAP + l.after), loader: path.endsWith('.ts') ? 'ts' : 'js' }; });
} });
// Original TypeScript files import each other with a .js ending.
const endings = { name: 'endings', setup(b) { b.onResolve({ filter: /^\.\.?\/.*\.js$/ }, ({ path, resolveDir }) => { const ts = resolve(resolveDir, path.replace(/\.js$/, '.ts')); return existsSync(ts) ? { path: ts } : undefined; }); } };
export async function bundle(name, { to, platform = 'browser' } = {}) {
  const r = await build({ absWorkingDir: ROOT, entryPoints: [at('site/run', `${name}.js`)], bundle: true, format: 'esm', platform, target: 'es2022', outfile: to, write: Boolean(to), minifyWhitespace: true, minifySyntax: false, legalComments: 'none', alias, conditions: ['browser'], plugins: [gap(name), endings], metafile: true, logLevel: 'silent', define: { 'process.env.NODE_ENV': '"production"', 'import.meta.url': '"file:///tests/here.js"' } });
  const text = to ? readFileSync(to, 'utf8') : r.outputFiles[0].text; if (lines[name] && text.split(GAP).length !== 2) throw new Error(`${name}: the gap is in the bundle ${text.split(GAP).length - 1} times`);
  return { name, bytes: text.length, text, inputs: Object.keys(r.metafile.inputs).map((p) => relative(ROOT, at(p))) };
}
export const BUNDLES = [...Object.keys(PARTS), 'probe', 'app'];
