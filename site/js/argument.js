// Works out what still follows when statements are taken away. Used by the page and by the tests.
export function weigh({ options, verdicts }, struck) {
  const gone = new Set(struck), stands = (id) => !gone.has(id);
  const rows = options.map((o) => {
    const said = o.rules.filter((r) => r.on.every(stands) && (!r.unless || !r.unless.every(stands)));
    return { id: o.id, name: o.name, chosen: Boolean(o.chosen), state: said.some((r) => r.out) ? 'out' : said.some((r) => r.unknown) ? 'unknown' : said.length ? 'cost' : 'open', says: said.map((r) => r.says) };
  });
  const verdict = verdicts.find((v) => v.struck.every((id) => gone.has(id)));
  return { rows, verdict: verdict.says, stands: rows.find((r) => r.chosen).state !== 'unknown' && !['cost', 'open'].includes(rows.find((r) => r.id === 'obscura').state) };
}
