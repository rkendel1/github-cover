// Writes the profile from the record: README.md, the proof pages and every plate.
//   node build.mjs            (the workflow passes GITHUB_REPOSITORY, so a rename needs no edit)
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { approved, saveCopy } from './approval.mjs';
import { door, header, proofPlate } from './draw.mjs';
import { proofPage, readme } from './pages.mjs';
import { resultOf } from './state.mjs';
const at = (p) => new URL(`../${p}`, import.meta.url), json = (p) => JSON.parse(readFileSync(at(p), 'utf8'));
const { proofs } = json('proofs/proofs.json'), { exhibits } = json('exhibits/exhibits.json'), excerpts = json('proofs/excerpts.json'), record = json('record/runs.json'), config = json('profile/config.json');
const doors = json('profile/doors.json'), ctx = { repo: process.env.GITHUB_REPOSITORY || config.repo, site: config.site, draft: !approved(), doors };
mkdirSync(at('assets'), { recursive: true });
for (const f of readdirSync(at('assets'))) if (f.endsWith('.svg')) rmSync(at(`assets/${f}`));
const plate = (n, make) => { for (const narrow of [false, true]) writeFileSync(at(`assets/${n}${narrow ? '-narrow' : ''}.svg`), make(narrow)); };
plate('open', (narrow) => { const h = header(narrow); ctx.open = /<title>([^<]*)/.exec(h)[1]; return h; });
const cases = proofs.map((proof) => { const exhibit = exhibits.find((e) => e.id === proof.id); return { proof, exhibit, excerpt: excerpts[proof.id], result: resultOf(exhibit, record), file: `${proof.slug}.md` }; });
for (const c of cases) plate(`proof-${c.proof.id}`, (narrow) => { const p = proofPlate(c.proof, c.result, narrow); c.alt = p.alt; return p.svg; });
for (const [n, word, line] of doors) if (ctx.site) plate(n, (narrow) => door(word, line, narrow));
if (!ctx.site) ctx.doors = [];
for (const c of cases) writeFileSync(at(`proofs/${c.file}`), proofPage(c, cases, ctx));
writeFileSync(at('README.md'), readme(cases, ctx));
saveCopy();
console.log(`${cases.length} proofs for ${ctx.repo}, ${cases.filter((c) => c.result).length} with a result. ${ctx.draft ? 'Draft: the words are not approved' : 'The words are approved'}`);
