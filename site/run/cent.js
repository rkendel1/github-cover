// The original spreadsheet engine of xls-intel, on the original workbook.
import { inspect } from '../../originals/xls-intel/engine/inspect.ts';
import { place } from '../stand-ins/files.js';
import { serve } from './serve.js';
const NOW = Date.UTC(2026, 11, 1);
let book;
export const formulas = (bytes) => {
  const r = inspect(bytes, 'order-tracker.xlsx', { now: NOW }), out = new Set(r.recompute.volatile.map((v) => `${v.sheet}!${v.ref}`));
  return r.sheets.flatMap((s) => s.cells.filter((c) => c.formula && !out.has(`${s.name}!${c.ref}`)).map((c) => ({ sheet: s.name, ref: c.ref, formula: c.formula, saved: c.value })));
};
export const recompute = (bytes) => { const { checked, matched, mismatched, volatile } = inspect(bytes, 'order-tracker.xlsx', { now: NOW }).recompute; return { checked, matched, mismatched, volatile: volatile.length }; };
if (typeof self !== 'undefined' && self.postMessage) serve({ load: (b) => { book = b; place('/fixtures/order-tracker.xlsx', b); return formulas(b).length; }, formulas: () => formulas(book), check: () => recompute(book) });
