// The seven proofs, as passages for the page that answers questions. They come from the same files as the profile, so the two cannot disagree.
import { resultOf } from '../profile/state.mjs';
import { readJson } from './content.mjs';
export function readCases() {
  const { proofs } = readJson('proofs/proofs.json'), { exhibits } = readJson('exhibits/exhibits.json'), record = readJson('record/runs.json');
  return proofs.map((proof) => { const exhibit = exhibits.find((e) => e.id === proof.id); return { proof, exhibit, result: resultOf(exhibit, record), file: `proofs/${proof.slug}.md` }; });
}
const plain = (s) => s.replace(/`/g, '');
export const derived = (cases) => [
  { id: 'proofs', title: 'What the seven repositories prove', asks: ['What does your code prove?', 'What can you prove?', 'What is demonstrated?', 'What do these repositories prove?'], terms: 'prove proves proof proven demonstrate demonstrated evidence tests seven repositories verified verify'.split(' '),
    sources: [{ label: 'The profile', url: 'repo:README.md' }, ...cases.slice(0, 3).map((c) => ({ label: c.proof.name, url: `repo:${c.file}` }))], body: cases.map((c) => `${c.proof.name}: ${c.proof.proves}`).join('\n\n') },
  ...cases.map(({ proof: p, exhibit: x, result: r, file }) => ({ id: `proof-${p.id}`, title: `What ${p.name} proves`, asks: [`What does ${p.name} prove?`, p.ask, p.proves, `Show me ${p.name}`], terms: `${p.name} ${p.idea} ${p.holds}`.toLowerCase().split(/\W+/).filter((w) => w.length > 2),
    sources: [{ label: `The proof: ${p.name}`, url: `repo:${file}` }, { label: 'Repository', url: `https://github.com/${x.repo}` }], body: `${p.proves} ${plain(p.how)}${r ? ` Its ${r.intact.passed} tests pass. When one line is broken on purpose, ${r.sabotaged.failed} fail.` : ''}` })),
];
