# Change a line here

These are exact copies of seven files from public repositories. When one of them changes, [a workflow](../.github/workflows/bench.yml) puts it into a fresh copy of the repository that it came from, and runs the tests named in [experiments.json](../experiments/experiments.json).

Red: the tests noticed, or it could not be built. The summary says which. Green: the change got past them.

| File | From | The line in question |
| --- | --- | --- |
| [`lib.rs`](lib.rs#L724) | [rkendel1/portability](https://github.com/rkendel1/portability/blob/602cd139354dda877b76a15327089ff84902bdb0/crates/app-runtime/src/lib.rs) | 724: Can software move without losing its identity? (before it starts) |
| [`calc.ts`](calc.ts#L675) | [rkendel1/xls-intel](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/engine/calc.ts) | 675: Would anyone notice one wrong cent? |
| [`client.ts`](client.ts#L338) | [rkendel1/resolver](https://github.com/rkendel1/resolver/blob/775d44cd186d048348262b0fee46a80eb54c5fd9/packages/client/src/client.ts) | 338: Can an application change its AI provider without restarting? |
| [`runs.ts`](runs.ts#L128) | [rkendel1/bx](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/feltkit/runs.ts) | 128: It said “saved”. Was it? |
| [`acquire.mjs`](acquire.mjs#L197) | [rkendel1/distribution-protocol](https://github.com/rkendel1/distribution-protocol/blob/19d57958854194eb727a89d5f3ffb0a143b60054/packages/protocol/src/acquire.mjs) | 197: Can software move without losing its identity? (when it arrives) |
| [`assessment.py`](assessment.py#L114) | [rkendel1/boundry-review](https://github.com/rkendel1/boundry-review/blob/69da2d85f96199808243d30b8bfef9fcd3d7465d/src/boundry_review/assessment.py) | 114: Can a made-up quotation pass as evidence? |
| [`DecisionRuntime.ts`](DecisionRuntime.ts#L188) | [rkendel1/browser-agent-runtime](https://github.com/rkendel1/browser-agent-runtime/blob/772198c85eac1a1b4c5b8067607ab0e770ea3473/src/runtime/DecisionRuntime.ts) | 188: 51% of what? |

[How to do it in a fork](../questions/check.md#change-a-line-yourself)
