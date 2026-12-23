[← All the questions](../README.md)

# Can a permission be taken back while the work is going on?

<sub>Evidence for: [What is the last moment you can still say no?](../questions/still-say-no.md)</sub>

An agent moves six files for Ada. She has allowed it. After the third file she takes it back. Does the agent notice before the fourth?

```mermaid
sequenceDiagram
  actor Ada
  participant Agent
  participant Permissions
  Ada->>Permissions: It may move my files.
  loop three files
    Agent->>Permissions: May I move this one?
    Permissions-->>Agent: Yes.
  end
  Ada->>Permissions: I take it back.
  Agent->>Permissions: May I move the fourth?
  Permissions-->>Agent: No. It was taken back.
  Note over Agent: It stops, and says at which file.
```

The permissions come from a real AuthBoundry server, started from the published package on the same machine. The agent has no model in it, and its files are six names in a list. It is a loop, and [this line](../reproductions/standard/tidy.mjs#L7) stands inside it, and not before it:

```js
answer = await allowed();
```

## Take the question away

| Instead of the real line | The tests |
| --- | --- |
| Ask once, and remember the answer.<br><code>answer ??= await allowed();</code> | Caught by 1. It moves all six: [the permission is taken back during the work, and the next step does not happen](../reproductions/standard/revoke.test.mjs#L22). |
| Let the agent decide.<br><code>answer = { yes: true };</code> | Caught by 4. |
| Take no answer as a yes.<br><code>answer = await allowed().catch(() =&gt; ({ yes: true }));</code> | Caught by 1. Then a broken connection is a permission. |
| Wait a moment between the answer and the action.<br><code>answer = await allowed(); await new Promise((r) =&gt; setTimeout(r, 100));</code> | **Got past all 5.** And this is the honest limit. Between “yes” and the action there is always a moment. Whoever takes the permission back in that moment is too late, and no test here notices how long it is. |

## What this shows, and what it does not

| | On this question |
| --- | --- |
| **Implemented** | A public reproduction, in [two files](../reproductions/standard). It was written for this page. The server that decides is the published one, and its source is private |
| **Tested** | 5 tests. Also: no permission at all, somebody else’s permission, a restart of the server, and no answer |
| **Observed** | All pass in the [run of 23 December 2026](https://github.com/rkendel1/github-cover/actions/runs/51440465321) |
| **Independently reproduced** | Not yet. [Be the first](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=I%20ran%20it%20myself). `npm ci && npm test` in [the folder](../reproductions/standard) is enough |
| **Not established** | That an action can be stopped once it is on its way. That an agent with a model in it would ask. This one asks because its loop makes it ask. That it works across a network: here everything is on one machine. That it works with real files: these are six names in a list, and “no answer” is staged as well |

[Give a reason why this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=Can%20a%20permission%20be%20taken%20back%20while%20the%20work%20is%20going%20on%3F) · Next: [Which reason could be wrong without changing the decision?](decision.md)
