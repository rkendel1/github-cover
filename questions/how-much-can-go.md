[← All the questions](../README.md)

<h1><picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="../assets/page-how-much-can-go-dark-narrow.svg"><source media="(max-width: 640px)" srcset="../assets/page-how-much-can-go-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="../assets/page-how-much-can-go-dark-wide.svg"><img src="../assets/page-how-much-can-go-light-wide.svg" width="100%" align="top" alt="How much complexity can go before capability goes with it? A set of icons was turned down as unnecessary. There are 32 of them now."></picture></h1>

Every part of a system has to be paid for, learned and repaired by somebody. Taking parts out is an improvement as long as the thing that people came for still works. The difficulty is to notice the one part that mattered, and to notice it early.

> **The principle.** The smallest system that does the whole job is the best one. Most of the work is in the word “whole”.

## What was tried

- **Build the same product twice,** once from ordinary parts and once on a platform, and send both the same orders. ([managed-integrations](https://github.com/rkendel1/managed-integrations/blob/79cc73ab2942dd37f23951a591045afdf73321f7/docs/experiment/REPORT.md#L75-L94))
- **Pack an application into one closed file.** It was refused. ([meetings](https://github.com/rkendel1/meetings/blob/97b7e681b8b5ec07e44d77fc0c801462ce250b6f/docs/bench/appboundry-build-refusal.txt#L1-L10))
- **Give a package’s own machinery back to its host.** ([github-integration](https://github.com/rkendel1/github-integration/blob/7d4832f68a4b2112a4128f194ab473991a016af7/MIGRATION.md#L1-L17))
- **Leave something out,** and write down when to look at it again. ([stack-ui](https://github.com/rkendel1/stack-ui/blob/a5f1283bfa43a7efcec1c51ecdc6f6a4f5d5b624/docs/decisions.md#L95-L102))
- **Take a decision apart.** It has nine reasons. Five of them could all be wrong, and it would still stand. ([The argument](../evidence/decision.md))
- **Replace a model by a rule.** ([The other question](../questions/what-stays-fixed.md))

## What failed, or changed the answer

**The icons.** The first decision was to have no set of icons, and to make do with a few symbols from the font. Each of them stood next to a word that already said it, so [a set would have added files and a license to choose, and nobody could have read more](https://github.com/rkendel1/stack-ui/blob/a5f1283bfa43a7efcec1c51ecdc6f6a4f5d5b624/docs/decisions.md#L95-L102).

Then there were buttons for pause, interrupt and stop. Symbols from a font came out [“too small and inconsistently across fonts”](https://github.com/rkendel1/stack-ui/blob/a5f1283bfa43a7efcec1c51ecdc6f6a4f5d5b624/docs/decisions.md#L436-L439). Then a menu that folds away needed something to show when it is folded. [Now there is a set of 32](https://github.com/rkendel1/stack-ui/blob/a5f1283bfa43a7efcec1c51ecdc6f6a4f5d5b624/docs/decisions.md#L588-L601), as an exception that the owner made to one of the project’s own rules.

Leaving them out was not wrong. The first decision had even named the moment when it would stop being right: “when a component needs an icon with no text beside it”. That is what makes it a good decision, and not only a short one.

## What exists today

**Public implementation.** The real code. You can open it.

- **Observed.** The same burst of 200 orders: 400 seconds in the version built from ordinary parts, 4 seconds in the one on a platform. In that burst, the older one was faster at saying “received”. [managed-integrations](https://github.com/rkendel1/managed-integrations/blob/79cc73ab2942dd37f23951a591045afdf73321f7/docs/experiment/REPORT.md#L75-L94)<br><sub>Does not show: either of them at its best, or with the real order system. That was a simulator. The report puts most of the gap down to one setting, and the newer version does less.</sub>
- **Observed.** A build tool turns an application down, because the result “would behave differently from your application, so nothing was built”. [meetings](https://github.com/rkendel1/meetings/blob/97b7e681b8b5ec07e44d77fc0c801462ce250b6f/docs/bench/appboundry-build-refusal.txt#L1-L10)<br><sub>Does not show: what packing it would have saved.</sub>
- **Implemented.** An integration gave up its own database, its own permissions and its own keys. [github-integration](https://github.com/rkendel1/github-integration/blob/7d4832f68a4b2112a4128f194ab473991a016af7/MIGRATION.md#L1-L17)<br><sub>Does not show: that anybody moved to it. Nothing of the old programming interface was kept, and access without an account was lost.</sub>

<sub>[What these words mean](../evidence/check.md#what-the-words-mean). As far as is known, nobody outside has reproduced any of it.</sub>

## What stays private

**Private implementation.** Moving a private product off a separate database server removed most of its storage dependencies and a server to run. The first replacement was no shorter than the code it replaced.

<sub>This is a description, and not evidence. You cannot check it here. [Why, and what is public about it](../evidence/private.md)</sub>

## Still open

- Whether less code makes the next change cheaper. Nothing public here shows it.
- When a program gets smaller, who has to understand the part that left? [The next question](../questions/before-it-helps.md) is about that person.

## Where it meets the others

🟢 **Capability over coupling.** The same orders went through on two foundations.<br>→ [When you leave with your work, which copy is the real one?](which-copy.md) The work can be taken along. Who had access to it stays behind.

🟡 **Less to understand.** Icons were left out, until a folded menu had no room for words.<br>→ [How much must a person understand before it helps them?](before-it-helps.md) An owner is asked one thing at a time, with no formula in it.

---

**[Say where this is wrong](https://github.com/rkendel1/github-cover/issues/new?template=challenge.yml&question=How%20much%20complexity%20can%20go%20before%20capability%20goes%20with%20it%3F)** · [All five lines](../README.md#where-the-questions-meet)
