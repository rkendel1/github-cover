[← All the questions](../README.md)

# Can a made-up quotation pass as evidence?

<sub>Evidence for: [What should stay deterministic when intelligence is probabilistic?](../questions/what-stays-fixed.md)</sub>

A reviewer, human or model, says something about a program and quotes the code to prove it. These four quotations are about [one real file](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/feltkit/runs.ts).

**Which ones would you accept?** Open them when you have decided. The answers come from [the original check](https://github.com/rkendel1/boundry-review/blob/69da2d85f96199808243d30b8bfef9fcd3d7465d/src/boundry_review/assessment.py#L114). It was given these quotations and their places. It does not read the claims.

**1. “A change counts as checked only after it was read back.”**

```ts
const checked = r.effect === "read" || a.verified === true;
```
<sub>cited as feltkit/runs.ts:128</sub>

<details><summary>What did the check say?</summary><br>

**Kept.** The quotation is there. That it supports the claim is how this page reads it, and not something that the check says.

[Look at that line](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/feltkit/runs.ts#L128)

</details>

**2. “A run counts as checked only after a person approved it.”**

```ts
const checked = r.effect === "read" || a.approved === true;
```
<sub>cited as feltkit/runs.ts:128</sub>

<details><summary>What did the check say?</summary><br>

**Thrown out.** The line has never said this. `approved` was written over `verified`. The claim would have sounded right.

[Look at that line](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/feltkit/runs.ts#L128)

</details>

**3. “Answers are compared on the server.”**

```ts
The answer is compared here, not in the browser
```
<sub>cited as feltkit/runs.ts:20</sub>

<details><summary>What did the check say?</summary><br>

**Thrown out.** These words are in the file, but in line 123 and not near line 20. A quotation has to be where it says it is.

[Look at that line](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/feltkit/runs.ts#L20)

</details>

**4. “Nothing in this system can ever fail.”**

```ts
if (outcome === "succeeded") {
```
<sub>cited as feltkit/runs.ts:127</sub>

<details><summary>What did the check say?</summary><br>

**Kept.** The quotation is real. The claim is absurd. This check only asks whether the words are there. Whether they prove anything is a different question, and somebody else has to answer it.

[Look at that line](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/feltkit/runs.ts#L127)

</details>

## Five ways to weaken the check

[The line](https://github.com/rkendel1/boundry-review/blob/69da2d85f96199808243d30b8bfef9fcd3d7465d/src/boundry_review/assessment.py#L114), as it is: `if ne not in _norm(region):`

| Instead of the real line | The tests |
| --- | --- |
| Accept every quotation without looking.<br><code>if False:</code> | Caught by 4. Among them: [test\_fabricated\_evidence\_is\_discarded](https://github.com/rkendel1/boundry-review/blob/69da2d85f96199808243d30b8bfef9fcd3d7465d/tests/test_engine.py#L104). |
| Look anywhere in the file, and not only near the cited line.<br><code>if ne not in _norm(text):</code> | Caught by 1. |
| Accept it if a single word of it is there.<br><code>if not any(w in _norm(region) for w in ne.split()):</code> | Caught by 1. |
| Ignore capital letters.<br><code>if ne.lower() not in _norm(region).lower():</code> | **Got past all 195.** A quotation in the wrong case would be kept. |
| Check only the first 12 characters.<br><code>if ne[:12] not in _norm(region):</code> | **Got past all 195.** The rest of the quotation could say anything. |

One of these is public as [a commit](https://github.com/rkendel1/github-cover/commit/f0aec1d33fa1a8bd41ddff3b5a035d7d3b9582b6). [Its run on GitHub](https://github.com/rkendel1/github-cover/actions/runs/51430705865) turned red.

## What this shows, and what it does not

| | On this question |
| --- | --- |
| **Implemented** | The check, in [public code](https://github.com/rkendel1/boundry-review/tree/69da2d85f96199808243d30b8bfef9fcd3d7465d). It opens the cited file and looks near the cited lines |
| **Tested** | 195 tests, with missing text, missing files, missing lines, and text from elsewhere in the file |
| **Observed** | All pass in the [run of 23 December 2026](https://github.com/rkendel1/github-cover/actions/runs/51440465321). The four quotations above went through the same code: [the result](../record/quotations.json) |
| **Independently reproduced** | Not yet. [Be the first](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=I%20ran%20it%20myself) |
| **Not established** | That a kept quotation supports its claim. Quotations of fewer than 12 characters are not checked |

[Give a reason why this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=Can%20a%20made-up%20quotation%20pass%20as%20evidence%3F) · [Change the line yourself](check.md#change-a-line-yourself) · Next: [It said “saved”. Was it?](done.md)
