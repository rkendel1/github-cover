<!-- Written by profile/build.mjs. Edit proofs/proofs.json instead. -->
[← Randy Kendel](../README.md)

> [!NOTE]
> **Draft for review.** Not approved and not published.

<picture><source media="(max-width: 700px)" srcset="../assets/proof-7-narrow.svg"><img src="../assets/proof-7.svg" width="100%" alt="browser-agent-runtime: A decision is flagged when its options got less than half of the model's next-token probability. As written: With 18% on the options, the flag is on. 78 tests pass. One line broken: With the threshold at zero, 18% no longer counts as low. 1 test caught it. Shown with: Two sets of fixed probabilities, with 18% and 98% on the options. No model is run."></picture>

`browser-agent-runtime` gives a model named options and reads the probability of each one. It also adds up how much probability the options got together. In the test, one option wins with 51%, but the options together got only 18%, so the result carries a flag. The decision itself is not changed.

## Watch it fail

This is the line that gets broken. Set the threshold to zero, so that the flag never comes on.

```diff
- export const LOW_OPTION_MASS_THRESHOLD = 0.5;
+ export const LOW_OPTION_MASS_THRESHOLD = 0;
```

| | What happens | The tests |
| --- | --- | --- |
| **As written** | With 18% on the options, the flag is on | 78 pass |
| **With that line broken** | With the threshold at zero, 18% no longer counts as low | 1 fail |

Caught by:

- `marks low mass as a diagnostic without changing the decision`

Last run that passed and caught the break: 23 December 2026, [on GitHub](https://github.com/rkendel1/github-cover/actions/runs/51406080008).

**Shown with:** two sets of fixed probabilities, with 18% and 98% on the options. No model is run.

Part of a larger idea: *Small models can unlock entirely new product experiences*. This test shows the property above, not the whole idea.

### [▶ Run it yourself](https://github.com/rkendel1/github-cover/issues/new?template=rerun.yml&title=Re-run%20exhibit%207)

You need a GitHub account. The link opens a form that is already filled in, and you press Create. The answer arrives as a comment, usually within ten minutes.

## Read it

<details>
<summary><b>The code</b></summary>

<br>

The options' share is kept beside the decision, and compared with a threshold of one half.

```ts
optionMass: optionMassStatus === "available" ? optionMass : undefined,
optionMassStatus,
lowOptionMass:
  optionMassStatus === "available" ? optionMass < LOW_OPTION_MASS_THRESHOLD : undefined,
```

[src/runtime/LocalLLMDecisionRuntime.ts, lines 94–97](https://github.com/rkendel1/browser-agent-runtime/blob/772198c85eac1a1b4c5b8067607ab0e770ea3473/src/runtime/LocalLLMDecisionRuntime.ts#L94-L97)

</details>

<details>
<summary><b>The test</b></summary>

<br>

The options got only 18% here. The flag has to be on, and the decision has to stay the same.

```ts
it("marks low mass as a diagnostic without changing the decision", async () => {
  const runtime = new WebLLMDecisionRuntime({
    createEngine: async () =>
      engineWithSlot([
        { token: "The", logprob: Math.log(0.82) },
        { token: "A", logprob: Math.log(0.0918) },
        { token: "B", logprob: Math.log(0.0882) },
      ]),
  });

  const result = await runtime.decide({
    state: "No data was retrieved for this request.",
    question: "Does the claim hold?",
    options,
  });

  expect(result.selected).toBe("yes");
  expect(result.trace.optionMass).toBeLessThan(LOW_OPTION_MASS_THRESHOLD);
  expect(result.trace.lowOptionMass).toBe(true);
  // The probabilities are reported as they are; the flag is a marker, not a
  // policy that suppresses or rewrites the decision.
  expect(result.probabilities.yes).toBeCloseTo(0.51, 2);
  expect(result.trace.probabilityStatus).toContain("uncalibrated");
});

it("does not mark a decision the model actually committed to", async () => {
  const runtime = new WebLLMDecisionRuntime({
```

[tests/optionMass.test.ts, lines 67–93](https://github.com/rkendel1/browser-agent-runtime/blob/772198c85eac1a1b4c5b8067607ab0e770ea3473/tests/optionMass.test.ts#L67-L93)

</details>

<details>
<summary><b>Run it on your own computer</b></summary>

<br>

Needs Git and Node 22.

```sh
git clone https://github.com/rkendel1/browser-agent-runtime && cd browser-agent-runtime
git checkout 772198c85eac
npm ci --no-audit --no-fund
npx vitest run
```

</details>

**[Next: A compiled application runs from another folder with the same identity, and an altered copy is refused.](portability.md)** · [Ask about this](https://github.com/rkendel1/github-cover/issues/new?template=question.yml&title=About%20browser-agent-runtime%3A%20)
