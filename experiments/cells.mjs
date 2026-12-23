// Writes record/cells.csv: every formula that the original test of experiment 2 checks, with four values for each.
// The engine is the original one, three times over: as written, and with two of the wrong lines.
//   node experiments/cells.mjs <checkout of xls-intel at the commit in experiments.json, with its packages installed>
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
const from = resolve(process.argv[2]), x = JSON.parse(readFileSync(new URL('./experiments.json', import.meta.url), 'utf8')).experiments.find((e) => e.slug === 'cent');
const READ = 'import { readFileSync } from "node:fs"; import { inspect } from "./engine/inspect.ts"; const r = inspect(new Uint8Array(readFileSync("fixtures/order-tracker.xlsx")), "order-tracker.xlsx", { now: Date.UTC(2026, 11, 1) }), out = new Set(r.recompute.volatile.map((v) => v.sheet + "!" + v.ref)); console.log("CELLS" + JSON.stringify({ cells: r.sheets.flatMap((s) => s.cells.filter((c) => c.formula && !out.has(s.name + "!" + c.ref)).map((c) => [s.name, c.ref, c.formula, c.value])), wrong: r.recompute.mismatched.map((m) => [m.sheet, m.ref, m.computed]), checked: r.recompute.checked }))';
function engine(line) {
  const dir = mkdtempSync(join(tmpdir(), 'cells-'));
  try {
    for (const d of ['engine', 'fixtures', 'package.json']) cpSync(join(from, d), join(dir, d), { recursive: true }); symlinkSync(join(from, 'node_modules'), join(dir, 'node_modules'));
    const f = join(dir, x.file), text = readFileSync(f, 'utf8'); if (text.split(x.line).length !== 2) throw new Error('the line is not there once'); writeFileSync(f, text.replace(x.line, () => line));
    const out = execFileSync('node', ['--import', 'tsx', '--input-type=module', '-e', READ], { cwd: dir, encoding: 'utf8', maxBuffer: 1e8 }); return JSON.parse(out.slice(out.indexOf('CELLS') + 5));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const [good, cent, trunc] = [x.line, x.wrong[0].line, x.wrong[1].line].map(engine), value = (r, s, c, saved) => { const m = r.wrong.find((w) => w[0] === s && w[1] === c); return m ? m[2] : saved; };
if (good.wrong.length || good.checked !== good.cells.length) throw new Error('the original does not match every saved value');
const q = (v) => { const s = v !== null && typeof v === 'object' ? JSON.stringify(v) : String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
writeFileSync(new URL('../record/cells.csv', import.meta.url), ['sheet,cell,changed,saved in the workbook,with + 0.01,without cents,formula', ...good.cells.map(([s, c, f, v]) => { const a = value(cent, s, c, v), b = value(trunc, s, c, v); return [s, c, a !== v || b !== v ? 'changed' : '', v, a, b, f].map(q).join(','); })].join('\n') + '\n');
console.log(good.checked, cent.wrong.length, trunc.wrong.length);
