// The published AuthBoundry server, on this machine. A person gives a permission, and takes it back while the agent is at work.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { startLocalAuthority } from '@authboundry/local';
import { tidy } from './tidy.mjs';
const home = mkdtempSync(join(tmpdir(), 'tidy-')), adminSecret = randomBytes(24).toString('hex'), files = ['a', 'b', 'c', 'd', 'e', 'f'];
const start = (checkCredential) => startLocalAuthority({ dataDir: home, adminSecret, checkCredential, application: { id: 'files', name: 'Files', capabilities: ['files.move', 'files.delete'] }, executor: { id: 'agent:tidy', name: 'Tidy' } });
const ada = 'user:ada', give = () => authority.grant({ delegator: ada, capabilities: ['files.move'] }), reason = async (what, who) => { const { body } = await authority.check(what, who); return body.decision === 'allow' ? 'allowed' : body.reason; };
/** Lets the agent work, and calls `during(n)` after the nth file. */
const work = async (during = () => {}, with_ = authority) => { const moved = [], said = []; let error = null; try { await tidy({ files, person: ada, authority: with_, move: async (f) => { moved.push(f); await during(moved.length); }, report: async (r) => said.push(r) }); } catch (e) { error = e; } return { moved, said, error }; };
let authority; before(async () => { authority = await start(); }); after(async () => { await authority.close(); rmSync(home, { recursive: true, force: true }); });

test('without a permission the agent does nothing, however sure it is', async () => { const r = await work(); assert.deepEqual(r.moved, []); assert.deepEqual(r.said, [{ stopped: 'a', why: 'delegation_missing' }]); });
test('a permission counts for one action and one person', async () => {
  const g = await give(); assert.equal(await reason('files.move', ada), 'allowed'); assert.equal(await reason('files.delete', ada), 'delegation_missing'); assert.equal(await reason('files.move', 'user:nadia'), 'delegation_missing');
  assert.deepEqual((await work()).moved, files); await authority.revoke(g.id);
});
test('the permission is taken back during the work, and the next step does not happen', async () => {
  const g = await give(), r = await work(async (n) => { if (n === 3) await authority.revoke(g.id); });
  assert.deepEqual(r.moved, ['a', 'b', 'c']); assert.deepEqual(r.said, [{ stopped: 'd', why: 'delegation_revoked' }]);
});
test('a permission that was taken back stays taken back after a restart', async () => {
  const kept = authority.checkCredential; await authority.close(); authority = await start(kept); assert.equal(await reason('files.move', ada), 'delegation_revoked'); assert.deepEqual((await work()).moved, []);
});
test('when nobody can answer, the agent does not go on', async () => { const r = await work(() => {}, { check: async () => { throw new Error('no answer'); } }); assert.deepEqual(r.moved, []); });
