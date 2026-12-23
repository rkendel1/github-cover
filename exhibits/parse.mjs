/** Test counts from the output of node:test, vitest, pytest and cargo. Null when none were printed. */
export function counts(raw) {
  const text = raw.replace(/\x1b\[[0-9;]*m/g, '');
  const all = (re) => [...text.matchAll(re)].reduce((n, m) => n + Number(m[1]), 0);
  const seen = /^(?:#|ℹ) pass \d+/m.test(text) ? [all(/^(?:#|ℹ) pass (\d+)/gm), all(/^(?:#|ℹ) fail (\d+)/gm)]
    : /^test result:/m.test(text) ? [all(/^test result:.*? (\d+) passed/gm), all(/^test result:.*? (\d+) failed/gm)]
    : /^\s*Tests\s/m.test(text) ? [all(/^\s*Tests\s.*?(\d+) passed/gm), all(/^\s*Tests\s.*?(\d+) failed/gm)]
    : /\d+ (?:passed|failed).* in [\d.]+s/.test(text) ? [all(/(\d+) passed/g), all(/(\d+) failed/g)]
    : [null, null];
  return { passed: seen[0], failed: seen[1] };
}
export const tail = (text) => text.replace(/\x1b\[[0-9;]*m/g, '').trim().split('\n').filter((l) => /fail|error|panick/i.test(l)).slice(0, 4).join(' | ').slice(0, 300);
