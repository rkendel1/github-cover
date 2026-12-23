// Kills the process without warning, again and again, and opens the store after each time.
// This ends the process. It does not cut the power, so it shows nothing about the disk itself.
import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
const run = promisify(execFile), STORES = 4, KILLS = 5, COINS = 1_000_000, program = new URL('./jars.mjs', import.meta.url).pathname, home = mkdtempSync(join(tmpdir(), 'jars-')), stores = [];

/** Lets the process run until it has reported a few moves, kills it at a moment that nobody chose, and says what it reported last. */
const kill = (folder, reports) => new Promise((done) => {
  const p = spawn(process.execPath, [program, folder], { stdio: ['ignore', 'pipe', 'ignore'] }); let said = '', aimed = false;
  const stop = setTimeout(() => p.kill('SIGKILL'), 8000);
  p.stdout.on('data', (d) => { said += d; if (!aimed && said.split('\n').length > reports) { aimed = true; setTimeout(() => p.kill('SIGKILL'), Math.random() * 12); } });
  p.on('close', () => { clearTimeout(stop); done(Number(said.split('\n').at(-2) ?? 0)); });
});
const look = async (folder) => JSON.parse((await run(process.execPath, [program, folder, 'look'], { timeout: 20_000 })).stdout);

before(() => Promise.all(Array.from({ length: STORES }, async (_, n) => { const folder = join(home, `store${n}`), seen = []; stores.push(seen); for (let i = 0; i < KILLS; i++) { const reported = await kill(folder, 4 + i); seen.push({ reported, ...(await look(folder)) }); } })));
after(() => rmSync(home, { recursive: true, force: true }));

test('every move that was reported is still there after the process was killed', () => { for (const s of stores.flat()) assert.ok(s.right >= s.reported && s.reported > 0, JSON.stringify(s)); });
test('at most one move is there that was not reported', () => { for (const s of stores.flat()) assert.ok(s.right <= s.reported + 1, JSON.stringify(s)); });
test('no coin is lost and none is made, even when the kill comes in the middle of a move', () => { for (const s of stores.flat()) assert.equal(s.left + s.right, COINS, JSON.stringify(s)); });
test('the work goes on where it stopped', () => { for (const seen of stores) for (let i = 1; i < seen.length; i++) assert.ok(seen[i].right > seen[i - 1].right, JSON.stringify(seen.slice(i - 1, i + 1))); });
