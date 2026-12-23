// Stands in for `node:fs`, `node:fs/promises`, `node:os` and `node:path`: files that exist only in this page's memory.
const files = new Map(), folders = new Set(['/']); let serial = 0;
const missing = (p) => Object.assign(new Error(`ENOENT: no such file, ${p}`), { code: 'ENOENT' });
const norm = (p) => { const out = []; for (const s of String(p?.pathname ?? p).split('/')) if (s === '..') out.pop(); else if (s && s !== '.') out.push(s); return `/${out.join('/')}`; };
/** Puts a file where the original code will look for it. */
export const place = (path, bytes) => files.set(norm(path), bytes);
export const placed = () => [...files.keys()];
export const readFileSync = (p, as) => { const f = files.get(norm(p)); if (!f) throw missing(p); return as ? new TextDecoder().decode(f) : f; };
export const readFile = async (p, as) => readFileSync(p, as);
export const writeFile = async (p, b) => { files.set(norm(p), typeof b === 'string' ? new TextEncoder().encode(b) : new Uint8Array(b)); };
export const mkdir = async (p) => { folders.add(norm(p)); };
export const mkdtemp = async (p) => { const d = `${norm(p)}${++serial}`; folders.add(d); return d; };
export const stat = async (p) => { const f = files.get(norm(p)); if (!f && !folders.has(norm(p))) throw missing(p); return { size: f?.length ?? 0, isFile: () => Boolean(f), isDirectory: () => !f }; };
export const rename = async (a, b) => { const f = files.get(norm(a)); if (!f) throw missing(a); files.delete(norm(a)); files.set(norm(b), f); };
export const rm = async (p) => { const at = norm(p); for (const k of files.keys()) if (k === at || k.startsWith(`${at}/`)) files.delete(k); };
export const readdir = async (p) => { const at = norm(p); return [...files.keys()].filter((k) => k.startsWith(`${at}/`)).map((k) => ({ name: k.slice(k.lastIndexOf('/') + 1), parentPath: k.slice(0, k.lastIndexOf('/')), isFile: () => true, isDirectory: () => false })); };
export async function open(p) {
  const at = norm(p), parts = [], join = () => { const out = new Uint8Array(parts.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of parts) { out.set(x, i); i += x.length; } files.set(at, out); };
  join(); return { writeFile: async (b) => { parts.push(new Uint8Array(b)); join(); }, close: async () => {}, createWriteStream: () => ({ write: (b) => { parts.push(new Uint8Array(b)); return true; }, once: (_, f) => f(), end: (f) => { join(); f?.(); }, destroy: () => {} }) };
}
export const createReadStream = (p) => Object.assign((async function* () { yield readFileSync(p); })(), { destroy() {} });
export const tmpdir = () => '/tmp';
export const join = (...p) => norm(p.join('/')), resolve = (...p) => norm(p.reduce((a, b) => (String(b).startsWith('/') ? b : `${a}/${b}`), '/')), dirname = (p) => norm(p).replace(/\/[^/]*$/, '') || '/', basename = (p) => norm(p).split('/').pop(), extname = (p) => /\.[^./]*$/.exec(p)?.[0] ?? '', isAbsolute = (p) => String(p).startsWith('/'), relative = (a, b) => norm(b).replace(`${norm(a)}/`, ''), sep = '/';
export const fileURLToPath = (u) => new URL(u).pathname, pathToFileURL = (p) => new URL(`file://${norm(p)}`);
export default { join, resolve, dirname, basename, extname, isAbsolute, normalize: norm, relative, sep, readFileSync, createReadStream, tmpdir };
