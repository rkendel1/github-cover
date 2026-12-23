// Writes README.md, questions/, evidence/ and assets/ from record/ and experiments/. The same record always gives the same files.
//   node profile/build.mjs
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import * as draw from './draw.mjs';
import * as fall from './fall.mjs';
import { pages } from './pages.mjs';
import { QUESTIONS } from './questions.mjs';
import { resultOf } from './state.mjs';
const root = new URL('../', import.meta.url), text = (p) => readFileSync(new URL(p, root), 'utf8'), json = (p) => JSON.parse(text(p));
const parse = (csv) => { const [head, ...rows] = csv.trim().split('\n').map((l) => [...l.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map((m) => m[1].replace(/^"|"$/g, '').replace(/""/g, '"'))); return rows.map((r) => Object.fromEntries(head.filter(Boolean).map((h, i) => [h, r[i]]))); };
const runs = json('record/runs.json'), experiments = json('experiments/experiments.json').experiments.filter((x) => resultOf(x, runs)); // One that has not run on GitHub yet has nothing to say.
const data = { experiments, results: Object.fromEntries(experiments.map((x) => [x.slug, resultOf(x, runs)])), work: json('profile/work.json'), uses: json('record/uses.json'), cells: parse(text('record/cells.csv')), quotations: json('record/quotations.json').quotations, payment: json('record/payment.json'), without: json('record/without.json'), breaks: json('record/breaks.json'), app: text('reproductions/invoices/invoices.mjs').split('\n') };
const files = {}; for (const theme of ['light', 'dark']) for (const size of ['wide', 'narrow']) {
  const n = size === 'narrow', put = (name, svg) => { files[`assets/${name}-${theme}-${size}.svg`] = svg; }, plan = fall.plan(QUESTIONS, n, true), own = fall.plan(QUESTIONS, n);
  put('wall', fall.opening(plan, theme)); put('invite', fall.invitation(plan, theme)); put('heap', fall.heap(plan, theme));
  QUESTIONS.forEach((q, i) => { put(q.id, fall.question(plan, i, theme)); put(`page-${q.id}`, fall.question(own, i, theme, true)); });
  put('cent', draw.wall(data.cells, theme, n)); put('unsure', draw.mass(theme, n));
}
Object.assign(files, pages(data));
for (const d of ['assets/', 'questions/', 'evidence/']) { mkdirSync(new URL(d, root), { recursive: true }); for (const f of readdirSync(new URL(d, root))) if (!files[d + f]) rmSync(new URL(d + f, root)); }
for (const [path, body] of Object.entries(files)) writeFileSync(new URL(path, root), body);
console.log(`${Object.keys(files).length} files, README ${Math.round(files['README.md'].length / 100) / 10} kB`);
