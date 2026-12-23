// Builds the site into dist/. No framework: static pages, plain modules, and the original code bundled for a worker.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { bundle, BUNDLES } from './bundles.mjs';
import { derived, readCases } from './derived.mjs';
import { data, esc, day, experiment, experiments, exhibitPage, fill, KINDS, kind, lineData, page as template, privateRows, proofs, result, rows } from './pages.mjs';
import { open } from './worker.mjs';
import { weigh } from '../site/js/argument.js';
import { approved } from '../profile/approval.mjs';
import { ROOT, readJson, readKnowledge } from './content.mjs';
const out = join(ROOT, 'dist'), src = (...p) => join(ROOT, 'site', ...p), read = (...p) => readFileSync(src(...p), 'utf8'), original = (...p) => readFileSync(join(ROOT, 'originals', ...p));
const config = readJson('profile/config.json'), repo = process.env.GITHUB_REPOSITORY || config.repo;
// The address is a decision, so it is written down in one place and never guessed. Until then the pages claim no address.
const site = config.site, draft = !approved(), profile = `https://github.com/${repo}`, file = (p) => `https://github.com/${repo}/blob/HEAD/${p}`;
rmSync(out, { recursive: true, force: true });
for (const d of ['fonts', 'js', 'run', 'vendor']) mkdirSync(join(out, d), { recursive: true });
cpSync(src('js'), join(out, 'js'), { recursive: true }); cpSync(src('style.css'), join(out, 'style.css')); cpSync(src('card.png'), join(out, 'card.png')); cpSync(src('run/doors'), join(out, 'run/doors'), { recursive: true });
const font = (p, to) => cpSync(join(ROOT, 'node_modules/@fontsource-variable', p), join(out, 'fonts', to));
font('archivo/files/archivo-latin-wdth-normal.woff2', 'archivo.woff2'); font('source-serif-4/files/source-serif-4-latin-wght-normal.woff2', 'serif.woff2'); font('source-serif-4/files/source-serif-4-latin-wght-italic.woff2', 'serif-italic.woff2'); font('martian-mono/files/martian-mono-latin-wght-normal.woff2', 'mono.woff2');
cpSync(join(ROOT, 'node_modules/@huggingface/transformers/dist/transformers.min.js'), join(out, 'vendor/transformers.min.js'));
for (const e of ['mjs', 'wasm']) cpSync(join(ROOT, `node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.asyncify.${e}`), join(out, `vendor/ort-wasm-simd-threaded.asyncify.${e}`));

/* The original code, and the files it reads. */
const made = []; for (const name of BUNDLES) made.push(await bundle(name, { to: join(out, 'run', `${name}.js`) }));
// Other people's packages, and the fonts, come with their licences.
const used = new Set([...made.flatMap((b) => b.inputs.map((p) => p.match(/node_modules\/((?:@[^/]+\/)?[^/]+)\/(?!.*node_modules\/)/)?.[1]).filter(Boolean)), '@huggingface/transformers', 'onnxruntime-web', '@fontsource-variable/archivo', '@fontsource-variable/source-serif-4', '@fontsource-variable/martian-mono']);
writeFileSync(join(out, 'licences.txt'), [...used].sort().map((n) => { const d = join(ROOT, 'node_modules', n), j = JSON.parse(readFileSync(join(d, 'package.json'), 'utf8')), l = readdirSync(d).find((f) => /^licen[cs]e/i.test(f)); return `${n} ${j.version}, ${j.license}${j.repository?.url ? `\n${j.repository.url.replace(/^git\+/, '')}` : ''}\n\n${l ? readFileSync(join(d, l), 'utf8').trim() : 'The package has no licence file of its own.'}`; }).join(`\n\n${'-'.repeat(72)}\n\n`));
for (const f of ['citation.js']) cpSync(src('run', f), join(out, 'run', f));
const put = (name, bytes) => writeFileSync(join(out, 'run', name), bytes), workbook = original('xls-intel/fixtures/order-tracker.xlsx');
put('order-tracker.xlsx', workbook); put('app.wasm', original('portability/hello/app.wasm')); put('app.manifest.json', original('portability/hello/app.manifest.json')); put('identity.wasm', original('portability/identity.wasm')); put('runs.ts.txt', original('bx/feltkit/runs.ts'));
const fixtures = {}; for (const d of ['fixtures', 'fixtures/shapes', 'docs/evaluation']) for (const f of readdirSync(join(ROOT, 'originals/xls-intel', d), { withFileTypes: true })) if (f.isFile()) fixtures[`/${d}/${f.name}`] = original('xls-intel', d, f.name).toString('base64');
put('fixtures.json', JSON.stringify(fixtures));
const w = await open('cent'); await w.call('load', new Uint8Array(workbook)); const values = (await w.call('formulas')).map((v) => ({ ...v, shown: String(v.saved) })); w.close?.();

const cases = readCases();
const entries = [...readKnowledge(), ...derived(cases)].map((e) => ({ ...e, sources: e.sources.map((s) => ({ ...s, url: s.url.startsWith('repo:') ? file(s.url.slice(5)) : s.url })) }));
const csp = "default-src 'none'; script-src 'self' blob: 'wasm-unsafe-eval'; worker-src blob:; connect-src 'self' https://huggingface.co https://*.hf.co; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'";
const NAV = [['break/', 'Break it'], ['architecture/', 'Architecture'], ['decision/', 'A decision'], ['evidence/', 'Evidence'], ['ask/', 'Ask']];
export const pages = [];
function page({ path, title, description, scripts = ['main.js'], body, look = '' }) {
  const up = '../'.repeat(path.split('/').length - 1) || './', at = (p) => (p ? up + p : up); pages.push(path);
  const nav = NAV.map(([p, t]) => `<li><a href="${at(p)}"${path === p ? ' aria-current="page"' : path.startsWith(p) ? ' aria-current="true"' : ''}>${t}</a></li>`).join('\n');
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#0f1f1a">${site ? `<link rel="canonical" href="${site}${path}"><meta property="og:url" content="${site}${path}"><meta property="og:image" content="${site}card.png">` : ''}${draft || !site ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%230f1f1a'/%3E%3Cpath d='M11 7H6v18h5M21 7h5v18h-5' fill='none' stroke='%23f4a759' stroke-width='3'/%3E%3C/svg%3E">
<link rel="preload" href="${up}fonts/archivo.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${up}style.css">
</head>
<body class="${look}">
<a class="skip" href="#main">Skip to the content</a>
${draft ? `<aside class="draft" aria-label="Draft"><p class="wrap"><strong>Draft for review.</strong> Not approved and not published.</p></aside>
` : ''}<header class="top wrap"><a class="name" href="${up}"${path === '' ? ' aria-current="page"' : ''}>Randy Kendel</a>
<nav aria-label="Main"><ul>
${nav}
</ul></nav></header>
<main id="main">
${body}
</main>
<footer><div class="wrap"><ul>${[['move/', 'Software that can move'], ['know/', 'Systems that know what happened'], ['doubt/', 'AI that knows its limits'], ['compose/', 'Capability without coupling'], ['your-idea/', 'Question your own idea']].map(([p, t]) => `<li><a href="${at(p)}">${t}</a></li>`).join('')}</ul>
<p>This site runs in your browser. It has no tracking and no cookies, and nothing you type leaves it unless you send it yourself. <a href="${file('docs/how-it-works.md')}">How it is made</a>. <a href="${up}licences.txt">Licences</a>.</p></div></footer>
${scripts.map((f) => `<script type="module" src="${up}js/${f}"></script>`).join('')}
</body>
</html>
`;
  mkdirSync(join(out, path), { recursive: true }); writeFileSync(join(out, path, 'index.html'), html);
}
const LOGICAL = (v) => (v === 'YES' || v === 'NO' ? ' class="word"' : '');
const wall = `<ol class="wall">${values.map((v) => `<li${LOGICAL(v.shown)}>${esc(v.shown)}</li>`).join('')}</ol>`, centData = data('data-cent', { values });
const exp = (up, level, opening) => (id) => (id === 'cent' ? experiment(id, up, level, opening).replace('<div class="stage">', `<div class="stage">${wall}`) : experiment(id, up, level));
const recorded = readJson('site/recorded.json');
const kinds = (up) => Object.entries(KINDS).map(([k, [t, d]]) => `<div><dt>${kind(k, up)}</dt><dd>${d}</dd></div>`).join('');
page({ path: '', title: 'Randy Kendel. Cross-examine me.', description: 'Change a line of real code and see what notices. Break eight mechanisms, take apart a running application, and argue with an engineering decision, all in your browser.', look: 'home', body: fill(template('home'), { experiment: exp('./', 2, true), cent: centData + lineData(), kinds: kinds('./') }) });
page({ path: 'break/', title: 'Break the system · Randy Kendel', description: 'Eight experiments, six of them on original code. Change something, predict what notices, and find out.', scripts: ['main.js', 'break.js'], look: 'deep', body: fill(template('break'), { index: experiments.map((x) => `<li><a href="#${x.id}">${x.short}</a></li>`).join('\n'), all: experiments.map((x) => exp('../')(x.id)).join('\n'), data: centData + lineData() }) });
for (const [path, title, description] of [['move/', 'Is it still the same software when it moves?', 'A whole application in 508 bytes. Change one, or corrupt a file on its way, and see what notices.'], ['know/', 'It said it was done. Was it?', 'Asked, allowed, attempted and happened are four different facts. Lie to a real approval rule and see what it writes down.'], ['doubt/', 'How sure is 51%?', 'What a model’s number leaves out, what a statement rests on, and which questions never needed a model.'], ['compose/', 'What still works when you take something away?', 'Switch the provider under a running client. Then take a whole application apart.']])
  page({ path, title: `${title} · Randy Kendel`, description, scripts: path === 'doubt/' ? ['main.js', 'due.js'] : undefined, look: `area ${path.slice(0, -1)}${path === 'know/' || path === 'compose/' ? ' paper' : ''}`, body: fill(template(path.slice(0, -1)), { experiment: exp('../'), kind: (k) => kind(k), data: centData + lineData(), appLines: read('run/invoices.js').split('\n').filter((l) => l.trim() && !l.trim().startsWith('//')).length, when: recorded.when, cases: recorded.cases.map((c, i) => `<button type="button" data-text="${esc(c.text)}" aria-pressed="${!i}">${['A clear one', 'An impossible one', 'An ambiguous one'][i]}</button>`).join(''), tally: `<ul class="said8">${recorded.cases[0].tally.map(([a]) => `<li>${esc(a)}</li>`).join('')}</ul>` + data('data-due', recorded) }) });
const parts = readJson('site/parts.json'), appText = readFileSync(join(out, 'run/app.js'), 'utf8'); if (appText.split('Only an approved invoice').length !== 2) throw new Error('the letter that the architecture page changes is not in the application');
page({ path: 'architecture/', title: 'Take it apart while it runs · Randy Kendel', description: 'An invoice application running in your browser on published packages. Replace its store, take away its authority, let a payment go silent, and follow every request.', scripts: ['architecture.js'], look: 'arch', body: fill(template('architecture'), { sha: createHash('sha256').update(appText).digest('hex'), columns: parts.map((p) => `<li data-part="${p.id}"><a href="#${p.id}">${p.name}</a></li>`).join('\n'), source: esc(read('run/invoices.js')), data: '',
  panels: parts.map((p) => `<section class="panel" id="${p.id}" data-part="${p.id}"><header><h2>${p.name}</h2><p>${p.product ? `<strong>${p.product}</strong>. ` : ''}${kind(p.kind)}${p.package ? ` ${p.package_is ?? ""}<a href="https://www.npmjs.com/package/${p.package}">${p.package}</a>${p.package_is ? "," : ""} is published.` : ''}</p><p class="small">On this page: ${p.here}</p></header><dl><div><dt>It owns</dt><dd>${p.owns}</dd></div><div><dt>Its contract</dt><dd>${p.contracts}${p.id === 'operations' ? '<ul id="contract"></ul>' : ''}</dd></div><div><dt>It depends on</dt><dd>${p.depends}</dd></div><div><dt>It does not own</dt><dd>${p.not}</dd></div><div><dt>How the application uses it</dt><dd>${p.composed}</dd></div>${p.gone ? `<div><dt>When it is gone</dt><dd>${p.gone}</dd></div>` : ''}</dl><div class="try"></div></section>`).join('\n') }) });
const decision = readJson('site/decision.json'), SEARCH = 'https://github.com/rkendel1/agent-search/blob/4778b7fafb4f0ff49669d9fb5a99fe051c8e5ee6/', at4 = { adr: `${SEARCH}docs/adr/0003-browser-runtime.md`, test: `${SEARCH}packages/browser/test/engine-conformance.test.ts`, guide: `${SEARCH}docs/guides/browser-security.md`, report: `${SEARCH}docs/architecture/0003-slice-3-standalone-product.md` }, first = weigh(decision, []);
page({ path: 'decision/', title: 'Argue with a decision · Randy Kendel', description: 'Which browser may a program use on its own? Dispute the facts, interpretations and assumptions behind a recorded decision, and see what still follows.', scripts: ['main.js', 'decision.js'], look: 'area decision paper', body: fill(template('decision'), { ...at4, repo: profile, experiment: exp('../'), kind: (k) => kind(k), verdict: first.verdict,
  statements: decision.statements.map((s) => `<li class="statement ${s.type}"${s.type === 'open' ? '' : ` data-id="${s.id}"`}><p class="type" title="${esc(decision.types[s.type][1])}">${decision.types[s.type][0]}</p><p class="text">${esc(s.text)}${s.source ? ` <a href="${at4[s.source]}">${s.source === 'adr' ? 'Record' : 'Test'}</a>` : ''}</p>${s.type === 'open' ? '' : `<button type="button" aria-pressed="false">Dispute it</button><p class="objection" hidden><label for="o-${s.id}">Why?</label><textarea id="o-${s.id}" rows="2" maxlength="600"></textarea></p>`}</li>`).join('\n'),
  options: decision.options.map((o) => { const r = first.rows.find((x) => x.id === o.id); return `<li data-option="${o.id}" data-state="${r.state}"><p><strong>${o.name}</strong> <span class="state">${o.chosen ? 'Chosen' : { out: 'Ruled out', unknown: 'Not known', cost: 'Possible, at a cost' }[r.state]}</span></p><ul>${r.says.map((t) => `<li>${t}</li>`).join('')}</ul></li>`; }).join('\n'), data: data('argument', decision) + lineData() }) });
page({ path: 'evidence/', title: 'What you can check, and what you can’t · Randy Kendel', description: 'Seven public exhibits with their test results, the reproductions on this site, published evidence about private work, and the gaps.', scripts: [], look: 'evidence', body: fill(template('evidence'), { ...Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, v[1]])), rows: rows(), parts: privateRows(), run: result(1).url, when: day(result(1).at) }) });
for (const p of proofs) page({ path: `evidence/${p.slug}/`, title: `${p.name} · Randy Kendel`, description: p.proves, scripts: [], look: 'evidence', body: exhibitPage(p, repo) });
page({ path: 'ask/', title: 'Ask something difficult · Randy Kendel', description: 'Ask about the engineering work of Randy Kendel and get the public sources. A small model in your browser can also write an answer. It is unverified.', scripts: ['interrogate.js'], look: 'paper', body: fill(template('ask'), { record: data('record', { entries }), profile }) });
page({ path: 'your-idea/', title: 'Question your own idea · Randy Kendel', description: 'A list of rules that asks a few plain questions about a product or an architecture. No model reads it.', scripts: ['your-idea.js'], look: 'paper', body: fill(template('your-idea'), { filter: esc(read('js/filter.js')) }) });
writeFileSync(join(out, '404.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Not on record</title><style>body{background:#0f1f1a;color:#eceee4;font:1.2rem/1.5 system-ui,sans-serif;padding:3rem;max-width:40rem}a{color:#f4a759}</style><h1>There is nothing on record here.</h1><p><a href="${site ?? profile}">Start again</a></p></html>`);
if (site) writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((p) => `<url><loc>${site}${p}</loc></url>`).join('')}</urlset>`);
writeFileSync(join(out, '.nojekyll'), '');
console.log(`dist/ built for ${site ?? 'no address yet'}: ${pages.length} pages, ${entries.length} entries, ${made.map((b) => `${b.name} ${Math.round(b.bytes / 1024)} KB`).join(', ')}`);
