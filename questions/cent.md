[← All questions](../README.md#cross-examine-me)

# Would anyone notice one wrong cent?

A workbook runs part of a business. When software replaces it, every number has to survive. One line of the new engine handles every plus sign in a formula.

<picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="../assets/cent-dark-narrow.svg"><source media="(max-width: 640px)" srcset="../assets/cent-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="../assets/cent-dark-wide.svg"><img src="../assets/cent-light-wide.svg" width="100%" align="top" alt="106 squares, one for each formula that can be checked. 13 in column K of the sheet Orders changed when a cent was added to every plus."></picture>

That is what happens with `+ 0.01` in that line. 13 of 106 formulas come out wrong, and 4 of the 19 tests fail.

## Find the wrong number yourself

**[Open the 106 formulas](../record/cells.csv)** and type `changed` into GitHub's search box above the table.

Take K2. The workbook has 375.73, and the engine gets 375.73 as well. Its formula is `H2+I2+J2`. That is two plus signs, so the extra cent counts twice, and the result is 375.75.

## Five changes to one line

[The line](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/engine/calc.ts#L675), as it is: `case "+": return a + b;`

| Instead of the real line | The tests |
| --- | --- |
| Add a cent to every +.<br><code>case "+": return a + b + 0.01;</code> | Caught by 4. Among them: [inspection is complete, deterministic, and recomputes every non-volatile formula to the cached value](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/tests/engine.test.ts#L19). |
| Drop the cents.<br><code>case "+": return Math.trunc(a + b);</code> | Caught by 2. |
| Add them the other way round.<br><code>case "+": return b + a;</code> | **Got past all 19.** It is not wrong. Both orders give the same number. |
| Forget every sum above a million.<br><code>case "+": return a + b &gt; 1e6 ? 0 : a + b;</code> | **Got past all 19.** No plus in these tests comes near a million. The largest result is 1,704.94. |
| Round every sum to a whole cent.<br><code>case "+": return Math.round((a + b) * 100) / 100;</code> | **Got past all 19.** No plus in these tests gives anything finer than a cent. |

One of these is public as [a commit](https://github.com/rkendel1/github-cover/commit/21550cc8346751dbd6b6a9afafad65a9497d0453). [Its run on GitHub](https://github.com/rkendel1/github-cover/actions/runs/51430696225) turned red.

## What this shows, and what it does not

| | On this question |
| --- | --- |
| **Implemented** | The engine, in [public code](https://github.com/rkendel1/xls-intel/tree/caf82003154f7440d1b309be9747ac960f175348/engine). No model is involved |
| **Tested** | 19 tests. 106 formulas of one sample workbook, against the values that LibreOffice had saved in it |
| **Observed** | All 19 pass, and 106 of 106 formulas match, in the [run of 23 December 2026](https://github.com/rkendel1/github-cover/actions/runs/51427647451) |
| **Independently reproduced** | Not yet. [Be the first](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=I%20ran%20it%20myself) |
| **Not established** | That other workbooks work. 14 more formulas depend on today's date and are left out. In this comparison each formula starts from the saved values of the cells that it reads, so a chain of errors would not show. One of the 19 tests does follow such chains. The repository has more tests than these 19, and they were not run here |

[Give a reason why this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=Would%20anyone%20notice%20one%20wrong%20cent%3F) · [Change the line yourself](check.md#change-a-line-yourself) · Next: [Can a made-up quotation pass as evidence?](quotation.md)
