[← All the questions](../README.md)

<h1><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="../assets/page-without-the-model-dark-narrow.svg"><source media="(max-width: 640px)" srcset="../assets/page-without-the-model-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="../assets/page-without-the-model-dark-wide.svg"><img src="../assets/page-without-the-model-light-wide.svg" width="100%" align="top" alt="What is left when you take the model away? The task for tomorrow is still made. The summary is not, and it says why."></picture></h1>

Models change their price, their behaviour and their availability on somebody else’s schedule. A product that is mostly its model changes with them. There is a simple way to find out how much of a product is its own: turn the model off, and look at what still works.

> **The principle.** A model is a component. Records, rules and permissions have to outlive it.

## What was tried

- **Run the product with no model at all.** A personal assistant falls back to rules, and a telephone assistant to a script. ([personalOS](https://github.com/rkendel1/personalOS/blob/ed532f4d5d944548b20548192f910a1c6e5cc0ee/tests/turn.test.ts#L141-L163), [voice-agent](https://github.com/rkendel1/voice-agent/blob/f66f31afe44572ff823602163746aca5442df0a6/tests/model.test.ts#L100-L115))
- **Change the model while the program runs.** The program asks for a name, and what the name points to can change. ([resolver](../evidence/provider.md))
- **Measure what a change costs.** One task, four models, the same check for all of them. ([xls-intel](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/docs/INFERENCE-COST-FOLLOWUP.md#L15-L34))
- **Do the opposite.** An assistant inside Office documents has no second way: if its model fails, the task fails. ([ai-office](https://github.com/rkendel1/ai-office/blob/ba4d34475da2bf4de41d3c63fcc2b636547d8f58/README.md#L5))

## What failed, or changed the answer

**A cheaper model was recommended, and then it was not.** In [the first comparison](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/docs/INFERENCE-COST.md#L11-L16), the wording of a cheaper model was refused more often, for less than half of the price. [That looked like a fair trade.](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/docs/INFERENCE-COST.md#L43-L46) Most of the refusals turned out to be the check’s own fault, and it was corrected.

Then both models ran again. Every accepted sentence about the decisions that need the owner was read, with the names of the models hidden. Eight of them had changed the meaning: six from the cheaper model, two from the other. [The recommendation was withdrawn](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/docs/INFERENCE-COST-FOLLOWUP.md#L98-L141). Passing the check had not been the same as meaning the same.

<sub>The reader was the AI assistant that had written the check, and not a person. It comes from the same company as the model that was kept. The spreadsheets were made up, and all six sentences came from one of five runs.</sub>

## What exists today

**Public implementation.** The real code. You can open it.

- **Tested.** With no model, `Remind me to follow up with John tomorrow at 10am` still becomes a task for the right day. [personalOS](https://github.com/rkendel1/personalOS/blob/ed532f4d5d944548b20548192f910a1c6e5cc0ee/tests/turn.test.ts#L141-L163)<br><sub>Does not show: how much of ordinary language the rules understand. They cover a fixed set of requests.</sub>
- **Tested.** With no model, a request to summarize a page ends as `failed`, with the reason `NO_MODEL`. [personalOS](https://github.com/rkendel1/personalOS/blob/ed532f4d5d944548b20548192f910a1c6e5cc0ee/tests/continuity.test.ts#L229-L237)<br><sub>Does not show: a replacement. The summary is simply gone.</sub>
- **Tested.** A running client follows a change of provider, model and key, and is never restarted. [The experiment](../evidence/provider.md)<br><sub>Does not show: that the new model answers as well as the old one. No provider is called.</sub>
- **Observed.** One task, four models: the check accepted 97%, 93%, 55% and 17% of the wordings that matter most. [xls-intel](https://github.com/rkendel1/xls-intel/blob/caf82003154f7440d1b309be9747ac960f175348/docs/INFERENCE-COST-FOLLOWUP.md#L15-L34)<br><sub>Does not show: that anybody understood one better than another.</sub>
- **Implemented.** Tasks and memories are meant to be there after two changes of model. A script asks for exactly that. [personalOS](https://github.com/rkendel1/personalOS/blob/ed532f4d5d944548b20548192f910a1c6e5cc0ee/e2e/model.mjs#L80-L91)<br><sub>Does not show: a recorded run. None was found. And both models in the script are stand-ins.</sub>

<sub>[What these words mean](../evidence/check.md#what-the-words-mean). As far as is known, nobody outside has reproduced any of it.</sub>

## What stays private

**Private implementation.** FeltKit lets a running application move to another model without a restart, and every decision keeps a record of which model made it. In Org EVE, the rules about who may do what are ordinary code, so changing the model changes no permission.

<sub>This is a description, and not evidence. You cannot check it here. [Why, and what is public about it](../evidence/private.md)</sub>

## Still open

- What the version without a model is worth to somebody. It was tested for being right. Nobody measured whether people would go on using it.
- Whether the meaning survives a change of model. A check that only looks at words cannot say so. [Every check on a model’s wording](../questions/what-stays-fixed.md) ends at this point.
- **Aspiration.** One product that has lived through several generations of models, with its history intact.

## Where it meets the others

🟢 **Capability over coupling.** A running program follows a name to its next model.<br>→ [If every part has been replaced, is it still the same software?](still-the-same.md) Shared work gets a new address and keeps its name.

🔵 **Products outlive models.** With the model switched off, the task for tomorrow is still made.<br>→ [Can a better runtime make the model matter less?](a-better-runtime.md) In about 260 runs, nothing built around a weak model was shown to make it finish more.

---

**[Say where this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=What%20is%20left%20when%20you%20take%20the%20model%20away%3F)** · [All five lines](../README.md#where-the-questions-meet)
