<!-- Written by profile/build.mjs. Edit proofs/proofs.json instead. -->
[← Randy Kendel](../README.md)

> [!NOTE]
> **Draft for review.** Not approved and not published.

<picture><source media="(max-width: 700px)" srcset="../assets/proof-5-narrow.svg"><img src="../assets/proof-5.svg" width="100%" alt="distribution-protocol: Two separate registries name the same file for a signed release, and corrupted bytes are refused. As written: Corrupted bytes are refused, and not cached. 330 tests pass. One line broken: Corrupted bytes were accepted. 2 tests caught it. Shown with: Two in-memory registries on one machine, reached over HTTP, each holding one release. The test supplies the corrupted bytes itself."></picture>

With `distribution-protocol`, a publisher signs a release and can publish it to more than one registry. One test publishes a release to two registries that share no data, and both name the same file by its hash. Another delivers bytes that do not match the hash, and they are refused and not cached.

## Watch it fail

This is the line that gets broken. Skip the comparison with the expected hash.

```diff
- if (result.digest !== digest) {
+ if (false) {
```

| | What happens | The tests |
| --- | --- | --- |
| **As written** | Corrupted bytes are refused, and not cached | 330 pass |
| **With that line broken** | Corrupted bytes were accepted | 2 fail |

Caught by:

- `corrupted bytes fail as an integrity error and are never cached`
- `a corrupted artifact fails acquisition`

Last run that passed and caught the break: 23 December 2026, [on GitHub](https://github.com/rkendel1/github-cover/actions/runs/51406080008).

**Shown with:** two in-memory registries on one machine, reached over HTTP, each holding one release. The test supplies the corrupted bytes itself. The two registries are compared in a separate test, in the same run. [Read that test](https://github.com/rkendel1/distribution-protocol/blob/19d57958854194eb727a89d5f3ffb0a143b60054/packages/conformance/src/federation.test.mjs#L100-L123).

Part of a larger idea: *Capability should be independent of coupling*. This test shows the property above, not the whole idea.

### [▶ Run it yourself](https://github.com/rkendel1/github-cover/issues/new?template=rerun.yml&title=Re-run%20exhibit%205)

You need a GitHub account. The link opens a form that is already filled in, and you press Create. The answer arrives as a comment, usually within ten minutes.

## Read it

<details>
<summary><b>The code</b></summary>

<br>

The bytes are hashed and compared with the expected hash.

```js
if (result.digest !== digest) {
  // INTEGRITY failure. This is categorically different from a network
  // error: the source answered, and answered wrongly. It is recorded as such
  // and never quietly treated as "try again".
  return {
    ok: false,
    outcome: AcquisitionOutcome.DIGEST_MISMATCH,
    digest,
    actual: result.digest,
    size: result.size,
    uri,
    kind: 'integrity',
    reason: `artifact at ${uri} hashed to ${result.digest}, expected ${digest}`,
  };
}
```

[packages/protocol/src/acquire.mjs, lines 197–211](https://github.com/rkendel1/distribution-protocol/blob/19d57958854194eb727a89d5f3ffb0a143b60054/packages/protocol/src/acquire.mjs#L197-L211)

</details>

<details>
<summary><b>The test</b></summary>

<br>

The bytes do not match the expected hash. They must be refused, not returned and not cached.

```js
test('corrupted bytes fail as an integrity error and are never cached', async (t) => {
  const dir = await tempDir(t);
  const cache = new ArtifactCache({ root: path.join(dir, 'cache') });
  const { registry, state } = scriptedTransport(function* () {
    yield ARTIFACT_BYTES['corrupt-widget.bin'];
  });

  const result = await acquireFromSource({
    digest: ARTIFACT_DIGESTS['widget.bin'],
    uri: 'test://corrupt',
    transports: registry,
    artifactCache: cache,
  });

  assert.equal(result.ok, false);
  assert.equal(result.outcome, AcquisitionOutcome.DIGEST_MISMATCH);
  assert.equal(result.kind, 'integrity');
  assert.equal(result.actual, ARTIFACT_DIGESTS['corrupt-widget.bin']);
  assert.equal(result.bytes, undefined, 'unverified bytes are never returned');
  assert.equal(state.closed, 1);
  assert.deepEqual(await filesUnder(dir), []);
});
```

[packages/conformance/src/acquire-stream.test.mjs, lines 190–211](https://github.com/rkendel1/distribution-protocol/blob/19d57958854194eb727a89d5f3ffb0a143b60054/packages/conformance/src/acquire-stream.test.mjs#L190-L211)

</details>

<details>
<summary><b>Run it on your own computer</b></summary>

<br>

Needs Git and Node 22.

```sh
git clone https://github.com/rkendel1/distribution-protocol && cd distribution-protocol
git checkout 19d579588541
npm ci --no-audit --no-fund
npm run test:conformance
```

</details>

**[Next: A quotation that is not in the cited file is thrown out. With no other evidence, the judgment is marked unverified.](boundry-review.md)** · [Ask about this](https://github.com/rkendel1/github-cover/issues/new?template=question.yml&title=About%20distribution-protocol%3A%20)
