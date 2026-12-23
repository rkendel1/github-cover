[← All the questions](../README.md)

<h1><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="../assets/page-who-looks-dark-narrow.svg"><source media="(max-width: 640px)" srcset="../assets/page-who-looks-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="../assets/page-who-looks-dark-wide.svg"><img src="../assets/page-who-looks-light-wide.svg" width="100%" align="top" alt="When software says “done”, who goes back and looks? A real product answered yes. It had changed nothing."></picture></h1>

A program asks for something and hears “done”. If that is wrong and nobody looks, the customer finds out. If the program gets no answer and simply tries again, the customer may pay twice. The word “done” comes from the one who did the work. That makes it a claim.

> **The principle.** What was wanted, what was allowed, what was tried and what happened are four different things. The last one counts when somebody has looked.

## What was tried

- **Read it back.** After a change, the record is read again where that is possible. If it does not show the change, the work does not count as done. ([bx](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/src/runner.ts#L64-L67))
- **Allow a third answer.** Between done and failed there is `unknown`. Such a change is not sent again before somebody has looked. ([resolver-control](https://github.com/rkendel1/resolver-control/blob/9909a7c907652c50a2c645712fd025e4ba7728db/tests/failures.test.ts#L152-L172))
- **Look before trying again.** The next worker first searches for what the last one may have left behind. ([handoff](https://github.com/rkendel1/handoff/blob/846d931662a42ecab011780b23de54cdba00b489/tests/recovery.test.ts#L29-L63))
- **Test the test.** Plant forty faults, and count how many the tests notice. ([clearline](https://github.com/rkendel1/clearline/blob/f8f685ab0319a128b8aef1a68d0f99cc59ee861f/docs/test-results.md#L82))

## What failed, or changed the answer

**“Done” used to win against the record.** A tool that works inside other people’s web applications read each record again after a change. When the record disagreed, it kept the word “succeeded” and put a note beside it.

Then it was pointed at two products that it had not been built for. One of them, Directus, [answers yes](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/tests/e2e/directus.test.mjs#L38-L42) when it is asked to change a record that does not exist. In [the same commit](https://github.com/rkendel1/bx/commit/571a89af0cd668832b74a83e341f949bf3cf8390), the outcome itself became `unknown`.

<sub>This was a correction while it was being built, on the same day, and not a lesson from years of use.</sub>

**And a test could not hear.** The program that plants the forty faults waited for a certain form of answer. A newer version of Node wrote another one, [so no failure was ever detected](https://github.com/rkendel1/clearline/blob/f8f685ab0319a128b8aef1a68d0f99cc59ee861f/docs/test-results.md#L82). It had been asking a question and not understanding the reply.

## What exists today

**Public implementation.** The real code. You can open it.

- **Tested.** Directus says yes to a change that it did not make. The change ends as `unknown`. [bx](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/tests/e2e/directus.test.mjs#L38-L42)<br><sub>Does not show: that every application can be read back. Where it cannot, or when a deleted record is still there, it still says done, with a note beside it. And the second look comes from the same person’s browser.</sub>
- **Tested.** A change was made and its answer got lost. It is `unknown`, is then found in the history, and was made exactly once. [resolver-control](https://github.com/rkendel1/resolver-control/blob/9909a7c907652c50a2c645712fd025e4ba7728db/tests/failures.test.ts#L152-L172)<br><sub>Does not show: a real failure of a network. The loss is staged.</sub>
- **Tested.** A worker opens a pull request and stops. The next one finds it, and opens no second one. [handoff](https://github.com/rkendel1/handoff/blob/846d931662a42ecab011780b23de54cdba00b489/tests/recovery.test.ts#L29-L63)<br><sub>Does not show: github.com, or a real crash. The test talks to a local stand-in, and its worker simply says nothing more.</sub>
- **Tested.** `Done! I added 'World' to the end.` The document does not have it, so the task is reported as failed. [ai-office](https://github.com/rkendel1/ai-office/blob/ba4d34475da2bf4de41d3c63fcc2b636547d8f58/packages/core/test/acceptance.test.ts#L103-L115)<br><sub>Does not show: Microsoft Word. The document and the model are stand-ins.</sub>
- **Tested.** “Nothing was lost” is refused when nobody looked: an empty list proves nothing. [managed-integrations](https://github.com/rkendel1/managed-integrations/blob/79cc73ab2942dd37f23951a591045afdf73321f7/packages/managed/test/managed.test.ts#L52-L81)<br><sub>Does not show: real traffic.</sub>

**Public reproduction.** Written for these pages. It is not the original, and proves nothing about it.

- **Tested.** A payment ends in silence. The program says that it does not know, asks, and never pays twice. [The experiment](../evidence/done.md)<br><sub>Does not show: a real payment service. No money moves.</sub>

<sub>[What these words mean](../evidence/check.md#what-the-words-mean). As far as is known, nobody outside has reproduced any of it.</sub>

## What stays private

**Private implementation.** AuthBoundry’s error contract gives “refused”, “did not happen” and “may have happened” three different answers, so that a lost reply is not mistaken for a refusal.

<sub>This is a description, and not evidence. You cannot check it here. [Why, and what is public about it](../evidence/private.md)</sub>

## Still open

- Reading a record again tells what it says now. It does not tell who made it so.
- A person can settle an `unknown` wrongly. [One test keeps such a case](https://github.com/rkendel1/stack-agent/blob/c066006ef45857b508bf2c91c2f7e7751b50ad2b/crates/chip-agent-state/tests/stale_worker.rs#L210-L213) as a limit, “not a guarantee”.
- Who checks the check? One of those above could not hear.
- **Aspiration.** One rule for all of this in every product. Today, each project has its own words for it. Several are built on FeltKit, so their `unknown` is one idea used more than once, and not several discoveries.

## Where it meets the others

🟠 **Reality before representation.** An answer is not a change.<br>→ [If every part has been replaced, is it still the same software?](still-the-same.md) A fingerprint is not the product.

🟣 **Unknown is an answer.** A lost reply is written down as “unknown”.<br>→ [What is the last moment you can still say no?](still-say-no.md) Not having heard the news has a time limit.

---

**[Say where this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=When%20software%20says%20%E2%80%9Cdone%E2%80%9D%2C%20who%20goes%20back%20and%20looks%3F)** · [All five lines](../README.md#where-the-questions-meet)
