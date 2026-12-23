[← All the questions](../README.md)

# 51% of what?

<sub>Evidence for: [What should stay deterministic when intelligence is probabilistic?](../questions/what-stays-fixed.md)</sub>

A model is asked for yes or no. The program reports: yes, 51%. That sounds like a close call. It was something else.

The numbers are an example from a test, and were chosen for it.

<picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="../assets/unsure-dark-narrow.svg"><source media="(max-width: 640px)" srcset="../assets/unsure-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="../assets/unsure-dark-wide.svg"><img src="../assets/unsure-light-wide.svg" width="100%" align="top" alt="The program reports yes 51% and no 49%. As shares of everything the model could have said next, yes got 9%, no got 9%, and 82% went to neither of them."></picture>

Yes and no shared 18% between them. The other 82% went to `The`: the model was about to start a sentence. Divide 9 by 18, and it looks like an opinion.

So [browser-agent-runtime](https://github.com/rkendel1/browser-agent-runtime) keeps the 18% next to the 51%. Below one half, the answer carries a flag. The answer itself stays as it is.

```ts
export const LOW_OPTION_MASS_THRESHOLD = 0.5;
```

## Is one half right?

Two tests watch this number. In one, the answers got 18%, and [the flag has to be there](https://github.com/rkendel1/browser-agent-runtime/blob/772198c85eac1a1b4c5b8067607ab0e770ea3473/tests/optionMass.test.ts#L67). In the other they got 98%, and [it must not be](https://github.com/rkendel1/browser-agent-runtime/blob/772198c85eac1a1b4c5b8067607ab0e770ea3473/tests/optionMass.test.ts#L92).

| Instead of the real line | The tests |
| --- | --- |
| Never raise the flag.<br><code>export const LOW_OPTION_MASS_THRESHOLD = 0;</code> | Caught by 1. |
| Raise it almost always.<br><code>export const LOW_OPTION_MASS_THRESHOLD = 1;</code> | Caught by 1. |
| Raise it only below 20%.<br><code>export const LOW_OPTION_MASS_THRESHOLD = 0.2;</code> | **Got past all 78.** |
| Raise it below 90%.<br><code>export const LOW_OPTION_MASS_THRESHOLD = 0.9;</code> | **Got past all 78.** |

One half was chosen. These tests hold it between 18% and 98%, and say nothing about where in between it should be. Finding that out takes real questions with known answers.

## What this shows, and what it does not

| | On this question |
| --- | --- |
| **Implemented** | The measurement and the flag, in [public code](https://github.com/rkendel1/browser-agent-runtime/blob/772198c85eac1a1b4c5b8067607ab0e770ea3473/src/runtime/DecisionRuntime.ts#L188) |
| **Tested** | 78 tests. The probabilities are fixed numbers in the test |
| **Observed** | All pass in the [run of 23 December 2026](https://github.com/rkendel1/github-cover/actions/runs/51440465321) |
| **Independently reproduced** | Not yet. [Be the first](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=I%20ran%20it%20myself) |
| **Not established** | That the flag goes along with wrong answers. No model runs in these tests |

[Give a reason why this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=51%25%20of%20what%3F) · [Change the line yourself](check.md#change-a-line-yourself) · Next: [Can an application change its AI provider without restarting?](provider.md)
