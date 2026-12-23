// Runs the shipped retrieval, prompt and grounding check against a local copy of a model, on CPU, in Node.
// Usage: node tests/eval/model.mjs <models-dir> <repo> [dtype] [n]
import { pipeline, env } from '@huggingface/transformers';
import { readKnowledge } from '../../build/content.mjs';
import { createIndex, search } from '../../src/js/retrieval.js';
import { buildMessages, checkAnswer } from '../../src/js/grounding.js';

const [dir, repo, dtype = 'q4', n = '20'] = process.argv.slice(2);
if (!repo) { console.error('usage: node tests/eval/model.mjs <models-dir> <repo> [dtype] [count]'); process.exit(2); }
env.localModelPath = dir; env.allowRemoteModels = false;
const QUESTIONS = ['What is Randy trying to accomplish with Boundry?', 'Why does he believe software is changing?', 'What does evidence-first engineering mean?', 'Why does Randy care about WASM?', 'What has he actually shipped?', 'How does his approach to AI differ from conventional AI products?', 'What is he exploring right now?', 'Has the device work been tested on real hardware?', 'Is FeltDB production ready?', 'Is Org EVE an original framework?', 'Has Spreadsheet Intelligence been used on customer files?', 'How do I switch model provider without a redeploy?', 'Does Randy write the code himself?', 'What did he do before Boundry?'].slice(0, Number(n));
const index = createIndex(readKnowledge());
const gen = await pipeline('text-generation', repo, { dtype, device: 'cpu' });
let ok = 0, all = 0, ms = 0;
for (const q of QUESTIONS) {
  const { hits } = search(index, q, { limit: 2 });
  const t = performance.now();
  const out = await gen(buildMessages(q, hits), { max_new_tokens: 150, do_sample: false, repetition_penalty: 1.05 });
  const text = out[0].generated_text.at(-1).content; const dt = performance.now() - t; ms += dt;
  const checked = checkAnswer(text, hits); all += checked.length; ok += checked.filter((s) => s.supported).length;
  console.log(`\nQ: ${q}   [${hits.map((h) => h.entry.id)}] ${(dt / 1000).toFixed(1)}s`);
  for (const s of checked) console.log(`  ${s.supported ? '+' : '!'} ${s.text}${s.supported ? '' : `   <- overlap ${s.overlap.toFixed(2)} missing ${s.missing}`}`);
}
console.log(`\n${repo} ${dtype}: ${ok}/${all} sentences pass the grounding check, mean ${(ms / QUESTIONS.length / 1000).toFixed(1)}s per answer`);
process.exit(0);
