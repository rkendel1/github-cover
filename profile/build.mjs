// Writes README.md, questions/ and assets/ from record/ and experiments/. The same record always gives the same files.
//   node profile/build.mjs
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import * as draw from './draw.mjs';
import * as fall from './fall.mjs';
import { pages } from './pages.mjs';
import { resultOf } from './state.mjs';
const root = new URL('../', import.meta.url), text = (p) => readFileSync(new URL(p, root), 'utf8'), json = (p) => JSON.parse(text(p));
const parse = (csv) => { const [head, ...rows] = csv.trim().split('\n').map((l) => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map((m) => m[1].replace(/^"|"$/g, '').replace(/""/g, '"'))); return rows.map((r) => Object.fromEntries(head.filter(Boolean).map((h, i) => [h, r[i]]))); };
const { experiments } = json('experiments/experiments.json'), runs = json('record/runs.json');
const data = { experiments, results: Object.fromEntries(experiments.map((x) => [x.slug, resultOf(x, runs)])), work: json('profile/work.json'), made: json('record/work.json'), cells: parse(text('record/cells.csv')), quotations: json('record/quotations.json').quotations, payment: json('record/payment.json'), without: json('record/without.json'), breaks: json('record/breaks.json'), app: text('reproductions/invoices/invoices.mjs').split('\n') };
const missing = experiments.filter((x) => !data.results[x.slug]).map((x) => x.slug); if (missing.length) throw new Error(`no result as expected for: ${missing.join(', ')}`);
// How many of the repositories declare a package of each product. The packages are published, and their source is private.
const PACKAGES = { FeltDB: /^@feltdb\/(?!feltkit$)/, FeltKit: /^@feltdb\/feltkit$/, AppPort: /^@appport\/(?!appboundry$)|^appport$/, AuthBoundry: /^@authboundry\//, AppBoundry: /^@appport\/appboundry$/ };
const under = [...Object.entries(PACKAGES).map(([name, re]) => ({ name, count: Object.values(data.made.repositories).filter((v) => v.uses.some((u) => re.test(u))).length })), { name: 'Org EVE' }, { name: 'Intent' }];
const files = {}; for (const theme of ['light', 'dark']) for (const size of ['wide', 'narrow']) {
  const n = size === 'narrow', put = (name, svg) => { files[`assets/${name}-${theme}-${size}.svg`] = svg; };
  const plan = fall.plan(data.work, data.made, n); put('wall', fall.wallOf(plan, theme)); plan.strips.forEach((s, i) => put(`fell-${s.id}`, fall.shelf(plan, i, theme))); put('ground', fall.ground(plan, under, theme));
  put('cent', draw.wall(data.cells, theme, n)); put('unsure', draw.mass(theme, n));
}
Object.assign(files, pages(data));
for (const d of ['assets/', 'questions/']) { mkdirSync(new URL(d, root), { recursive: true }); for (const f of readdirSync(new URL(d, root))) if (!files[d + f]) rmSync(new URL(d + f, root)); }
for (const [path, body] of Object.entries(files)) writeFileSync(new URL(path, root), body);
console.log(`${Object.keys(files).length} files, README ${Math.round(files['README.md'].length / 100) / 10} kB`);
