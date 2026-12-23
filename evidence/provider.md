[← All the questions](../README.md)

# Can an application change its AI provider without restarting?

<sub>Evidence for: [What is left when you take the model away?](../questions/without-the-model.md)</sub>

A program asks for `ref://prod/chat/model` and gets whichever model that is today: provider, name and key. To be fast, it remembers the answer. To be right, it has to know when to forget it.

The decision to use an answer again is one line in [resolver](https://github.com/rkendel1/resolver).

```ts
if (hit                                         // Do I have an answer?
  && !hit.invalid                               // Has anybody told me that it changed?
  && age < hit.result.ttlSeconds * 1000)        // Is it still fresh?
  return hit.result;
```
<sub>Spread over four lines here. [The original](https://github.com/rkendel1/resolver/blob/775d44cd186d048348262b0fee46a80eb54c5fd9/packages/client/src/client.ts#L338) is one.</sub>

[The test](https://github.com/rkendel1/resolver/blob/775d44cd186d048348262b0fee46a80eb54c5fd9/packages/server/test/live.test.ts#L13) starts a client, points the name at another provider, model and key, and waits. The client is never restarted. It has to come back with the new ones.

## Take the questions away

| Instead of the real line | The tests |
| --- | --- |
| Keep the first answer forever.<br><code>if (hit) return hit.result;</code> | Caught by 3. The program never hears about the new provider. |
| Ignore the notice that something changed.<br><code>if (hit &amp;&amp; age &lt; hit.result.ttlSeconds * 1000) return hit.result;</code> | Caught by 3. It would find out later, when the answer expires. The test does not wait that long. |
| Never let an answer expire. Wait for a notice.<br><code>if (hit &amp;&amp; !hit.invalid) return hit.result;</code> | **Got past all 5.** In these tests the notice always arrives. |
| Remember nothing, and ask every time.<br><code>if (hit &amp;&amp; false) return hit.result;</code> | **Got past all 5.** It is slower, not wrong. No test here counts how often it asks. |

Only the five tests in this file were run here. The repository has more.

## What this shows, and what it does not

| | On this question |
| --- | --- |
| **Implemented** | Client and server, in [public code](https://github.com/rkendel1/resolver/tree/775d44cd186d048348262b0fee46a80eb54c5fd9/packages) |
| **Tested** | 5 tests, with a server and a client in one process and made-up keys |
| **Observed** | All pass in the [run of 23 December 2026](https://github.com/rkendel1/github-cover/actions/runs/51440465321) |
| **Independently reproduced** | Not yet. [Be the first](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=I%20ran%20it%20myself) |
| **Not established** | That the new model answers as well as the old one. No AI provider is called |

[Give a reason why this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=Can%20an%20application%20change%20its%20AI%20provider%20without%20restarting%3F) · [Change the line yourself](check.md#change-a-line-yourself) · Next: [Can software move without losing its identity?](identity.md)
