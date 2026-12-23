// Stands in for `node:assert/strict`: the same comparisons, for the original test files that run in this page.
export class AssertionError extends Error { constructor(m) { super(m); this.name = 'AssertionError'; this.code = 'ERR_ASSERTION'; } }
const show = (v) => { let s; try { s = typeof v === 'string' ? `"${v}"` : JSON.stringify(v); } catch { /* not printable */ } s ??= String(v); return s.length > 140 ? `${s.slice(0, 140)}…` : s; };
const fail = (m, otherwise) => { throw m instanceof Error ? m : new AssertionError(m ? `${m} (${otherwise})` : otherwise); };
export function same(a, b) {
  if (Object.is(a, b)) return true; if (typeof a !== 'object' || typeof b !== 'object' || !a || !b || Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (a instanceof Date) return +a === +b; if (a instanceof RegExp) return String(a) === String(b); if (ArrayBuffer.isView(a)) return a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
  if (a instanceof Map) return a.size === b.size && [...a].every(([k, v]) => b.has(k) && same(v, b.get(k))); if (a instanceof Set) return a.size === b.size && [...a].every((k) => b.has(k));
  if (a instanceof Error && a.message !== b.message) return false; if (Array.isArray(a) && a.length !== b.length) return false;
  const x = Object.keys(a), y = Object.keys(b); return x.length === y.length && x.every((k) => Object.hasOwn(b, k) && same(a[k], b[k]));
}
function matches(e, want, m) {
  if (!want || typeof want === 'string') return;
  if (want instanceof RegExp) { if (!want.test(String(e))) fail(m, `${e} does not match ${want}`); } else if (typeof want === 'function') { if (want === Error || want.prototype instanceof Error) { if (!(e instanceof want)) throw e; } else if (want(e) !== true) fail(m, `the check does not accept ${e}`); } else for (const k in want) if (want[k] instanceof RegExp ? !want[k].test(e[k]) : !same(e[k], want[k])) fail(m, `${k} is ${show(e[k])}`);
}
export const ok = (v, m) => { if (!v) fail(m, `expected a true value, got ${show(v)}`); };
export const equal = (a, b, m) => { if (!Object.is(a, b)) fail(m, `got ${show(a)}, expected ${show(b)}`); }, notEqual = (a, b, m) => { if (Object.is(a, b)) fail(m, `both are ${show(a)}`); };
export const deepEqual = (a, b, m) => { if (!same(a, b)) fail(m, `got ${show(a)}, expected ${show(b)}`); }, notDeepEqual = (a, b, m) => { if (same(a, b)) fail(m, `both are ${show(a)}`); };
export const match = (a, r, m) => { if (!r.test(a)) fail(m, `${show(a)} does not match ${r}`); }, doesNotMatch = (a, r, m) => { if (r.test(a)) fail(m, `${show(a)} matches ${r}`); };
export const throws = (f, want, m) => { try { f(); } catch (e) { matches(e, want, m); return; } fail(typeof want === 'string' ? want : m, 'nothing was thrown'); };
export const rejects = async (p, want, m) => { try { await (typeof p === 'function' ? p() : p); } catch (e) { matches(e, want, m); return; } fail(typeof want === 'string' ? want : m, 'nothing was refused'); };
const assert = Object.assign((v, m) => ok(v, m), { ok, equal, notEqual, deepEqual, notDeepEqual, match, doesNotMatch, throws, rejects, strictEqual: equal, deepStrictEqual: deepEqual, fail: (m) => fail(m, 'failed'), AssertionError });
export default assert;
