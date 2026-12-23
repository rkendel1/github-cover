[← All the questions](../README.md)

<h1><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="../assets/page-still-say-no-dark-narrow.svg"><source media="(max-width: 640px)" srcset="../assets/page-still-say-no-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="../assets/page-still-say-no-dark-wide.svg"><img src="../assets/page-still-say-no-light-wide.svg" width="100%" align="top" alt="What is the last moment you can still say no? The permission was taken back after the third step. The fourth never happened."></picture></h1>

Permission is usually asked for once, at the beginning. But people change their minds in the middle. They leave the company, or lose the laptop. How far does a thing get that nobody allows any more, and who has measured it?

> **The principle.** A permission is something that can be taken back. A program that remembers an old yes has a memory, and no permission.

## What was tried

- **Ask again before the next action.** ([The experiment](../evidence/revoke.md), [bx](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/tests/e2e/controlled.test.mjs#L167-L175))
- **Ask again before handing over the result.** ([clearline](https://github.com/rkendel1/clearline/blob/f8f685ab0319a128b8aef1a68d0f99cc59ee861f/test/scenarios/t-analytics-end-to-end.test.ts#L59-L83))
- **Give the last moment a name.** Until work is claimed, it can be withdrawn. After that it can only be abandoned, which is something else. ([boundry-maint](https://github.com/rkendel1/boundry-maint/blob/5e080609bc244359c7c8707e9b3a701bb2e08b54/contracts/governance/v1/SPEC.md#L108-L117))
- **Put a limit on not knowing.** Whoever missed the news may be wrong for thirty seconds, or for five minutes more if nobody can be reached. Both can be set. ([resolver](https://github.com/rkendel1/resolver/blob/775d44cd186d048348262b0fee46a80eb54c5fd9/README.md#L78-L84))
- **Measure it with a guest who will not leave.** The test takes away the browser’s own way to hang up, and then times the other side. ([meetings](https://github.com/rkendel1/meetings/blob/97b7e681b8b5ec07e44d77fc0c801462ce250b6f/scripts/e2e-termination.mjs#L44-L48))

## What failed, or changed the answer

**“A pin never changes: cache it without expiry.”** That was a comment in a program, and it was right. Version 3 of a value will always be version 3. So whoever had asked for a fixed version once was never told to ask again.

Then [a review](https://github.com/rkendel1/resolver/blob/775d44cd186d048348262b0fee46a80eb54c5fd9/docs/production-readiness-review.md#L172-L173) asked about a key that had leaked and been revoked. The value of version 3 had not changed. The permission to use it had. Every program that had pinned it would have gone on for ever. [Two tests](https://github.com/rkendel1/resolver/blob/775d44cd186d048348262b0fee46a80eb54c5fd9/packages/server/test/audit.test.ts#L23-L43) failed first, and pass now. The price is one more question every thirty seconds.

**The last moment moved, and it moved earlier.** A written rule used to say that work can be withdrawn until something outside has changed. [Now it ends when the work is claimed](https://github.com/rkendel1/boundry-maint/blob/5e080609bc244359c7c8707e9b3a701bb2e08b54/contracts/governance/v1/SPEC.md#L23), whether or not anything has happened outside.

## What exists today

**Public implementation.** The real code. You can open it.

- **Tested.** A report is ready, and the person who asked for it loses access. It is not delivered, and the next one is refused before it starts. [clearline](https://github.com/rkendel1/clearline/blob/f8f685ab0319a128b8aef1a68d0f99cc59ee861f/test/scenarios/t-analytics-end-to-end.test.ts#L59-L83)<br><sub>Does not show: stopping a query while it runs.</sub>
- **Observed.** Somebody loses access to a call. The other side hangs up within about a quarter of a second, also when that person’s program ignores every request to stop. [meetings](https://github.com/rkendel1/meetings/blob/97b7e681b8b5ec07e44d77fc0c801462ce250b6f/docs/acceptance/meetings-9c3b06e-feltkit-0.3.32.txt#L39-L48)<br><sub>Does not show: [two people who both ignore it](https://github.com/rkendel1/meetings/blob/97b7e681b8b5ec07e44d77fc0c801462ce250b6f/PHASE-3.1-CLOSURE.md#L76-L80). Nothing on the server can end that call. And in this run, signing out somewhere else took too long. A later table says that it was repaired, and has no recording.</sub>
- **Tested.** After work was claimed, nobody can pretend that it did not start. Giving it up takes a person, a reason, and an answer to what is real by now. [boundry-maint](https://github.com/rkendel1/boundry-maint/blob/5e080609bc244359c7c8707e9b3a701bb2e08b54/test/abandon.test.ts#L46-L79)<br><sub>Does not show: stopping it. That is not what it does.</sub>
- **Tested.** A value is revoked through one server. A client of another one stops using it when its time is up. [resolver](https://github.com/rkendel1/resolver/blob/775d44cd186d048348262b0fee46a80eb54c5fd9/packages/server/test/audit.test.ts#L76-L84)<br><sub>Does not show: that this happens at once.</sub>

**Public reproduction.** Written for these pages. It is not the original, and proves nothing about it.

- **Tested.** An agent moves files for somebody. After the third, the permission is taken back. It asks before the fourth, and stops. [The experiment](../evidence/revoke.md)<br><sub>Does not show: real files. They are six names in a list, and the permission server is real. Nor does it show an action that was already on its way. Between the answer and the action there is always a gap, and one of the wrong versions gets through it.</sub>

<sub>[What these words mean](../evidence/check.md#what-the-words-mean). As far as is known, nobody outside has reproduced any of it.</sub>

## What stays private

**Private implementation.** In AppBoundry’s design, recording that a permission was withdrawn and knowing that nothing can act on it any more are two separate states. The word “effective” is reserved for the second.

<sub>This is a description, and not evidence. You cannot check it here. [Why, and what is public about it](../evidence/private.md)</sub>

## Still open

- What to do with work that is on its way. One project refuses to deliver it, one lets nobody withdraw it any more, one stops at the next step. Nobody has shown which is right.
- Thirty seconds, and five minutes, were chosen. Nothing here says that they are the right numbers.

## Where it meets the others

🟠 **Reality before representation.** An old yes is not a permission.<br>→ [Can a better runtime make the model matter less?](a-better-runtime.md) A passed test is not a finished job.

🟣 **Unknown is an answer.** Not having heard the news has a time limit.<br>→ [What should stay deterministic when intelligence is probabilistic?](what-stays-fixed.md) A supplier that is not in the document leaves the field empty.

---

**[Say where this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=What%20is%20the%20last%20moment%20you%20can%20still%20say%20no%3F)** · [All five lines](../README.md#where-the-questions-meet)
