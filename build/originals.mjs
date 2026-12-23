// Exact copies of the public source files that the site runs, each at the commit the demonstrations test.
//   node build/originals.mjs --check      every copy still has the Git hash in originals/files.json
//   node build/originals.mjs --external   every copy is the file GitHub serves at that commit
//   node build/originals.mjs --fetch      download them again, and write the hashes
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), LIST = join(ROOT, 'originals/files.json');
export const blob = (b) => createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
export const originals = () => JSON.parse(readFileSync(LIST, 'utf8'));
export const local = (repo, path) => join(ROOT, 'originals', repo.split('/')[1], path);
const all = (list) => list.flatMap((r) => Object.keys(r.files).map((path) => ({ repo: r.repo, commit: r.commit, path, hash: r.files[path], file: local(r.repo, path) })));

/** The problems with the copies, or an empty list. */
export function checkCopies(list = originals()) {
  return all(list).flatMap((f) => (!existsSync(f.file) ? [`originals: ${f.path} is missing`] : blob(readFileSync(f.file)) === f.hash ? [] : [`originals: ${f.repo} ${f.path} is not the original file`]));
}
const raw = async ({ repo, commit, path }) => {
  for (let i = 0; i < 4; i++) { try { const r = await fetch(`https://raw.githubusercontent.com/${repo}/${commit}/${path}`, { signal: AbortSignal.timeout(20_000) }); if (r.ok) return Buffer.from(await r.arrayBuffer()); if (r.status === 404) return null; } catch { /* try again */ } await new Promise((r) => setTimeout(r, 1000 * (i + 1))); }
  throw new Error(`GitHub did not answer for ${path}`);
};
/** Every copy compared with GitHub. */
export async function checkOutside(list = originals()) {
  const files = all(list), problems = []; let i = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < files.length) { const f = files[i++], b = await raw(f).catch(() => undefined); if (b === undefined) problems.push(`originals: could not compare ${f.repo} ${f.path}`); else if (!b || blob(b) !== f.hash) problems.push(`originals: GitHub serves another ${f.repo} ${f.path}`); } }));
  return { problems, files: files.length };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--fetch')) {
    const list = originals();
    for (const r of list) for (const path of Object.keys(r.files)) { const b = await raw({ ...r, path }); if (!b) throw new Error(`${r.repo} has no ${path}`); const to = local(r.repo, path); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, b); r.files[path] = blob(b); }
    writeFileSync(LIST, `${JSON.stringify(list, null, 1)}\n`);
  }
  const problems = [...checkCopies(), ...(process.argv.includes('--external') ? (await checkOutside()).problems : [])];
  console.log(problems.length ? problems.join('\n') : `${all(originals()).length} original files, each as committed`); process.exit(problems.length ? 1 : 0);
}
