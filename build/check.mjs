// Checks every link and number the profile and the site depend on.
//   node build/check.mjs              files, anchors, sizes, private strings
//   node build/check.mjs --external   also every outside link, and every code excerpt against GitHub
//   node build/check.mjs --live       also that the published site answers at the address we chose, and nowhere else
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { ROOT, readJson, readKnowledge } from './content.mjs';
import { checkCopies, checkOutside } from './originals.mjs';
const problems = [], bad = (m) => problems.push(m), external = new Set(), config = readJson('profile/config.json'), repo = process.env.GITHUB_REPOSITORY || config.repo;
const text = (f) => readFileSync(f, 'utf8');
const exists = (p) => existsSync(p) && (statSync(p).isDirectory() ? existsSync(join(p, 'index.html')) || !p.includes('/dist') : true);
const slug = (h) => h.toLowerCase().replace(/<[^>]+>|[`*]/g, '').trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
const outside = (url) => {
  const own = new RegExp(`^https://github\\.com/${repo}/(?:blob|tree)/HEAD/([^#?]+)`).exec(url);
  if (own) { if (!existsSync(join(ROOT, own[1]))) bad(`missing in this repository: ${own[1]}`); } else external.add(url.split('#')[0]);
};
// Markdown that GitHub renders.
const md = ['README.md', ...['proofs', 'docs'].flatMap((d) => (existsSync(join(ROOT, d)) ? readdirSync(join(ROOT, d)).filter((f) => f.endsWith('.md')).map((f) => `${d}/${f}`) : []))];
for (const f of md) {
  const file = join(ROOT, f), t = text(file).replace(/```[\s\S]*?```/g, '');
  const links = [...t.matchAll(/\]\(([^)\s]+)\)/g), ...t.matchAll(/(?:href|src|srcset)="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'));
  for (const l of links) {
    if (/^https?:/.test(l)) { outside(l); continue; }
    if (/^mailto:/.test(l) || l.startsWith('../../../')) continue; // GitHub routes such as commits/HEAD
    const [path, hash] = l.split('#'), target = path ? resolve(dirname(file), path) : file;
    if (!existsSync(target)) bad(`${f}: broken link ${l}`);
    else if (hash && target.endsWith('.md') && ![...text(target).matchAll(/^#+\s+(.*)$/gm)].some((m) => slug(m[1]) === hash)) bad(`${f}: no heading for #${hash}`);
  }
}
// Pictures: small, and self-contained, because GitHub serves them without scripts or outside files.
for (const f of readdirSync(join(ROOT, 'assets')).filter((x) => x.endsWith('.svg'))) { const t = text(join(ROOT, 'assets', f)); if (t.length > 80_000) bad(`assets/${f}: ${t.length} bytes`); if (/<script|<foreignObject|<text|url\(http|href="http/.test(t)) bad(`assets/${f}: would not survive on GitHub`); }
// The built site.
const dist = join(ROOT, 'dist'), walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
if (!existsSync(dist)) bad('dist/ is missing: run npm run build first');
else {
  for (const f of walk(dist).filter((x) => x.endsWith('.html'))) {
    const t = text(f), name = relative(dist, f), ids = [...t.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    for (const [, l] of t.matchAll(/(?:href|src)="([^"]+)"/g)) { if (/^data:/.test(l)) continue; if (/^https:/.test(l)) { if (!config.site || !l.startsWith(config.site)) outside(l); continue; } const [p, h] = l.split('#'); if (p && !exists(resolve(dirname(f), p))) bad(`${name}: broken link ${l}`); if (!p && h && !ids.includes(h)) bad(`${name}: no element for #${h}`); }
    for (const id of new Set(ids)) if (ids.filter((x) => x === id).length > 1) bad(`${name}: id "${id}" is used twice`);
    if (name !== '404.html') for (const re of [/<title>[^<]+/, /name="description" content="[^"]+/, ...(config.site ? [/property="og:image"/, /rel="canonical"/] : [/name="robots" content="noindex"/]), /Content-Security-Policy/, /<html lang="en">/]) if (!re.test(t)) bad(`${name}: ${re} is missing`);
    for (const m of t.matchAll(/"url":\s?"(https:[^"]+)"/g)) outside(m[1]);
  }
  const need = [['the front page', ['index.html', 'style.css', 'js/main.js', 'js/kit.js', 'js/experiments/cent.js', 'run/cent.js', 'run/probe.js', 'run/order-tracker.xlsx', 'fonts/archivo.woff2', 'fonts/serif.woff2', 'fonts/mono.woff2']], ['the running application', ['architecture/index.html', 'style.css', 'js/architecture.js', 'js/kit.js', 'run/app.js', 'fonts/archivo.woff2', 'fonts/serif.woff2', 'fonts/mono.woff2']]];
  for (const [what, list] of need) { const n = list.reduce((sum, f) => sum + statSync(join(dist, f)).size, 0), z = list.reduce((sum, f) => { const b = readFileSync(join(dist, f)); return sum + (/woff2|xlsx/.test(f) ? b.length : gzipSync(b).length); }, 0); console.log(`${what}: ${(n / 1000).toFixed(0)} KB, ${(z / 1000).toFixed(0)} KB compressed`); if (z > 400_000) bad(`${what} weighs ${z} bytes`); }
}
// Nothing private, and no trackers.
const files = [...md.map((f) => join(ROOT, f)), ...walk(join(ROOT, 'site')), ...walk(join(ROOT, 'knowledge')), ...walk(join(ROOT, 'proofs')), ...walk(join(ROOT, 'record'))].filter((f) => /\.(md|json|js|html|css|mjs)$/.test(f));
for (const f of files) { const t = text(f); if (/[\w.+-]+@(?!users\.noreply)[\w-]+\.(?:com|net|org|io)\b/.test(t.replace(/@(?:feltdb|appport|authboundry|distribution-protocol)\//g, ''))) bad(`${relative(ROOT, f)}: looks like an email address`); if (/gh[ps]_\w{20}|sk-[\w-]{20}|AKIA\w{16}|google-analytics|googletagmanager|segment\.io/.test(t)) bad(`${relative(ROOT, f)}: a secret or a tracker`); }
readKnowledge(); problems.push(...checkCopies());

if (process.argv.includes('--external')) {
  const get = async (u, how = {}) => { for (let i = 0; i < 3; i++) { try { const r = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' }, ...how }); if (r.status < 500 && r.status !== 429) return r; } catch { /* try again */ } await new Promise((r) => setTimeout(r, 1500 * (i + 1))); } return { status: 0, ok: false, text: async () => '' }; };
  const urls = [...external].filter((u) => !/\/issues\/new|example\.com/.test(u) && !(config.site && u.startsWith(config.site))), excerpts = readJson('proofs/excerpts.json');
  let i = 0, blocked = 0; const queue = async () => { while (i < urls.length) { const u = urls[i++], r = await get(/npmjs\.com\/package\//.test(u) ? u.replace('https://www.npmjs.com/package/', 'https://registry.npmjs.org/') : u.replace('https://crates.io/crates/', 'https://crates.io/api/v1/crates/')); if ([401, 403, 429, 999].includes(r.status)) { blocked++; console.log(`could not check (${r.status}) ${u}`); } else if (!r.ok) bad(`${r.status} ${u}`); } };
  await Promise.all(Array.from({ length: 6 }, queue));
  let n = 0; const { exhibits } = readJson('exhibits/exhibits.json');
  await Promise.all(Object.entries(excerpts).flatMap(([id, parts]) => Object.values(parts).filter((x) => x?.path && x.code).map(async (x) => {
    const e = exhibits.find((y) => String(y.id) === id), lines = (await (await get(`https://raw.githubusercontent.com/${e.repo}/${e.commit}/${x.path}`)).text()).split('\n').slice(x.from - 1, x.to); n++;
    if (lines.map((l) => l.trim()).join('\n') !== x.code.split('\n').map((l) => l.trim()).join('\n')) bad(`proof ${id}: the excerpt of ${x.path} differs from GitHub`);
  })));
  const copies = await checkOutside(); problems.push(...copies.problems);
  console.log(`${urls.length - blocked} outside links work or were checked, ${blocked} refused the check, ${n} excerpts and ${copies.files} copied files compared with GitHub`);
}
if (process.argv.includes('--live')) {
  if (!config.site) bad('no address has been chosen: set "site" in profile/config.json');
  else for (const p of ['', 'break/', 'architecture/', 'decision/', 'evidence/', 'ask/']) { const u = config.site + p, r = await fetch(u, { signal: AbortSignal.timeout(20_000) }).catch((e) => ({ url: e.message })), t = r.ok ? await r.text() : ''; if (r.url !== u) bad(`${u} ended at ${r.url}`); else if (!t.includes(`rel="canonical" href="${u}"`)) bad(`${u} is not this site`); }
}
console.log(problems.length ? problems.join('\n') : 'no problems found'); process.exit(problems.length ? 1 : 0);
