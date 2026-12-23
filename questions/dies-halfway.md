[← All the questions](../README.md)

<h1><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="../assets/page-dies-halfway-dark-narrow.svg"><source media="(max-width: 640px)" srcset="../assets/page-dies-halfway-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="../assets/page-dies-halfway-dark-wide.svg"><img src="../assets/page-dies-halfway-light-wide.svg" width="100%" align="top" alt="If it dies halfway, what may the next one assume? Killed at eleven moments. Never two invoices. Four times, the answer was “uncertain”."></picture></h1>

Every program stops one day in the middle of something. The next one finds half a note and has to decide. Do it again? Then a customer may pay twice. Assume that it was done? Then perhaps nobody did it.

> **The principle.** What has to survive must be written down before it is needed. What nobody saw is called unknown, and not guessed.

## What was tried

- **Kill it at eleven chosen moments** around one invoice, and see what the next one does. ([appworks](https://github.com/rkendel1/appworks/blob/caaee6052e919a3d576ee13fdf345bd0a60028b9/packages/recipe-runtime/test/conformance.test.ts#L31-L85))
- **Separate the one that decides from the ones that work,** so that the first can die alone. ([compute](https://github.com/rkendel1/compute/blob/b8607ae40561183a2e4a985916bb621b6d31d1c7/crates/compute-cli/tests/recovery.rs#L295-L412))
- **Stop a phone app’s database at every step** that it takes on the disk. ([become](https://github.com/rkendel1/become/blob/fa8102d7ab8d739540bfac53c30049c20611aefd/tests/phone-feltdb.test.ts#L134-L154))
- **Kill a program that moves coins** from one jar to another, and count the coins. ([The experiment](../evidence/crash.md))

## What failed, or changed the answer

**Recovery meant starting again quickly, for one day.** On 24 September, a project proved that a killed controller is replaced and [its services are started again](https://github.com/rkendel1/compute/commit/1c9d09c34ecdd04977f8390a8cef776d4d11bfc0), with nothing running twice. That was the goal, and it worked.

It also meant that every restart of the controller took the applications down for seconds. The next day, [they were given to a small process that outlives it](https://github.com/rkendel1/compute/commit/8daf442dda37e1d1f2531f0782cd7005b02663cf). Now the controller can die, and they do not notice: [none of 398 requests failed](https://github.com/rkendel1/compute/blob/b8607ae40561183a2e4a985916bb621b6d31d1c7/docs/hardening-audit.md#L40-L50). The best recovery was the one that is not needed.

**And one answer looks wrong at first.** A worker writes down what it is about to do, and is killed before it does it. The test can see that no invoice exists. The program still ends as “uncertain”, because [“an intent record is not proof of dispatch”](https://github.com/rkendel1/appworks/blob/caaee6052e919a3d576ee13fdf345bd0a60028b9/packages/recipe-runtime/test/conformance.test.ts#L111-L118). The test knows more than the program. The program does not pretend.

## What exists today

**Public implementation.** The real code. You can open it.

- **Tested.** Killed at eleven moments around one invoice. There are never two, and in four cases the answer is “uncertain”. [appworks](https://github.com/rkendel1/appworks/blob/caaee6052e919a3d576ee13fdf345bd0a60028b9/packages/recipe-runtime/test/conformance.test.ts#L31-L85)<br><sub>Does not show: a real accounting service. The ledger is a file made for the test.</sub>
- **Tested.** The controller is killed and comes back. The application answers all the time, in the same process. [compute](https://github.com/rkendel1/compute/blob/b8607ae40561183a2e4a985916bb621b6d31d1c7/crates/compute-cli/tests/recovery.rs#L295-L412), [recorded](https://github.com/rkendel1/compute/blob/b8607ae40561183a2e4a985916bb621b6d31d1c7/docs/hardening-audit.md#L40-L50)<br><sub>Does not show: losing the machine. All of it ran on [one computer](https://github.com/rkendel1/compute/blob/b8607ae40561183a2e4a985916bb621b6d31d1c7/docs/hardening-audit.md#L19-L23).</sub>
- **Tested.** A job ends while nobody is in charge. It is written down once, afterwards. [compute](https://github.com/rkendel1/compute/blob/b8607ae40561183a2e4a985916bb621b6d31d1c7/crates/compute-cli/tests/recovery.rs#L556-L636)<br><sub>Does not show: losing the process that remembers it.</sub>
- **Tested.** The database of a phone app is stopped at each step while it tidies its file. It loses nothing that was confirmed. [become](https://github.com/rkendel1/become/blob/fa8102d7ab8d739540bfac53c30049c20611aefd/tests/phone-feltdb.test.ts#L134-L154)<br><sub>Does not show: a phone. The test runs on a computer, with a stand-in for the phone’s files. [Nothing has run on a real iPhone yet](https://github.com/rkendel1/become/blob/fa8102d7ab8d739540bfac53c30049c20611aefd/docs/backlog.md#L638).</sub>

**Public reproduction.** Written for these pages. It is not the original, and proves nothing about it.

- **Tested.** A program moves coins and is killed twenty times. Every move that it reported is there, and no coin is lost. [The experiment](../evidence/crash.md)<br><sub>Does not show: a power cut.</sub>

<sub>[What these words mean](../evidence/check.md#what-the-words-mean). As far as is known, nobody outside has reproduced any of it.</sub>

## What stays private

**Private implementation.** An AppBoundry experiment started an application only when a request arrived and kept nothing running in between. No action was repeated, but it is an experiment, not a supported mode. FeltDB cuts its own log at every possible byte to check what a crash can leave behind, and does not claim to survive a power cut.

<sub>This is a description, and not evidence. You cannot check it here. [Why, and what is public about it](../evidence/private.md)</sub>

## Still open

- What should a person do with an honest “uncertain”? [Somebody has to go and look](../questions/who-looks.md), and that person can be wrong, too.
- Losing the power, or the whole machine, in the middle of a write.
- **Aspiration.** Software that does not have to keep running: started when somebody needs it, and gone afterwards.

## Where it meets the others

🟠 **Reality before representation.** A note is not the deed.<br>→ [When you leave with your work, which copy is the real one?](which-copy.md) The same name is not the same copy.

🟣 **Unknown is an answer.** Four of eleven crashes end as “uncertain”.<br>→ [How much must a person understand before it helps them?](before-it-helps.md) A calculation that cannot be carried over becomes a question.

---

**[Say where this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=If%20it%20dies%20halfway%2C%20what%20may%20the%20next%20one%20assume%3F)** · [All five lines](../README.md#where-the-questions-meet)
