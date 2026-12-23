<!-- Written by profile/build.mjs. Edit proofs/proofs.json instead. -->
[← Randy Kendel](../README.md)

> [!NOTE]
> **Draft for review.** Not approved and not published.

<picture><source media="(max-width: 700px)" srcset="../assets/proof-4-narrow.svg"><img src="../assets/proof-4.svg" width="100%" alt="bx: A change waits for approval and cannot start twice. Its operation counts as checked only after a reported read-back. As written: “Saved” alone does not count as checked. 21 tests pass. One line broken: An operation counted as checked, although no read-back was reported. 1 test caught it. Shown with: The approval rules on their own. The test supplies the application's answers and the read-back result."></picture>

`bx` is a browser side panel that turns what a web application can do into operations. In this test, an operation that changes a record waits until a person approves it, and a second start is refused. The operation then counts as checked only if the run reports that the change was read back. An answer of “saved” is not enough.

## Watch it fail

This is the line that gets broken. Count an operation as checked even when no read-back was reported.

```diff
- const checked = r.effect === "read" || a.verified === true;
+ const checked = true;
```

| | What happens | The tests |
| --- | --- | --- |
| **As written** | “Saved” alone does not count as checked | 21 pass |
| **With that line broken** | An operation counted as checked, although no read-back was reported | 1 fail |

Caught by:

- `a write waits for its person, runs once, and counts only when read back`

Last run that passed and caught the break: 23 December 2026, [on GitHub](https://github.com/rkendel1/github-cover/actions/runs/51406080008).

**Shown with:** the approval rules on their own. The test supplies the application's answers and the read-back result. The repository also records browser runs against Directus 12.8.0 and the admin of Django 6.1.4, both unmodified, with all 3 checks passing on each. Those runs are not repeated here. [See that record](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/docs/EVIDENCE.md).

Part of a larger idea: *A compiled application should not necessarily require its original source to be forked*. This test shows the property above, not the whole idea.

### [▶ Run it yourself](https://github.com/rkendel1/github-cover/issues/new?template=rerun.yml&title=Re-run%20exhibit%204)

You need a GitHub account. The link opens a form that is already filled in, and you press Create. The answer arrives as a comment, usually within ten minutes.

## Read it

<details>
<summary><b>The code</b></summary>

<br>

An application saying “saved” is not confirmation.

```ts
const at = { applicationId: r.applicationId, operationId: o.id, runId: r.id };
if (outcome === "succeeded") {
  const checked = r.effect === "read" || a.verified === true;
  const patch: Record<string, unknown> = { failures: 0, ...((o.mechanism as Mechanism).kind === "http" && output ? { output: mergeShape(o.output as Shape, shapeOf(output)) } : {}) };
  if (r.purpose === "validate" && checked) {
    Object.assign(patch, { confidence: "high", validatedAt: Date.now(), ...(o.stage === "CANDIDATE" ? { stage: "VALIDATED" } : {}) });
    await record(ctx, me, { ...at, kind: "validated", summary: `Checked by running it. ${said} ${r.effect === "read" ? "What came back has the recorded structure." : "Reading it back showed the change."}` });
  } else if (r.purpose === "validate") await record(ctx, me, { ...at, kind: "not-validated", summary: `It ran, but nothing we know how to read could confirm the change, so it stays a candidate. ${said}` });
```

[feltkit/runs.ts, lines 126–133](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/feltkit/runs.ts#L126-L133)

</details>

<details>
<summary><b>The test</b></summary>

<br>

Without a reported read-back, the operation stays unchecked. A second run that reports one is accepted.

```ts
test("a write waits for its person, runs once, and counts only when read back", async () => {
  const { ada, op, run } = await setup(), o = await op(ada, "customer.update"), input = { customerId: "c1", city: "Bergen" };
  const id = await ada.mutation(api.runs.check, { operationId: o.id, input });
  await refused(ada.mutation(api.runs.claim, { id }), /not ready/);
  await ada.mutation(api.runs.deny, { id });
  await refused(ada.mutation(api.runs.approve, { id }), /no longer waiting/);
  await run(ada, "customer.update", input, "check", { outcome: "succeeded", output: ok[0], verified: false });
  assert.equal((await op(ada, "customer.update")).stage, "CANDIDATE", "its own answer is not confirmation");
  const again = await ada.mutation(api.runs.check, { operationId: o.id, input });
  await ada.mutation(api.runs.approve, { id: again });
  const job = await ada.mutation(api.runs.claim, { id: again });
  assert.equal(job.readBack.how, "record");
  await refused(ada.mutation(api.runs.claim, { id: again }), /not ready/);
  await ada.mutation(api.runs.settle, { id: again, outcome: "succeeded", output: ok[0], evidence: [], verified: true });
  assert.equal((await op(ada, "customer.update")).stage, "VALIDATED");
  await refused(ada.mutation(api.runs.settle, { id: again, outcome: "succeeded", evidence: [] }), /not running/);
});

```

[tests/unit/authority.test.ts, lines 59–76](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/tests/unit/authority.test.ts#L59-L76)

</details>

<details>
<summary><b>Run it on your own computer</b></summary>

<br>

Needs Git and Node 26.

```sh
git clone https://github.com/rkendel1/bx && cd bx
git checkout 852ff5a1e724
npm ci --no-audit --no-fund
npm test
```

</details>

**[Next: Two separate registries name the same file for a signed release, and corrupted bytes are refused.](distribution-protocol.md)** · [Ask about this](https://github.com/rkendel1/github-cover/issues/new?template=question.yml&title=About%20bx%3A%20)
