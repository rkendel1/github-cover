// Builds the linked site into dist/. No framework: three pages, plain modules, and one published model library.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { derived, readCases } from './derived.mjs';
import { approved } from '../profile/approval.mjs';
import { ROOT, readJson, readKnowledge } from './content.mjs';
const require = createRequire(import.meta.url), out = join(ROOT, 'dist'), src = (...p) => join(ROOT, 'site', ...p), read = (...p) => readFileSync(src(...p), 'utf8');
const config = readJson('profile/config.json'), repo = process.env.GITHUB_REPOSITORY || config.repo;
// The address is a decision, so it is written down in one place and never guessed. Until then the pages claim no address.
const site = config.site, draft = !approved(), profile = `https://github.com/${repo}`, file = (p) => `https://github.com/${repo}/blob/HEAD/${p}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const data = (id, v) => `<script type="application/json" id="${id}">${JSON.stringify(v).replace(/</g, '\\u003c')}</script>`;

rmSync(out, { recursive: true, force: true });
for (const d of ['fonts', 'js', 'lab', 'journey', 'vendor']) mkdirSync(join(out, d), { recursive: true });
cpSync(src('js'), join(out, 'js'), { recursive: true }); cpSync(src('style.css'), join(out, 'style.css'));
for (const f of ['apps.js', 'due.js', 'filter.js', 'guest.wat']) cpSync(src('lab', f), join(out, 'lab', f));
const font = (p, to) => cpSync(join(ROOT, 'node_modules/@fontsource-variable', p), join(out, 'fonts', to));
font('archivo/files/archivo-latin-wdth-normal.woff2', 'archivo.woff2'); font('source-serif-4/files/source-serif-4-latin-wght-normal.woff2', 'serif.woff2'); font('source-serif-4/files/source-serif-4-latin-wght-italic.woff2', 'serif-italic.woff2');
cpSync(join(ROOT, 'node_modules/@huggingface/transformers/dist/transformers.min.js'), join(out, 'vendor/transformers.min.js'));
for (const e of ['mjs', 'wasm']) cpSync(join(ROOT, `node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.asyncify.${e}`), join(out, `vendor/ort-wasm-simd-threaded.asyncify.${e}`));
cpSync(join(ROOT, 'site/card.png'), join(out, 'card.png'));
const wabt = await require('wabt')(), guest = Buffer.from(wabt.parseWat('guest.wat', read('lab', 'guest.wat')).toBinary({}).buffer);
writeFileSync(join(out, 'lab/guest.wasm'), guest);

const cases = readCases();
const entries = [...readKnowledge(), ...derived(cases)].map((e) => ({ ...e, sources: e.sources.map((s) => ({ ...s, url: s.url.startsWith('repo:') ? file(s.url.slice(5)) : s.url })) }));
const csp = "default-src 'none'; script-src 'self' blob: 'wasm-unsafe-eval'; worker-src blob:; connect-src 'self' https://huggingface.co https://*.hf.co; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'";
function page({ path, up, title, description, script, body }) {
  const nav = [['', 'Interrogate'], ['lab/', 'Lab'], ['journey/', 'Journey']].map(([p, t]) => `<a href="${up}${p || './'}"${p === path ? ' aria-current="page"' : ''}>${t}</a>`).join('\n');
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#0f1f1a">${site ? `<link rel="canonical" href="${site}${path}"><meta property="og:url" content="${site}${path}"><meta property="og:image" content="${site}card.png">` : ''}${draft || !site ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image:alt" content="Cross-examine me. Seven demonstrations. Run each test, then watch it fail on purpose."><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%230f1f1a'/%3E%3Cpath d='M9 16h16' stroke='%23f4a759' stroke-width='4'/%3E%3Ccircle cx='9' cy='16' r='6' fill='%23f4a759'/%3E%3C/svg%3E">
<link rel="preload" href="${up}fonts/archivo.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${up}style.css">
</head>
<body>
<a class="skip" href="#main">Skip to the content</a>
${draft ? `<aside class="draft" aria-label="Draft"><div class="wrap"><p><strong>Draft for review.</strong> Not approved and not published.</p></div></aside>
` : ''}<header class="wrap"><nav class="top" aria-label="Main"><a href="${profile}">← Randy Kendel on GitHub</a>
${nav}</nav></header>
<main id="main">
${body}
</main>
<footer><div class="wrap"><p>This page runs in your browser. It has no tracking and no cookies, and nothing you type is sent anywhere. <a href="https://github.com/${repo}">Read the code</a>.</p></div></footer>
<script type="module" src="${up}js/${script}"></script>
</body>
</html>
`;
  writeFileSync(join(out, path, 'index.html'), html);
}
const fill = (t, v) => t.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in v)) throw new Error(`nothing to put in {{${k}}}`); return v[k]; });
page({ path: '', up: '', title: 'Interrogate Randy Kendel', description: 'Ask about the engineering work of Randy Kendel and get the public sources. A small model in your browser can also write an answer. It is unverified.', script: 'interrogate.js', body: fill(read('interrogate.html'), { record: data('record', { entries }), profile }) });
page({ path: 'lab/', up: '../', title: 'The lab · Randy Kendel', description: 'Four experiments that run in your browser and can fail: coupling, WebAssembly permissions, code against a model, and a filter for software ideas.', script: 'lab.js', body: fill(read('lab.html'), { profile, sha256: createHash('sha256').update(guest).digest('hex'), size: guest.length, wat: esc(read('lab', 'guest.wat')), apps: esc(read('lab', 'apps.js')), filter: esc(read('lab', 'filter.js')), recorded: data('recorded', readJson('site/lab/recorded.json')) }) });
const stops = readJson('site/journey/stops.json');
page({ path: 'journey/', up: '../', title: 'The journey of one request · Randy Kendel', description: 'Follow one invoice approval through the six parts of the Boundry stack, and break it at each step to see what each part protects.', script: 'journey.js', body: fill(read('journey.html'), { stops: stops.map((s) => `<li><span class="name">${esc(s.name)}</span><div class="does"></div></li>`).join('\n'), data: data('stops-data', stops) }) });
writeFileSync(join(out, '404.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Not on record</title><style>body{background:#0f1f1a;color:#eceee4;font:1.2rem/1.5 system-ui,sans-serif;padding:3rem;max-width:40rem}a{color:#f4a759}</style><h1>There is nothing on record here.</h1><p><a href="${profile}">Back to GitHub</a></p></html>`);
if (site) writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'lab/', 'journey/'].map((p) => `<url><loc>${site}${p}</loc></url>`).join('')}</urlset>`);
writeFileSync(join(out, '.nojekyll'), '');
console.log(`dist/ built for ${site ?? 'no address yet'}: ${entries.length} entries, guest.wasm ${guest.length} bytes`);
