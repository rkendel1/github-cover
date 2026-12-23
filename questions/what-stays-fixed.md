[← All the questions](../README.md)

<h1><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="../assets/page-what-stays-fixed-dark-narrow.svg"><source media="(max-width: 640px)" srcset="../assets/page-what-stays-fixed-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="../assets/page-what-stays-fixed-dark-wide.svg"><img src="../assets/page-what-stays-fixed-light-wide.svg" width="100%" align="top" alt="What should stay deterministic when intelligence is probabilistic? A model cut 151 questions to 61. A plain rule cut them to 35."></picture></h1>

A model can be wrong in a calm and complete sentence. That is no problem while somebody else decides what is true and what is allowed. It becomes one when the same sentence also closes the ticket.

> **The principle.** A model may propose, explain and rephrase. Facts, permissions and the word “finished” stay with code, or with a person.

## What was tried

- **Let it quote, and look for the quotation.** What cannot be found does not count. ([lomi](https://github.com/rkendel1/lomi/blob/cb1335c650cf6b9b2493877f8f028b769f7148da/packages/docops/src/__tests__/docops.test.ts#L129-L140), [the experiment](../evidence/quotation.md))
- **Let it rephrase, and never state.** A new number, name or promise is refused. ([xls-intel](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/tests/interview.test.ts#L71-L93))
- **Let it propose, and let something else say yes.** ([voice-agent](https://github.com/rkendel1/voice-agent/blob/f66f31afe44572ff823602163746aca5442df0a6/tests/model.test.ts#L40-L63))
- **Leave it out.** ([signal](https://github.com/rkendel1/signal/blob/86d44d4a534c47c548e2855004e5b44bd215d56b/README.md#L7))
- **Try the opposite.** Fixed checks against a model’s judgment. The checks lost. ([boundry-review](https://github.com/rkendel1/boundry-review/blob/69da2d85f96199808243d30b8bfef9fcd3d7465d/docs/calibration/pilot-2026-12.md#L24-L46))

## What failed, or changed the answer

**The model was supposed to ask fewer questions.** A tool reads a spreadsheet and asks its owner about everything that it cannot settle: 151 questions. A model got them down to 61. It had to beat a plain rule: one question for each table, record type or sheet, and the critical ones by themselves. [The rule got them down to 35](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/docs/AI-ASSESSMENT.md#L129-L167).

The check on the model’s wording had two surprises as well. It threw out “November has only 30 days”. That is true, and it was right to go: the spreadsheet does not say so. And it let through a false sentence about what the application would do, because there was no number in it. The rule since then: “Anything that states what the system will do must come from the system’s state, not from a model.”

**And once, the rules lost.** In [a trial with six planted faults](https://github.com/rkendel1/boundry-review/blob/69da2d85f96199808243d30b8bfef9fcd3d7465d/docs/calibration/pilot-2026-12.md#L24-L46), the fixed checks missed all six. Two models missed none. So neither side wins everywhere, and it is worth finding out before choosing one.

## What exists today

**Public implementation.** The real code. You can open it.

- **Tested.** A model names a supplier that is not in the document, invents the quotation, and is 99% sure. The field stays empty. [lomi](https://github.com/rkendel1/lomi/blob/cb1335c650cf6b9b2493877f8f028b769f7148da/packages/docops/src/__tests__/docops.test.ts#L129-L140)<br><sub>Does not show: a real quotation that is about something else. And the model is a stand-in.</sub>
- **Observed.** 151 questions, then 61 with a model, or 35 with a rule. [xls-intel](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/docs/AI-ASSESSMENT.md#L129-L167)<br><sub>Does not show: that the 35 are better questions. They were counted.</sub>
- **Observed.** Six planted faults. Fixed checks missed all of them, two models none. [boundry-review](https://github.com/rkendel1/boundry-review/blob/69da2d85f96199808243d30b8bfef9fcd3d7465d/docs/calibration/pilot-2026-12.md#L24-L46)<br><sub>Does not show: how it is with harder ones. This example was easy, and its author wrote the answers.</sub>
- **Observed.** Asked for something that the contract did not allow, a version with no way to say so was counted as a success five times out of five. One that had a way used it five times out of five. [secret-agent](https://github.com/rkendel1/secret-agent/blob/20a451bdfe9fdf242a63ae289118610352bc540d/docs/three-arm-eval.md#L30-L53)<br><sub>Does not show: a rate, or that this was the only difference between them. A third version had no way to say so either, and failed safely.</sub>
- **Tested.** A telephone assistant asks for something that it may not do. It is refused, written down, and nothing is booked. [voice-agent](https://github.com/rkendel1/voice-agent/blob/f66f31afe44572ff823602163746aca5442df0a6/tests/model.test.ts#L40-L63)<br><sub>Does not show: a real model. This one follows a script.</sub>
- **Tested.** One line adds two numbers, and 19 tests guard it. **Three changes to it got past them, and two of those were wrong.** [The experiment](../evidence/cent.md)<br><sub>Does not show: that the tests are enough. It shows where they end.</sub>
- **Tested.** “Yes, 51%” can hide that 82% went to neither yes nor no. The program puts a flag on it. [The experiment](../evidence/unsure.md)<br><sub>Does not show: that such a warning goes along with wrong answers. The numbers were chosen for the test.</sub>

**Public reproduction.** Written for these pages. It is not the original, and proves nothing about it.

- **Tested.** A model may leave a note on an invoice, and may not approve it, whatever the note says. [The application](../evidence/parts.md)<br><sub>Does not show: a real model.</sub>

<sub>[What these words mean](../evidence/check.md#what-the-words-mean). As far as is known, nobody outside has reproduced any of it.</sub>

## What stays private

**Private implementation.** In Org EVE the model can propose a call into an application, but ordinary code decides whether it is allowed, and restricted information is withheld at its source. Its evaluator is tested by planting failures, including a reply that claims an action that never happened.

<sub>This is a description, and not evidence. You cannot check it here. [Why, and what is public about it](../evidence/private.md)</sub>

## Still open

- A sentence can change its meaning without a new number, name or promise. Every check described here can let it through.
- Which work needs a rule, and which needs a model? Each of them lost once. The third possibility is [to have no model at all](../questions/without-the-model.md).
- The tests that decide what “finished” means come from the same project as the work.

## Where it meets the others

🔵 **Products outlive models.** A plain rule beat a model at its own job. In another trial, the rules lost.<br>→ [What is left when you take the model away?](without-the-model.md) With the model switched off, the task for tomorrow is still made.

🟣 **Unknown is an answer.** A supplier that is not in the document leaves the field empty.<br>→ [If it dies halfway, what may the next one assume?](dies-halfway.md) Four of eleven crashes end as “uncertain”.

🟡 **Less to understand.** A model needed 61 questions for a spreadsheet, and a rule 35.<br>→ [How much complexity can go before capability goes with it?](how-much-can-go.md) Icons were left out, until a folded menu had no room for words.

---

**[Say where this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=What%20should%20stay%20deterministic%20when%20intelligence%20is%20probabilistic%3F)** · [All five lines](../README.md#where-the-questions-meet)
