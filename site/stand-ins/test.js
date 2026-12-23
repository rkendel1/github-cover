// Stands in for `node:test` and `vitest`: collects the tests of an original test file, and runs them in this page.
import { same } from './assert.js';
const tests = [], within = [];
export const test = (name, how, f) => { tests.push({ name: [...within, name].join(' › '), f: f ?? how }); };
export const it = test, describe = (name, f) => { within.push(name); try { f(); } finally { within.pop(); } }; export default test;
export const names = () => tests.map((t) => t.name);
/** Runs the tests whose names pass `want`, one after another, and reports each as it ends. */
export async function run(want = () => true, tell = () => {}) {
  const out = [];
  for (const t of tests.filter((x) => want(x.name))) {
    const after = [], from = performance.now(); let error;
    try { await t.f({ after: (f) => after.push(f), signal: new AbortController().signal }); } catch (e) { error = String(e?.message ?? e); }
    for (const f of after) await f(); const r = { name: t.name, passed: error === undefined, ...(error === undefined ? {} : { error }), ms: Math.round(performance.now() - from) }; out.push(r); tell(r);
  }
  return out;
}
const show = (v) => { const s = JSON.stringify(v) ?? String(v); return s.length > 140 ? `${s.slice(0, 140)}…` : s; };
/** The part of vitest's `expect` that the original test files use. */
export const expect = (v, not = false) => {
  const c = (yes, what) => { if (yes === not) throw new Error(`expected ${show(v)} ${not ? 'not ' : ''}${what}`); };
  return { ...(not ? {} : { get not() { return expect(v, true); } }), toBe: (x) => c(Object.is(v, x), `to be ${show(x)}`), toEqual: (x) => c(same(v, x), `to equal ${show(x)}`), toBeCloseTo: (x, digits = 2) => c(Math.abs(v - x) < 10 ** -digits / 2, `to be close to ${x}`), toBeLessThan: (x) => c(v < x, `to be less than ${x}`), toBeGreaterThan: (x) => c(v > x, `to be more than ${x}`), toBeGreaterThanOrEqual: (x) => c(v >= x, `to be at least ${x}`), toContain: (x) => c(v.includes(x), `to contain ${show(x)}`), toHaveProperty: (x) => c(v !== null && v !== undefined && x in v, `to have ${x}`), toMatch: (x) => c(new RegExp(x).test(v), `to match ${x}`) };
};
