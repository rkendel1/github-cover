// Retrieval accuracy on questions that are not in the knowledge base's own example lines.
import { readKnowledge, readJson } from '../../build/content.mjs';
import { derived, readCases } from '../../build/derived.mjs';
import { createIndex, search } from '../../site/js/retrieval.js';

export function evaluate(set = 'questions') {
  const index = createIndex([...readKnowledge(), ...derived(readCases())]);
  const questions = readJson('tests/eval/questions.json')[set];
  const rows = questions.map(({ q, want }) => {
    const r = search(index, q);
    const got = r.answerable ? r.hits.map((h) => h.entry.id) : [];
    return { q, want, got, coverage: r.coverage, top1: want.length ? want.includes(got[0]) : !got.length, top3: want.length ? got.some((g) => want.includes(g)) : !got.length };
  });
  const inScope = rows.filter((r) => r.want.length), out = rows.filter((r) => !r.want.length);
  const pct = (list, k) => list.filter((r) => r[k]).length;
  return { rows, inScope: inScope.length, top1: pct(inScope, 'top1'), top3: pct(inScope, 'top3'), outOfScope: out.length, declined: pct(out, 'top1') };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  for (const set of ['questions', 'holdout', 'interrogation']) {
    const r = evaluate(set);
    for (const row of r.rows.filter((x) => !x.top1)) console.log(`MISS  ${row.q}\n      want ${row.want.join('|') || '(decline)'}  got ${row.got.join(', ') || '(declined)'}  coverage ${row.coverage?.toFixed(2)}`);
    console.log(`${set}: first passage right ${r.top1}/${r.inScope}, in top three ${r.top3}/${r.inScope}; out of scope: declined ${r.declined}/${r.outOfScope}\n`);
  }
}
