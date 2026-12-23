<a href="#cross-examine-me"><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="assets/opening-dark-narrow.svg"><source media="(max-width: 640px)" srcset="assets/opening-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/opening-dark-wide.svg"><img src="assets/opening-light-wide.svg" width="100%" alt="Software was never the destination. Making capability accessible is. Below: a contribution graph with 8,312 contributions. The view falls through one day, 21 December 2026, into a commit that a coding agent made that day with 10,405 new lines, and stops at one line: case &quot;+&quot;: return a + b;"></picture></a>

<sub>The same way down, on foot: [the year](https://github.com/rkendel1) → [the day](https://github.com/rkendel1?tab=overview&from=2026-12-21&to=2026-12-21) → [the commit](https://github.com/rkendel1/xls-intel/commit/092f429456f18c721141f1f4b015f308cd1974f9) → [the line](https://github.com/rkendel1/xls-intel/blob/092f429456f18c721141f1f4b015f308cd1974f9/engine/calc.ts#L429)</sub>

I'm Randy Kendel. I founded [Boundry](https://boundry.company), and I build systems that turn intent into working software.

Most of that software is private, so this page is built from what anyone can check: public code, the tests that guard it, and 35 small changes to that code, each run against those tests. 13 of them got past.

## Cross-examine me.

This is the line. It adds two numbers in [a spreadsheet engine](https://github.com/rkendel1/xls-intel), and [19 tests](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/tests/engine.test.ts) guard it.

```ts
case "+": return a + b;
```

Here are five changes to it. **Which ones got past all 19 tests?** Decide first, then open them.

<details><summary><code>return a + b + 0.01;</code></summary><br>

**Caught by 4 of 19.** Cell K2 of the sample workbook holds 375.73. With this line it comes to 375.75, and 13 of the 106 formulas no longer match.

</details>
<details><summary><code>return Math.trunc(a + b);</code></summary><br>

**Caught by 2 of 19.** 13 of the 106 formulas in the sample workbook lost their cents.

</details>
<details><summary><code>return b + a;</code></summary><br>

**Got past all 19.** And it should: it is not wrong. Both orders give the same number.

</details>
<details><summary><code>return a + b &gt; 1e6 ? 0 : a + b;</code></summary><br>

**Got past all 19.** The largest number in the sample workbook is 3,701.93, so a million never comes up there.

</details>
<details><summary><code>return Math.round((a + b) * 100) / 100;</code></summary><br>

**Got past all 19.** Nothing in these tests depends on less than a cent, so they cannot tell.

</details>

A change that gets past shows where the evidence ends. [See all 106 formulas →](questions/cent.md)

## Eight questions

<sub>🟩 a change that the tests noticed &nbsp; 🟧 a change that got past them</sub>

<a href="questions/cent.md"><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="assets/ask-cent-dark-narrow.svg"><source media="(max-width: 640px)" srcset="assets/ask-cent-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/ask-cent-dark-wide.svg"><img src="assets/ask-cent-light-wide.svg" width="100%" alt="Would anyone notice one wrong cent? 2 changes noticed, 3 got past."></picture></a><a href="questions/quotation.md"><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="assets/ask-quotation-dark-narrow.svg"><source media="(max-width: 640px)" srcset="assets/ask-quotation-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/ask-quotation-dark-wide.svg"><img src="assets/ask-quotation-light-wide.svg" width="100%" alt="Can a made-up quotation pass as evidence? 3 changes noticed, 2 got past."></picture></a><a href="questions/done.md"><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="assets/ask-done-dark-narrow.svg"><source media="(max-width: 640px)" srcset="assets/ask-done-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/ask-done-dark-wide.svg"><img src="assets/ask-done-light-wide.svg" width="100%" alt="It said “saved”. Was it? 3 changes noticed, 1 got past."></picture></a><a href="questions/unsure.md"><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="assets/ask-unsure-dark-narrow.svg"><source media="(max-width: 640px)" srcset="assets/ask-unsure-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/ask-unsure-dark-wide.svg"><img src="assets/ask-unsure-light-wide.svg" width="100%" alt="51% of what? 2 changes noticed, 2 got past."></picture></a><a href="questions/provider.md"><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="assets/ask-provider-dark-narrow.svg"><source media="(max-width: 640px)" srcset="assets/ask-provider-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/ask-provider-dark-wide.svg"><img src="assets/ask-provider-light-wide.svg" width="100%" alt="Can an application change its AI provider without restarting? 2 changes noticed, 2 got past."></picture></a><a href="questions/identity.md"><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="assets/ask-identity-dark-narrow.svg"><source media="(max-width: 640px)" srcset="assets/ask-identity-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/ask-identity-dark-wide.svg"><img src="assets/ask-identity-light-wide.svg" width="100%" alt="Can software move without losing its identity? 3 changes noticed, 1 got past. 3 changes noticed, 1 got past."></picture></a><a href="questions/parts.md"><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="assets/ask-parts-dark-narrow.svg"><source media="(max-width: 640px)" srcset="assets/ask-parts-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/ask-parts-dark-wide.svg"><img src="assets/ask-parts-light-wide.svg" width="100%" alt="What still works when you take something away? 4 changes noticed, 1 got past."></picture></a><a href="questions/decision.md"><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="assets/ask-decision-dark-narrow.svg"><source media="(max-width: 640px)" srcset="assets/ask-decision-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="assets/ask-decision-dark-wide.svg"><img src="assets/ask-decision-light-wide.svg" width="100%" alt="Which reason could be wrong without changing the decision? An argument, not a test"></picture></a>

## What you can't check here

FeltDB, AppPort, AuthBoundry, AppBoundry, FeltKit, Org EVE and Intent are private. A description of them is not evidence. [What is public about each, what is rebuilt in the open, and what is only described →](questions/private.md)

## Still open

- Nobody outside has repeated these runs.
- Every experiment uses fixed inputs. None of them measures real use.
- No public run shows a person, an agent and a permission that is refused, all together.

## Your move

- **[Get a wrong line past](questions/check.md#change-a-line-yourself).** Fork this repository, change one line with GitHub's pencil, and the original tests run on your fork.
- **[Say where this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml).** It becomes a public issue.
- **[Run one again](https://github.com/rkendel1/github-cover/issues/new?template=run.yml).** Open an issue, and the result is posted in it.
- **[Or only look](questions/check.md#what-you-can-see-without-an-account).** All code, tests, changes and results open without an account.
