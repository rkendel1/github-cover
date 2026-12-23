// Deterministic retrieval. No model, no network, no randomness: the same question
// always returns the same passages in the same order. Used by the browser, the tests
// and the evaluation scripts, so what is measured is what ships.

const STOP = new Set(`a an and are as at be been but by can could did do does doing for from had has have he her him his how i if
in into is it its just me my no not of on or our really she should so some such than that the their them then there these they this
to too us very was we were what when where which who whom why will with would you your about tell explain describe give show say
said s t re ve ll randy kendel randys kendels please actually think thinks thought mean means call called exactly any ever
get got make makes made thing things something like want wants use uses used using work works working deal big try trying many much
cant cannot dont doesnt didnt isnt arent wasnt havent hasnt wont couldnt shouldnt wouldnt anything everything nothing else`.split(/\s+/));

const STEMS = [[/ies$/, 'y'], [/(ss|sh|ch|x)es$/, '$1'], [/([^s])s$/, '$1'], [/ations?$/, 'at'], [/ings?$/, ''], [/edly$|ed$/, ''], [/ment$/, ''], [/ly$/, ''], [/e$/, '']];

export function stem(w) {
  if (w.length < 4) return w;
  for (const [re, to] of STEMS) {
    const next = w.replace(re, to);
    if (next !== w && next.length >= 3) w = next;
  }
  return w;
}

const SYNONYMS = {
  job: ['career', 'experience'], jobs: ['career'], webassembly: ['wasm'], db: ['database'], llm: ['ai', 'model'], llms: ['ai', 'model'],
  excel: ['spreadsheet'], phone: ['voice'], iot: ['physical', 'devices'], hardware: ['physical'], devices: ['physical'], permissions: ['authorization'],
  permission: ['authorization'], login: ['identity'], bot: ['assistant'], chatbot: ['assistant'], shipped: ['released', 'published'],
  released: ['published'], launch: ['released'], launched: ['released'], hire: ['contact'], email: ['contact'], philosophy: ['principles', 'belief'],
  startup: ['company'], proof: ['evidence'], prove: ['evidence'], gpt: ['model'], chatgpt: ['ai', 'model'], posters: ['print'], sensors: ['devices', 'physical'],
  hosting: ['deploy'], kubernetes: ['deploy'], docker: ['deploy'], lately: ['now', 'exploring'], currently: ['now', 'exploring'], today: ['now'], sold: ['product'], benchmark: ['evaluate'], benchmarking: ['evaluate'], current: ['exploring'], production: ['preview'],
};

export function words(text) {
  return (text.toLowerCase().replace(/[’']s\b/g, '').replace(/[’']/g, '').match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) || [])
    .flatMap((w) => (w.includes('-') ? [w, ...w.split('-')] : [w]));
}
export const terms = (text) => words(text).filter((w) => !STOP.has(w)).map(stem);

function queryTerms(question) {
  const out = new Map();
  for (const w of words(question)) {
    if (STOP.has(w)) continue;
    out.set(stem(w), Math.max(out.get(stem(w)) || 0, 1));
    for (const s of SYNONYMS[w] || []) if (!out.has(stem(s))) out.set(stem(s), 0.5);
  }
  return out;
}

const FIELDS = { title: 3, asks: 2.2, terms: 1.6, body: 1 };
const K1 = 1.2, B = 0.5;

export function createIndex(entries) {
  const docs = entries.map((e) => {
    const fields = { title: e.title, asks: (e.asks || []).join(' '), terms: (e.terms || []).join(' '), body: e.body };
    const tf = new Map();
    let len = 0;
    for (const [f, weight] of Object.entries(FIELDS)) {
      const seen = new Map();
      for (const t of terms(fields[f])) { seen.set(t, (seen.get(t) || 0) + 1); len++; }
      // Within one field repeats saturate quickly, so a long list of example questions cannot drown the text.
      for (const [t, n] of seen) tf.set(t, (tf.get(t) || 0) + weight * Math.min(n, 2));
    }
    return { entry: e, tf, len, asks: (e.asks || []).map((a) => new Set(terms(a))) };
  });
  const avg = docs.reduce((s, d) => s + d.len, 0) / Math.max(docs.length, 1);
  const df = new Map();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) || 0) + 1);
  const idf = (t) => Math.log(1 + (docs.length - (df.get(t) || 0) + 0.5) / ((df.get(t) || 0) + 0.5));
  return { docs, avg, df, idf };
}

/**
 * Returns { answerable, reason, hits: [{ entry, score, matched }] }.
 * `answerable` is false when too little of the question is covered by anything on record.
 * That decision is made here, by arithmetic, before any model is asked anything.
 */
export function search(index, question, { limit = 3 } = {}) {
  const q = queryTerms(question);
  const own = [...q].filter(([, w]) => w === 1).map(([t]) => t);
  if (!own.length) {
    const self = index.docs.find((d) => d.entry.id === 'who');
    if (self && /\bwho\b/i.test(question)) return { answerable: true, reason: 'identity', hits: [{ entry: self.entry, score: 1, matched: [] }] };
    return { answerable: false, reason: 'empty', hits: [] };
  }
  const scored = index.docs.map((d) => {
    let score = 0; const matched = [];
    for (const [t, w] of q) {
      const f = d.tf.get(t);
      if (!f) continue;
      matched.push(t);
      score += w * index.idf(t) * (f * (K1 + 1)) / (f + K1 * (1 - B + B * d.len / index.avg));
    }
    // A question that closely restates one of the entry's example questions is strong evidence of intent.
    let best = 0;
    for (const a of d.asks) {
      const inter = own.filter((t) => a.has(t)).length;
      if (inter) best = Math.max(best, inter / (a.size + own.length - inter));
    }
    return { entry: d.entry, score: score * (1 + best), matched, ask: best };
  }).filter((h) => h.score > 0).sort((a, b) => b.score - a.score || (a.entry.id < b.entry.id ? -1 : 1));
  if (!scored.length) return { answerable: false, reason: 'nothing', hits: [] };

  // How much of the question's own information does the best passage cover?
  // A word found nowhere on record counts, but at the weight of an ordinary word: "what's the big deal with X" is still about X.
  const plain = index.idf([...index.df.entries()].sort((a, b) => a[1] - b[1])[Math.floor(index.df.size * 0.9)][0]);
  const weigh = (t) => (index.df.has(t) ? index.idf(t) : plain);
  const total = own.reduce((s, t) => s + weigh(t), 0);
  const covered = [...q].reduce((s, [t, w]) => s + (scored[0].matched.includes(t) ? w * weigh(t) : 0), 0);
  const coverage = Math.min(1, covered / total);
  const answerable = coverage >= 0.5 || scored[0].ask >= 0.6;
  const top = scored[0].score;
  return { answerable, reason: answerable ? 'covered' : 'thin', coverage, hits: scored.filter((h) => h.score >= top * 0.4).slice(0, limit) };
}
