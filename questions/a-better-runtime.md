[← All the questions](../README.md)

<h1><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="../assets/page-a-better-runtime-dark-narrow.svg"><source media="(max-width: 640px)" srcset="../assets/page-a-better-runtime-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="../assets/page-a-better-runtime-dark-wide.svg"><img src="../assets/page-a-better-runtime-light-wide.svg" width="100%" align="top" alt="Can a better runtime make the model matter less? Two weak models, about 260 runs. No part of the runtime was shown to make them finish more."></picture></h1>

A small model is cheap, private and always there. It is also weaker. Perhaps the software around it can make up for that, with better context, a memory, shorter instructions and recorded ways of working. Two of the projects here were built on that hope.

> **The principle.** Move everything into the runtime that does not need a model. What then still fails shows what the model is for.

## What was tried

- **Add one part at a time, and count.** Hard tasks in six small repositories that were written for the test, with checks that the agent never sees. ([stack-agent](https://github.com/rkendel1/stack-agent/blob/c066006ef45857b508bf2c91c2f7e7751b50ad2b/docs/product/hard-task-bakeoff.md#L14-L36))
- **Ask an easier question.** Not “which of these is the total?”, but “is this the total?”, for each of them. ([lomi](https://github.com/rkendel1/lomi/blob/cb1335c650cf6b9b2493877f8f028b769f7148da/docs/sessions/session-03.md#L16-L39))
- **Suspect the request, and not the model.** ([stack-agent](https://github.com/rkendel1/stack-agent/blob/c066006ef45857b508bf2c91c2f7e7751b50ad2b/docs/product/small-model-reliability/README.md#L46-L53))

## What failed, or changed the answer

**The bet was lost.** One weak model finished the work in 23 of 59 runs with the plain runtime, and in 17 of 59 when it was given carefully chosen context. The other one gained nothing that stands out from chance, and the shorter instructions broke it. A strong model finished [all 17 of its runs](https://github.com/rkendel1/stack-agent/blob/c066006ef45857b508bf2c91c2f7e7751b50ad2b/docs/product/hard-task-bakeoff.md#L296-L299) on the same tasks. [The report](https://github.com/rkendel1/stack-agent/blob/c066006ef45857b508bf2c91c2f7e7751b50ad2b/docs/product/hard-task-bakeoff.md#L14-L36) says: “the gap is the model”.

What the runtime did contribute was honesty. No run counted as finished because the model said so, and 19 claims were refused on the spot. Its value is now described as “safety and honest stopping”, and the plain version is the one that is recommended.

**But some of the weakness was not the model’s.** Another small model had to answer in a fixed form, and never once asked for a tool in 12 trials. The runtime had [sorted the fields of that form by the alphabet](https://github.com/rkendel1/stack-agent/blob/c066006ef45857b508bf2c91c2f7e7751b50ad2b/crates/fx-native-provider/src/openai.rs#L50-L57), so an answer that began in the natural order could no longer ask for anything. In the right order, it used tools 50 times in 12 trials. [It passed three of the twelve, as before](https://github.com/rkendel1/stack-agent/blob/c066006ef45857b508bf2c91c2f7e7751b50ad2b/docs/product/small-model-reliability/README.md#L3-L5): the ones where the right thing was to refuse. It finished none of the others.

And in another project, one small model went from 1 of 16 right answers [to 16 of 16](https://github.com/rkendel1/lomi/blob/cb1335c650cf6b9b2493877f8f028b769f7148da/docs/sessions/session-03.md#L27-L39). It was asked differently, and ordinary code had first taken away candidates that could not be right.

## What exists today

**Public implementation.** The real code. You can open it.

- **Observed.** About 260 runs with two weak models. No part of the runtime was shown to make either of them finish more. [stack-agent](https://github.com/rkendel1/stack-agent/blob/c066006ef45857b508bf2c91c2f7e7751b50ad2b/docs/product/hard-task-bakeoff.md#L208-L222)<br><sub>Does not show: that no runtime could. It is one runtime and one set of tasks. [One of the two was tried with only one part in full](https://github.com/rkendel1/stack-agent/blob/c066006ef45857b508bf2c91c2f7e7751b50ad2b/docs/product/hard-task-bakeoff.md#L142-L146), because the credits ran out.</sub>
- **Observed.** The same small model got 1, 12, 14 and 16 of 16 right, depending on how it was asked and what it could choose from. [lomi](https://github.com/rkendel1/lomi/blob/cb1335c650cf6b9b2493877f8f028b769f7148da/docs/sessions/session-03.md#L27-L39)<br><sub>Does not show: accuracy in general. Four of the instructions were written after looking at the documents.</sub>
- **Tested.** The form for the answer now reaches the model in the order in which it was written. [stack-agent](https://github.com/rkendel1/stack-agent/blob/c066006ef45857b508bf2c91c2f7e7751b50ad2b/crates/fx-native-provider/tests/conformance.rs#L354-L370)<br><sub>Does not show: a better result. The number of passed trials did not move.</sub>
- **Observed.** 38 runs passed the project’s own tests and failed the hidden ones. [stack-agent](https://github.com/rkendel1/stack-agent/blob/c066006ef45857b508bf2c91c2f7e7751b50ad2b/docs/product/hard-task-bakeoff.md#L345-L360)<br><sub>Does not show: that the checks are enough. It shows the opposite.</sub>

<sub>[What these words mean](../evidence/check.md#what-the-words-mean). As far as is known, nobody outside has reproduced any of it.</sub>

## What stays private

Nothing private is needed for this answer. All of it is linked above.

## Still open

- How to tell a weak model from a badly asked one. The experiments above point in opposite directions.
- Whether the result holds with more trials. The report itself asks for them.
- **Aspiration.** A runtime that makes a small model good enough for hard work. So far, it makes a small model honest.

## Where it meets the others

🔵 **Products outlive models.** In about 260 runs, nothing built around a weak model was shown to make it finish more.<br>→ [What should stay deterministic when intelligence is probabilistic?](what-stays-fixed.md) A plain rule beat a model at its own job. In another trial, the rules lost.

🟠 **Reality before representation.** A passed test is not a finished job.<br>→ [If it dies halfway, what may the next one assume?](dies-halfway.md) A note is not the deed.

---

**[Say where this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=Can%20a%20better%20runtime%20make%20the%20model%20matter%20less%3F)** · [All five lines](../README.md#where-the-questions-meet)
