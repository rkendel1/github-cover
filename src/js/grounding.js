// The prompt the local model receives, and the check applied to what it says.
// The check is ordinary code: every name and number in a sentence must occur in the
// passages, and most of its other words must too. A sentence that fails is marked, not hidden.
import { stem, terms } from './retrieval.js';

export const SYSTEM = `You are the research assistant on Randy Kendel's engineering site. Answer the question using only the notes. Write two to four plain sentences about Randy in the third person ("Randy", "he"). Be direct and concrete. Do not add facts, numbers or names that are not in the notes. If the notes do not answer the question, say so.`;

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

export function checkSentence(sentence, sourceText) {
  const src = new Set(terms(sourceText));
  const raw = sourceText.toLowerCase();
  const names = (sentence.match(/(?:@?[A-Za-z0-9]+(?:[-/.][A-Za-z0-9]+)*)/g) || [])
    .filter((w) => /\d/.test(w) || /^[@A-Z]/.test(w)).filter((w) => !COMMON.has(w.toLowerCase()));
  const missing = names.filter((w, i) => {
    const l = w.toLowerCase();
    if (raw.includes(l) || src.has(stem(l))) return false;
    return !(i === 0 && sentence.startsWith(w) && !/\d/.test(w)); // an ordinary capitalised first word
  });
  const own = [...new Set(terms(sentence))];
  const found = own.filter((t) => src.has(t)).length;
  const overlap = own.length ? found / own.length : 1;
  return { supported: missing.length === 0 && overlap >= 0.6, overlap, missing };
}

export function checkAnswer(text, hits) {
  const sourceText = hits.map((h) => `${h.entry.title}. ${h.entry.body}`).join('\n');
  return sentences(text).map((s) => ({ text: s, ...checkSentence(s, sourceText) }));
}
