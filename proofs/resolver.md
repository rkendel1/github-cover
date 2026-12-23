<!-- Written by profile/build.mjs. Edit proofs/proofs.json instead. -->
[← Randy Kendel](../README.md)

> [!NOTE]
> **Draft for review.** Not approved and not published.

<picture><source media="(max-width: 700px)" srcset="../assets/proof-3-narrow.svg"><img src="../assets/proof-3.svg" width="100%" alt="resolver: A running client gets another AI provider, model and key without a restart. As written: The running client gets the new provider, model and key. 5 tests pass. One line broken: The client kept its first answer. 3 tests caught it. Shown with: A resolver server and a client in one test process, with made-up keys. No AI provider is called."></picture>

With `resolver`, an application asks for a name, such as `ref://prod/chat/model`, and gets what that name points to now. The test points the name at another provider, model and key while a client keeps running, and waits for that client to return the new ones.

## Watch it fail

This is the line that gets broken. Let a running client keep its first answer forever.

```diff
- if (hit && !hit.invalid && age < hit.result.ttlSeconds * 1000) return hit.result;
+ if (hit) return hit.result;
```

| | What happens | The tests |
| --- | --- | --- |
| **As written** | The running client gets the new provider, model and key | 5 pass |
| **With that line broken** | The client kept its first answer | 3 fail |

Caught by:

- `switches provider, model and credential, and the running client follows`
- `splits by weight, sticks per key, and shifts live when the weights change`
- `subscribes on its first resolution, so a change arrives before the TTL passes`

Last run that passed and caught the break: 23 December 2026, [on GitHub](https://github.com/rkendel1/github-cover/actions/runs/51406080008).

**Shown with:** a resolver server and a client in one test process, with made-up keys. No AI provider is called.

Part of a larger idea: *Software should evolve rather than be repeatedly rebuilt*. This test shows the property above, not the whole idea.

### [▶ Run it yourself](https://github.com/rkendel1/github-cover/issues/new?template=rerun.yml&title=Re-run%20exhibit%203)

You need a GitHub account. The link opens a form that is already filled in, and you press Create. The answer arrives as a comment, usually within ten minutes.

## Read it

<details>
<summary><b>The code</b></summary>

<br>

The client reuses an answer until it expires, or until it is told that the answer changed. If the server cannot be reached, it can use an expired answer for a limited time.

```ts
const hit = this.#cache.get(key);
const age = hit ? Date.now() - hit.fetchedAt : Infinity;
if (hit && !hit.invalid && age < hit.result.ttlSeconds * 1000) return hit.result;
```

[packages/client/src/client.ts, lines 336–338](https://github.com/rkendel1/resolver/blob/775d44cd186d048348262b0fee46a80eb54c5fd9/packages/client/src/client.ts#L336-L338)

</details>

<details>
<summary><b>The test</b></summary>

<br>

Provider, model and key all change underneath one running client.

```ts
// Operations retarget the alias. Nothing about the application changes.
await h.admin.put({
  ref: 'ref://prod/chat/model',
  binding: { value: { provider: 'anthropic', model: 'claude-sonnet-5-5', credential: 'ref://prod/llm/anthropic-key' } },
  expectedRevision: 1,
  reason: 'cost and quality review',
});
const after = await waitFor(async () => {
  const m = await app.model('ref://prod/chat/model');
  return m.revision === 2 ? m : undefined;
});
expect(after).toMatchObject({ provider: 'anthropic', model: 'claude-sonnet-5-5', apiKey: 'sk-ant-key' });
```

[packages/server/test/live.test.ts, lines 33–44](https://github.com/rkendel1/resolver/blob/775d44cd186d048348262b0fee46a80eb54c5fd9/packages/server/test/live.test.ts#L33-L44)

</details>

<details>
<summary><b>Run it on your own computer</b></summary>

<br>

Needs Git and Node 26.

```sh
git clone https://github.com/rkendel1/resolver && cd resolver
git checkout 775d44cd186d
npm install --no-package-lock --no-audit --no-fund
npm run build
npx vitest run packages/server/test/live.test.ts
```

</details>

**[Next: A change waits for approval and cannot start twice. Its operation counts as checked only after a reported read-back.](bx.md)** · [Ask about this](https://github.com/rkendel1/github-cover/issues/new?template=question.yml&title=About%20resolver%3A%20)
