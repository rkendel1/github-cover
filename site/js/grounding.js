// The prompt the local model receives, and the wording comparison applied to what it says.
// The comparison is not a truth check and must never be shown as one. It says which words are in the record, and
// which line of the record is closest, so that a person can compare the two. It is often misleading.
import { stem, terms } from './retrieval.js';

export const SYSTEM = `You are the research assistant on Randy Kendel's engineering site. Answer the question using only the notes. Write two to four plain sentences about Randy in the third person ("Randy", "he"). Be direct and concrete. Do not add facts, numbers or names that are not in the notes. Never begin with yes or no. If the notes say something is not done, not tested or not proven, say that plainly.`;

export function buildMessages(question, hits) {
  const notes = hits.map((h, i) => `Note ${i + 1}: ${h.entry.title}\n${h.entry.body}`).join('\n\n');
  return [
    { role: 'system', content: SYSTEM },
    { role: 'user', content: `${notes}\n\nQuestion: ${question}` },
  ];
}

export function sentences(text) {
  return (text.replace(/\s+/g, ' ').trim().match(/[^.!?]+(?:[.!?](?=\S)[^.!?]+)*[.!?]*["”')]*\s*/g) || []).map((s) => s.trim()).filter(Boolean);
}

const COMMON = new Set('randy kendel he his the this that these those it they their in on at for from with when while where what which if instead however also additionally furthermore overall because by as an a and but or not no yes unlike rather'.split(' '));

const NEG = /\b(no|not|never|none|nothing|neither|nor|cannot|without|instead of|rather than|isn['’]t|doesn['’]t|don['’]t|didn['’]t|hasn['’]t|haven['’]t|wasn['’]t|aren['’]t|can['’]t|won['’]t)\b/i;
export const negated = (s) => NEG.test(s);

// Words a sentence may add without adding a fact.
const PLAIN = new Set(terms('also both each every such several various following include includes including included mean means according note notes record answer question say says said state states describe described explain explained call called name named know known use uses used using make makes made making work works working way ways thing things example examples approach currently today still just only rather well very because therefore while although however'));
export const sourceText = (hits) => hits.map((h) => `${h.entry.title}. ${h.entry.body}`).join('\n');

/** One sentence compared with the record. "alike" means only this: every word that carries meaning is in the record, and
    most of them are in one sentence of it, with the same yes or no. A false sentence can be alike, and a true one can fail. */
export function compareSentence(sentence, source) {
  const text = sentence.replace(/^[\s\-–•*]+/, ''), src = new Set(terms(source)), raw = source.toLowerCase();
  const names = (text.match(/(?:@?[A-Za-z0-9]+(?:[-/.][A-Za-z0-9]+)*)/g) || []).filter((w, i) => /\d/.test(w) || (/^[@A-Z]/.test(w) && i > 0)).filter((w) => !COMMON.has(w.toLowerCase()) && !raw.includes(w.toLowerCase()) && !src.has(stem(w.toLowerCase())));
  const own = [...new Set(terms(text))].filter((t) => !COMMON.has(t)), carry = own.filter((t) => !PLAIN.has(t) || src.has(t));
  const words = (text.match(/[A-Za-z][A-Za-z'’-]*/g) || []), unknown = carry.filter((t) => !src.has(t)).map((t) => words.find((w) => terms(w).includes(t)) ?? t);
  const missing = [...new Set([...names, ...unknown])];
  const verdict = /^(yes|no|yep|nope|correct|indeed)\s*[,.!:;]/i.test(text);
  let near = null, close = 0;
  for (const s of sentences(source)) {
    const t = new Set(terms(s)), score = carry.filter((x) => t.has(x)).length / Math.max(1, carry.length);
    if (score > close || (score === close && near && negated(near) !== negated(text) && negated(s) === negated(text))) { close = score; near = s; }
  }
  const flipped = near !== null && negated(near) !== negated(text);
  return { alike: carry.length > 0 && missing.length === 0 && close >= 0.6 && !verdict && !flipped, missing, close, flipped, verdict, near: close > 0 ? near : null };
}

export function compareAnswer(text, hits) {
  const source = sourceText(hits);
  return sentences(text).map((s) => ({ text: s, ...compareSentence(s, source) }));
}
