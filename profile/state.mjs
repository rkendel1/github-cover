// The result that a proof is drawn from: the latest run on GitHub or before publishing in which its test passed and also
// caught the broken line, at the commit that the page names. It always carries its date.
export const day = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const good = (r) => Boolean(r?.intact?.ok && r.sabotaged?.noticed);
export const resultOf = (exhibit, record) => (record.runs ?? []).filter((r) => r.exhibit === exhibit.id && r.commit === exhibit.commit && good(r)).at(-1) ?? null;
