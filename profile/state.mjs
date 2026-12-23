// The result that a page is drawn from: the latest run of exactly these lines, at exactly this commit, in which the tests
// passed as written and every wrong line did what the page says. It always carries its date.
export const day = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const expected = (r, x) => r?.written?.result === 'past' && r.wrong.length === x.wrong.length && r.wrong.every((w, i) => w.result === x.wrong[i].expect);
export const resultOf = (x, record) => (record.runs ?? []).filter((r) => r.experiment === x.id && r.commit === x.commit && JSON.stringify(r.lines) === JSON.stringify(x.wrong.map((w) => w.line)) && expected(r, x)).at(-1) ?? null;
