// Experiment C, the deterministic half: when is an invoice due? It answers, or says why it will not.
const MONTHS = 'january february march april may june july august september october november december'.split(' ');
export function due(text) {
  const t = text.toLowerCase();
  const d = /\b(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)\.?,?\s+(\d{4})\b/.exec(t) ?? (/\b([a-z]+)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/.exec(t)?.map((x, i, a) => [x, a[2], a[1], a[3]][i]) ?? null);
  const iso = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(t), slash = /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/.exec(t);
  if (slash) return { ok: false, why: `“${slash[0]}” is a different day in different countries.` };
  const month = d ? MONTHS.findIndex((m) => d[2].length >= 3 && m.startsWith(d[2])) : -1;
  const [y, m, day] = iso ? [+iso[1], +iso[2] - 1, +iso[3]] : d && month >= 0 ? [+d[3], month, +d[1]] : [];
  if (y === undefined) return { ok: false, why: 'There is no complete date to count from.' };
  const start = new Date(Date.UTC(y, m, day));
  if (start.getUTCMonth() !== m || start.getUTCDate() !== day) return { ok: false, why: 'That date does not exist.' };
  const n = /\bnet\s*(\d{1,3})\b/.exec(t) ?? /\b(?:due|payable|within|in)\s+(?:in\s+|within\s+)?(\d{1,3})\s+days?\b(?!\s+(?:after|from|of)\s+(?!the invoice|invoice))/.exec(t);
  if (!n) return { ok: false, why: 'There is no number of days here that counts from the invoice date.' };
  start.setUTCDate(start.getUTCDate() + Number(n[1]));
  return { ok: true, date: start.toISOString().slice(0, 10) };
}
export const prompt = (text) => [{ role: 'user', content: `${text}\n\nOn what date is this invoice due? Reply with only the date, written as YYYY-MM-DD.` }];
/** Groups repeated answers, most common first. */
export function tally(answers) {
  const n = new Map(); for (const a of answers) { const k = a.trim().split('\n')[0].slice(0, 80) || '(nothing)'; n.set(k, (n.get(k) ?? 0) + 1); }
  return [...n].sort((a, b) => b[1] - a[1]);
}
