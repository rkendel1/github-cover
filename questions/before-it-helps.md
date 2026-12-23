[← All the questions](../README.md)

<h1><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="../assets/page-before-it-helps-dark-narrow.svg"><source media="(max-width: 640px)" srcset="../assets/page-before-it-helps-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="../assets/page-before-it-helps-dark-wide.svg"><img src="../assets/page-before-it-helps-light-wide.svg" width="100%" align="top" alt="How much must a person understand before it helps them? It would have built 25 of 80 spreadsheets. Then it built 4. Then 25, and none of them was wrong."></picture></h1>

Most tools have to be learned before they do anything for you. A tool that guesses seems friendlier. But its guess comes out later, and often through a customer.

> **The principle.** People should have to understand their own work, and nothing else. What the software does not know, it asks, in their words.

## What was tried

- **Turn a spreadsheet into an application, and ask about every calculation that cannot be carried over.** ([xls-intel](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/docs/SUBTOTAL-AND-NAMES.md#L14-L23))
- **Seeing is not knowing.** What a tool has only watched somebody do, it may not do by itself before it was checked. ([bx](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/tests/unit/authority.test.ts#L36-L47))
- **Words that do not claim too much.** An approved reply to a guest is “ready”, and not “sent”. ([tableOS](https://github.com/rkendel1/tableOS/blob/72fc739241eafa73c4355f13321dc814af50927b/tests/operations.test.ts#L31-L40))
- **Test the words.** A test fails when an owner would see a cell address or a formula. ([xls-intel](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/tests/decisions.test.ts#L38-L51))

## What failed, or changed the answer

**25, then 4, then 25.** A tool turns accounting spreadsheets into applications. Of 80 that Microsoft has published as templates, [it would have built 25](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/benchmark/accounting/before.json#L1-L9). Its own checks turned down 14 of those, and at least one of the others was wrong. [802 formulas](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/docs/ACCOUNTING-BENCHMARK.md#L39-L47) were neither calculated nor mentioned.

So it was made to ask whenever it could not account for a calculation. [It built 4.](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/docs/ACCOUNTING-BENCHMARK.md#L13-L16) Then the causes were removed one after the other: 21, and then [25](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/docs/SUBTOTAL-AND-NAMES.md#L14-L23).

It is the same number as in the beginning, and not the same thing. Those 25 it would have tried. These are built, and pass. 22 of them calculate, and all 22 still give the right results when the inputs are changed. The other three only keep records. No formula goes unmentioned. For most of the 80, the honest answer is still no.

## What exists today

**Public implementation.** The real code. You can open it.

- **Observed.** 25 of 80 accounting templates are built, and 31 of 298 others. 33 of these calculate and could be tried with changed inputs. None was wrong. [xls-intel](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/docs/SUBTOTAL-AND-NAMES.md#L14-L23)<br><sub>Does not show: spreadsheets of real customers, or a complete application. [Names and addresses that were typed in are left behind](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/docs/ACCOUNTING-BENCHMARK.md#L18-L20).</sub>
- **Tested.** An owner is asked one question at a time, with no cell address and no formula in it. [xls-intel](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/tests/decisions.test.ts#L38-L51)<br><sub>Does not show: that people understand the words that are left.</sub>
- **Tested.** A result that the application would not calculate stops the work until the owner decides. [xls-intel](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/tests/coverage.test.ts#L24-L36)<br><sub>Does not show: the questions that it never thinks of.</sub>
- **Tested.** An action that was only seen cannot be used. It has to be checked, and then released. [bx](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/tests/unit/authority.test.ts#L36-L47)<br><sub>Does not show: use by anybody outside the project.</sub>
- **Tested.** Every formula of a sample workbook that can be checked is worked out again and compared, to the cent. [The experiment](../evidence/cent.md)<br><sub>Does not show: other workbooks.</sub>

<sub>[What these words mean](../evidence/check.md#what-the-words-mean). As far as is known, nobody outside has reproduced any of it.</sub>

## What stays private

Nothing private is needed for this answer. All of it is linked above.

## Still open

- [No owner has been asked yet.](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/docs/OWNER-INTERVIEW.md#L47-L50) Everything above was judged by its makers.
- A careful person would ask 43 questions about the test workbooks. [The tool raises about five of them.](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/docs/OWNER-INTERVIEW.md#L62-L66)
- How many times may a tool say no before somebody gives up on it? That was not measured. [A plain rule](../questions/what-stays-fixed.md) at least made it ask less often.

## Where it meets the others

🟣 **Unknown is an answer.** A calculation that cannot be carried over becomes a question.<br>→ [What counts as done when it is a parcel, or a phone call?](beyond-the-screen.md) Half a coastline is reported, and not completed.

🟡 **Less to understand.** An owner is asked one thing at a time, with no formula in it.<br>→ [What should stay deterministic when intelligence is probabilistic?](what-stays-fixed.md) A model needed 61 questions for a spreadsheet, and a rule 35.

---

**[Say where this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=How%20much%20must%20a%20person%20understand%20before%20it%20helps%20them%3F)** · [All five lines](../README.md#where-the-questions-meet)
