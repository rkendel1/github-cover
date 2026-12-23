// A reduced reproduction in JavaScript of one check of boundry-review: src/boundry_review/assessment.py, lines 97-140.
// It covers quotations from a text file. A test gives the same citations to this code and to the original and compares.
export const MIN_EXCERPT = 12, LINE_TOLERANCE = 3;
const norm = (s) => s.replace(/\s+/g, ' ').trim();
/** `files` maps a path to its text. Leave `search` on: off is the fault that the exhibit introduces on GitHub. */
export function verify({ locator, excerpt, note }, files, { search = true } = {}) {
  if (typeof locator !== 'string' || !locator.trim()) return { kept: false, why: 'evidence has no locator' };
  const [, path, from, to] = locator.trim().match(/^(.+?)(?::(\d+)(?:-(\d+))?)?$/s);
  if (!(path in files)) return { kept: false, why: `'${path}' is not a file in the target` };
  const text = files[path], lines = text.replace(/\n$/, '').split('\n'), a = from ? Number(from) : null, b = from ? Number(to ?? from) : null;
  if (a !== null && (a < 1 || b < a || b > lines.length)) return { kept: false, why: `line range ${a}-${b} is outside '${path}' (${lines.length} lines)` };
  let provenance = 'located', remark = note;
  if (excerpt) {
    const quote = norm(excerpt);
    if ([...quote.replaceAll(' ', '')].length < MIN_EXCERPT) remark = `${note ?? ''} [excerpt too short to confirm content]`.trim();
    else {
      const region = a === null ? text : lines.slice(Math.max(0, a - 1 - LINE_TOLERANCE), b + LINE_TOLERANCE).join('\n');
      if (search && !norm(region).includes(quote)) return { kept: false, why: `excerpt not found in '${path}' (${a === null ? 'file' : `cited lines ${a}-${b}`})` };
      provenance = 'confirmed';
    }
  }
  return { kept: true, provenance, locator: path + (a ? `:${a}${b !== a ? `-${b}` : ''}` : ''), ...(remark ? { note: remark } : {}) };
}
/** Without surviving evidence, a judgment is not a finding. */
export const standing = (claimed, results) => (claimed !== 'unverified' && !results.some((r) => r.kept) ? 'unverified' : claimed);
