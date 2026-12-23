// The parts of a page that come from data: experiments, exhibits, evidence classes and the record.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readJson } from './content.mjs';
import { lines } from './bundles.mjs';
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const md = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
export const data = (id, v) => `<script type="application/json" id="${id}">${JSON.stringify(v).replace(/</g, '\\u003c')}</script>`;
export const fill = (t, v) => t.replace(/\{\{([\w:-]+)\}\}/g, (_, k) => { const [f, a] = k.split(':'), x = v[f]; if (x === undefined) throw new Error(`nothing to put in {{${k}}}`); return typeof x === 'function' ? x(a) : x; });
export const exhibits = readJson('exhibits/exhibits.json').exhibits, { proofs } = readJson('proofs/proofs.json'), excerpts = readJson('proofs/excerpts.json');
const { runs } = readJson('record/runs.json');
export const result = (id) => { const r = runs.find((x) => x.exhibit === id); return { ...r, tests: r.intact.passed + r.intact.failed, failed: r.sabotaged.failed }; };

export const KINDS = {
  public: ['Public implementation', 'The source, the tests and the runs are public. You can check all of it.'],
  reproduction: ['Public reproduction', 'A smaller copy of one property, written for this site. It says nothing certain about the original.'],
  redacted: ['Redacted evidence', 'Published results or documents about work whose source is private. You can read them. You cannot re-run them.'],
  private: ['Private implementation', 'The source, its history and its tests are private. Where a package is published, you can read and run what was built. Nothing here asks you to believe more than that.'],
};
export const kind = (k, up = '../') => `<a class="kind ${k}" href="${up}evidence/#${k}">${KINDS[k][0]}</a>`;
const MADE = { original: ['public', 'Original code, running in this page.'], mixed: ['public', 'Original identity code. The host is a reproduction.'], reproduction: ['reproduction', 'Written for this site.'] };

export const experiments = readJson('site/experiments.json');
export const experiment = (id, up = '../', level = 2, opening = false) => {
  const x = experiments.find((e) => e.id === id); if (!x) throw new Error(`no experiment ${id}`);
  const e = x.exhibit && exhibits.find((y) => y.id === x.exhibit), p = x.exhibit && proofs.find((y) => y.id === x.exhibit), r = x.exhibit && result(x.exhibit), [k, made] = MADE[x.kind], t = (s) => fill(s, r ? { failed: String(r.failed), tests: String(r.tests) } : {});
  const before = `<dl class="before"><div><dt>At the start</dt><dd>${x.start}</dd></div><div><dt>You can change</dt><dd>${x.change}</dd></div><div><dt>It should</dt><dd>${x.expect}</dd></div></dl>`;
  return `<article class="exp" id="${id}" data-experiment="${id}" aria-labelledby="${id}-t">
<header><h${level} id="${id}-t">${x.title}</h${level}><p class="lead">${x.lead}</p><p class="made">${kind(k, up)} ${made}</p></header>
${opening ? '' : before}
<div class="bench"><p class="happened" role="status"><span class="vh">What happened: </span><span class="what">${x.recorded}</span></p>
<div class="stage"><noscript><p>This experiment runs in your browser and needs JavaScript. The sentence above is the recorded result.</p></noscript></div></div>
<dl class="after"><div><dt>What stands behind it</dt><dd>${t(x.behind)}${e ? ` <a href="${up}evidence/${p.slug}/">The exhibit</a>, <a href="${r.url}">the run</a>.` : ` <a href="${up}decision/">The decision</a>.`}</dd></div><div><dt>What it does not show</dt><dd>${x.not}</dd></div></dl>${opening ? before : ''}
</article>`;
};
export const lineData = () => data('lines', Object.fromEntries(Object.entries(lines).map(([k, v]) => [k, v])));
export const page = (name) => readFileSync(join(ROOT, 'site/pages', `${name}.html`), 'utf8');

/* The seven exhibits. */
const HOME = { 1: 'move', 2: 'know', 3: 'compose', 4: 'know', 5: 'move', 6: 'doubt', 7: 'doubt' }, QUESTION = { move: 'Is it still the same software when it moves?', know: 'It said it was done. Was it?', doubt: 'How sure is 51%?', compose: 'What still works when you take something away?' };
export const day = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const rows = () => proofs.map((p) => { const r = result(p.id); return `<tr><th scope="row"><a href="${p.slug}/">${esc(p.proves)}</a><span>${p.name}</span></th><td>${r.intact.passed}</td><td class="no">${r.failed}</td></tr>`; }).join('\n');
export const privateRows = () => readJson('site/private.json').map((x) => `<tr><th scope="row"><strong>${x.product}</strong><span>${esc(x.text)}</span></th><td>${x.see.map(([t, u]) => `<a href="${u}">${esc(t)}</a>`).join('<br>')}</td><td>${esc(x.gap)}</td></tr>`).join('\n');
export const exhibitPage = (p, repo) => {
  const x = exhibits.find((e) => e.id === p.id), r = result(p.id), e = excerpts[p.id], exp = experiments.find((y) => y.exhibit === p.id), next = proofs[(proofs.indexOf(p) + 1) % proofs.length], blob = (path, a, b) => `https://github.com/${x.repo}/blob/${x.commit}/${path}#L${a}${b && b !== a ? `-L${b}` : ''}`;
  const code = (k) => `<p>${md(p[k].says)}</p><p class="where"><a href="${blob(e[k].path, e[k].from, e[k].to)}">${e[k].path}, lines ${e[k].from} to ${e[k].to}</a></p><pre tabindex="0"><code>${esc(e[k].code)}</code></pre>`;
  return `<article class="exhibit">
<header class="wrap ask-head"><p class="topic">${p.name}</p><h1>${esc(p.proves)}</h1></header>
<div class="wrap beyond lead2"><p>${kind('public', '../../')}<br><a href="https://github.com/${x.repo}">${x.repo}</a><br><a href="https://github.com/${x.repo}/commit/${x.commit}">commit ${x.commit.slice(0, 12)}</a></p><div><p>${md(p.how)}</p><p><a class="big" href="../../break/#${exp.id}">Try it here</a></p></div></div>
<section class="wrap outcomes" aria-label="Results on GitHub"><div><p class="n">${r.intact.passed}</p><p><strong>tests pass as written.</strong> ${md(p.holds)}.</p></div><div class="broken"><p class="n">${r.failed}</p><p><strong>${r.failed === 1 ? 'fails' : 'fail'} with one line broken.</strong> ${md(p.broken)}</p></div></section>
<section class="ivory band"><div class="wrap beyond"><h2>The line that was broken</h2><div><p>${md(x.sabotage.says)}</p><p class="where"><a href="${blob(x.sabotage.file, e.sabotageLine)}">${x.sabotage.file}, line ${e.sabotageLine}</a></p><pre class="diff" tabindex="0"><code><del>${esc(x.sabotage.find)}</del>\n<ins>${esc(x.sabotage.replace)}</ins></code></pre><h3>Caught by</h3><ul class="caught">${p.tests.map((t) => `<li><code>${esc(t)}</code></li>`).join('')}</ul><p><a href="${r.url}">The run on GitHub</a>, ${day(r.at)}</p></div></div>
<div class="wrap beyond"><h2>How far it goes</h2><div><p><strong>Shown with:</strong> ${md(p.shown.charAt(0).toLowerCase() + p.shown.slice(1))}.</p>${p.note ? `<p>${md(p.note)}</p>` : ''}${p.more ? `<p>${md(p.more.says)} <a href="${p.more.url}">${p.more.label}</a>.</p>` : ''}<p>What it does not show: ${exp.not.charAt(0).toLowerCase() + exp.not.slice(1)}</p><p>It belongs to a larger idea: <em>${esc(p.idea.replace(/\.$/, ''))}</em>. The test shows the property at the top of this page, and not the idea.</p></div></div></section>
<section class="wrap beyond"><h2>Read it, run it</h2><div>${code('implementation')}${code('test')}<h3>On your own computer</h3><p>You need Git and ${esc(x.needs)}.</p><pre tabindex="0"><code>${esc([`git clone https://github.com/${x.repo} && cd ${x.repo.split('/')[1]}`, `git checkout ${x.commit.slice(0, 12)}`, ...x.setup, ...x.test, ...(x.measure ? [x.measure] : [])].join('\n'))}</code></pre><h3>On GitHub</h3><p><a href="https://github.com/${repo}/issues/new?template=rerun.yml&amp;title=${encodeURIComponent(`Re-run exhibit ${x.id}`)}">Ask GitHub to run it again and break it again</a>. You need an account there, and the answer comes as a public comment.</p></div></section>
<p class="wrap next"><span>The question it belongs to</span><a href="../../${HOME[p.id]}/">${QUESTION[HOME[p.id]]}</a></p>
<p class="wrap small after-next">Or the next exhibit: <a href="../${next.slug}/">${esc(next.proves)}</a></p>
</article>`;
};
