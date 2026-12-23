// The questions, in the order of the profile, and what was found out about each of them.
//   [text](repository:path#from-to)  a permalink to lines in a public repository, at the commit in COMMITS
//   [text](=page)                    a page in evidence/
//   [text](?question)                another question
// Every statement in `exists` begins with one of the words that evidence/check.md explains, and ends with what it does not show.
export const COMMITS = {
  'ai-office': 'ba4d34475da2bf4de41d3c63fcc2b636547d8f58', appworks: 'caaee6052e919a3d576ee13fdf345bd0a60028b9', become: 'fa8102d7ab8d739540bfac53c30049c20611aefd', 'boundry-maint': '5e080609bc244359c7c8707e9b3a701bb2e08b54', 'boundry-review': '69da2d85f96199808243d30b8bfef9fcd3d7465d', bx: '852ff5a1e7245cac0b1d73322971e348da2362d0', clearline: 'f8f685ab0319a128b8aef1a68d0f99cc59ee861f', cold: 'a22014e3ea9643138da51e07a8c83fea9444ae3a', 'collab-space': '81ce34cd8b52483ce5a3b989a1932e26850341a7', 'color-by-number': '7603ae1a9585c512a14c161c6ce4362348866e9c', compute: 'b8607ae40561183a2e4a985916bb621b6d31d1c7', 'github-integration': '7d4832f68a4b2112a4128f194ab473991a016af7', handoff: '846d931662a42ecab011780b23de54cdba00b489', lomi: 'cb1335c650cf6b9b2493877f8f028b769f7148da', 'managed-integrations': '79cc73ab2942dd37f23951a591045afdf73321f7', meetings: '97b7e681b8b5ec07e44d77fc0c801462ce250b6f', 'pattern-lab': '8d351a0290f80eb7ceeb1362239432bde3900fe6', personalOS: 'ed532f4d5d944548b20548192f910a1c6e5cc0ee', portability: '602cd139354dda877b76a15327089ff84902bdb0', resolver: '775d44cd186d048348262b0fee46a80eb54c5fd9', 'resolver-control': '9909a7c907652c50a2c645712fd025e4ba7728db', 'route-print': '0aa786902cb82dee07d439f633e66a960a735d37', 'secret-agent': '20a451bdfe9fdf242a63ae289118610352bc540d', signal: '86d44d4a534c47c548e2855004e5b44bd215d56b', 'stack-agent': 'c066006ef45857b508bf2c91c2f7e7751b50ad2b', 'stack-ui': 'a5f1283bfa43a7efcec1c51ecdc6f6a4f5d5b624', tableOS: '72fc739241eafa73c4355f13321dc814af50927b', 'voice-agent': 'f66f31afe44572ff823602163746aca5442df0a6', 'xls-intel': 'caf82003154f7440d1b309be9747ac960f175348',
};
export const QUESTIONS = [
  {
    id: 'without-the-model', question: 'What is left when you take the model away?', acts: { how: 'gone', on: [7] },
    finding: 'The task for tomorrow is still made. The summary is not, and it says why.',
    why: 'Models change their price, their behaviour and their availability on somebody else’s schedule. A product that is mostly its model changes with them. There is a simple way to find out how much of a product is its own: turn the model off, and look at what still works.',
    principle: 'A model is a component. Records, rules and permissions have to outlive it.',
    tried: [
      '**Run the product with no model at all.** A personal assistant falls back to rules, and a telephone assistant to a script. ([personalOS](personalOS:tests/turn.test.ts#141-163), [voice-agent](voice-agent:tests/model.test.ts#100-115))',
      '**Change the model while the program runs.** The program asks for a name, and what the name points to can change. ([resolver](=provider))',
      '**Measure what a change costs.** One task, four models, the same check for all of them. ([xls-intel](xls-intel:docs/INFERENCE-COST-FOLLOWUP.md#15-34))',
      '**Do the opposite.** An assistant inside Office documents has no second way: if its model fails, the task fails. ([ai-office](ai-office:README.md#5-5))',
    ],
    changed: `**A cheaper model was recommended, and then it was not.** In [the first comparison](xls-intel:docs/INFERENCE-COST.md#11-16), the wording of a cheaper model was refused more often, for less than half of the price. [That looked like a fair trade.](xls-intel:docs/INFERENCE-COST.md#43-46) Most of the refusals turned out to be the check’s own fault, and it was corrected.

Then both models ran again. Every accepted sentence about the decisions that need the owner was read, with the names of the models hidden. Eight of them had changed the meaning: six from the cheaper model, two from the other. [The recommendation was withdrawn](xls-intel:docs/INFERENCE-COST-FOLLOWUP.md#98-141). Passing the check had not been the same as meaning the same.

<sub>The reader was the AI assistant that had written the check, and not a person. It comes from the same company as the model that was kept. The spreadsheets were made up, and all six sentences came from one of five runs.</sub>`,
    exists: { code: [
      ['Tested', 'With no model, `Remind me to follow up with John tomorrow at 10am` still becomes a task for the right day. [personalOS](personalOS:tests/turn.test.ts#141-163)', 'how much of ordinary language the rules understand. They cover a fixed set of requests'],
      ['Tested', 'With no model, a request to summarize a page ends as `failed`, with the reason `NO_MODEL`. [personalOS](personalOS:tests/continuity.test.ts#229-237)', 'a replacement. The summary is simply gone'],
      ['Tested', 'A running client follows a change of provider, model and key, and is never restarted. [The experiment](=provider)', 'that the new model answers as well as the old one. No provider is called'],
      ['Observed', 'One task, four models: the check accepted 97%, 93%, 55% and 17% of the wordings that matter most. [xls-intel](xls-intel:docs/INFERENCE-COST-FOLLOWUP.md#15-34)', 'that anybody understood one better than another'],
      ['Implemented', 'Tasks and memories are meant to be there after two changes of model. A script asks for exactly that. [personalOS](personalOS:e2e/model.mjs#80-91)', 'a recorded run. None was found. And both models in the script are stand-ins'],
    ] },
    private: 'FeltKit lets a running application move to another model without a restart, and every decision keeps a record of which model made it. In Org EVE, the rules about who may do what are ordinary code, so changing the model changes no permission.',
    open: ['What the version without a model is worth to somebody. It was tested for being right. Nobody measured whether people would go on using it.', 'Whether the meaning survives a change of model. A check that only looks at words cannot say so. [Every check on a model’s wording](?what-stays-fixed) ends at this point.', '**Aspiration.** One product that has lived through several generations of models, with its history intact.'],
  },
  {
    id: 'who-looks', question: 'When software says “done”, who goes back and looks?', acts: { how: 'claim', on: [3] },
    finding: 'A real product answered yes. It had changed nothing.',
    why: 'A program asks for something and hears “done”. If that is wrong and nobody looks, the customer finds out. If the program gets no answer and simply tries again, the customer may pay twice. The word “done” comes from the one who did the work. That makes it a claim.',
    principle: 'What was wanted, what was allowed, what was tried and what happened are four different things. The last one counts when somebody has looked.',
    tried: [
      '**Read it back.** After a change, the record is read again where that is possible. If it does not show the change, the work does not count as done. ([bx](bx:src/runner.ts#64-67))',
      '**Allow a third answer.** Between done and failed there is `unknown`. Such a change is not sent again before somebody has looked. ([resolver-control](resolver-control:tests/failures.test.ts#152-172))',
      '**Look before trying again.** The next worker first searches for what the last one may have left behind. ([handoff](handoff:tests/recovery.test.ts#29-63))',
      '**Test the test.** Plant forty faults, and count how many the tests notice. ([clearline](clearline:docs/test-results.md#82-82))',
    ],
    changed: `**“Done” used to win against the record.** A tool that works inside other people’s web applications read each record again after a change. When the record disagreed, it kept the word “succeeded” and put a note beside it.

Then it was pointed at two products that it had not been built for. One of them, Directus, [answers yes](bx:tests/e2e/directus.test.mjs#38-42) when it is asked to change a record that does not exist. In [the same commit](https://github.com/rkendel1/bx/commit/571a89af0cd668832b74a83e341f949bf3cf8390), the outcome itself became \`unknown\`.

<sub>This was a correction while it was being built, on the same day, and not a lesson from years of use.</sub>

**And a test could not hear.** The program that plants the forty faults waited for a certain form of answer. A newer version of Node wrote another one, [so no failure was ever detected](clearline:docs/test-results.md#82-82). It had been asking a question and not understanding the reply.`,
    exists: { code: [
      ['Tested', 'Directus says yes to a change that it did not make. The change ends as `unknown`. [bx](bx:tests/e2e/directus.test.mjs#38-42)', 'that every application can be read back. Where it cannot, or when a deleted record is still there, it still says done, with a note beside it. And the second look comes from the same person’s browser'],
      ['Tested', 'A change was made and its answer got lost. It is `unknown`, is then found in the history, and was made exactly once. [resolver-control](resolver-control:tests/failures.test.ts#152-172)', 'a real failure of a network. The loss is staged'],
      ['Tested', 'A worker opens a pull request and stops. The next one finds it, and opens no second one. [handoff](handoff:tests/recovery.test.ts#29-63)', 'github.com, or a real crash. The test talks to a local stand-in, and its worker simply says nothing more'],
      ['Tested', "`Done! I added 'World' to the end.` The document does not have it, so the task is reported as failed. [ai-office](ai-office:packages/core/test/acceptance.test.ts#103-115)", 'Microsoft Word. The document and the model are stand-ins'],
      ['Tested', '“Nothing was lost” is refused when nobody looked: an empty list proves nothing. [managed-integrations](managed-integrations:packages/managed/test/managed.test.ts#52-81)', 'real traffic'],
    ], copy: [['Tested', 'A payment ends in silence. The program says that it does not know, asks, and never pays twice. [The experiment](=done)', 'a real payment service. No money moves']] },
    private: 'AuthBoundry’s error contract gives “refused”, “did not happen” and “may have happened” three different answers, so that a lost reply is not mistaken for a refusal.',
    open: ['Reading a record again tells what it says now. It does not tell who made it so.', 'A person can settle an `unknown` wrongly. [One test keeps such a case](stack-agent:crates/chip-agent-state/tests/stale_worker.rs#210-213) as a limit, “not a guarantee”.', 'Who checks the check? One of those above could not hear.', '**Aspiration.** One rule for all of this in every product. Today, each project has its own words for it. Several are built on FeltKit, so their `unknown` is one idea used more than once, and not several discoveries.'],
  },
  {
    id: 'still-the-same', question: 'If every part has been replaced, is it still the same software?', acts: { how: 'swap', on: [], all: true },
    finding: 'In one project, one changed byte makes it another application. In another, it opens the same data.',
    why: 'Servers are replaced. So are databases, addresses, companies and versions. One day nothing of the original is left, and people still call it by its name. Something carries the identity, and it is not the parts. If nobody decides what it is, every replacement is a new beginning for the people who use it.',
    principle: 'A name, a history and the data belong to the software, and not to the place where it runs today.',
    tried: [
      '**Make the bytes the identity.** The same file has the same fingerprint, wherever it is. ([The experiment](=identity))',
      '**Give the work a name with no address in it.** ([collab-space](collab-space:docs/adr/001-identity-independent-of-hosting.md#9-19))',
      '**Replace the machine underneath.** ([compute](compute:crates/compute-environment/tests/computers.rs#3476-3634))',
      '**Build one set of source files for two different hosts,** and stop if anybody makes a copy. ([collab-space](collab-space:scripts/build-artifact.mjs#29-47))',
      '**Name what is needed, and never who provides it.** ([The experiment](=parts))',
    ],
    changed: `**Two projects, two answers.** In September, the identity of an application was [a fingerprint of its bytes and its manifest](portability:crates/app-manifest/src/lib.rs#677-697). That makes it safe to copy: nobody can change it unnoticed. It also means that a corrected spelling mistake is a different application, which by default [looks for its data in another folder](portability:crates/app-runtime/src/lib.rs#912-920).

In December, another project gave [three things three names](collab-space:docs/adr/019-one-product-two-hosts.md#75-83): the package, the installation, and the work inside it. There, a new version with different bytes [opens the same data](collab-space:docs/evidence/artifact/journal.json#771-816), and the old version opens it again afterwards.

Neither project says that the one led to the other. Side by side, they show what a fingerprint is good for. It proves that nobody has changed a file. It does not say whether it is still the same thing to the people who use it.`,
    exists: { code: [
      ['Tested', 'A file is moved to another folder, or swapped for another one. Two projects notice the second, and only the second. [The experiment](=identity)', 'another kind of machine'],
      ['Tested', 'A workspace gets a new address and keeps its name. The old address leads to the new one. [collab-space](collab-space:tests/e2e/http.e2e.mjs#273-295), [recorded](collab-space:docs/evidence/http/domain-change.json#1-24)', 'a real domain. In the test it is a setting'],
      ['Tested', 'A new version opens the old data. A version that does not fit is refused before it starts, and nothing is changed. [collab-space](collab-space:tests/e2e/artifact.e2e.mjs#469-494), [recorded](collab-space:docs/evidence/artifact/journal.json#771-816)', 'data that has to change its shape. The version that was accepted did not need that'],
      ['Tested', 'The computer under an environment is replaced. Name, owner, settings and files stay. [compute](compute:crates/compute-environment/tests/computers.rs#3476-3634)', 'another provider. Both computers come from the same test target'],
      ['Implemented', 'The same source files are built for two hosts. [collab-space](collab-space:scripts/build-artifact.mjs#29-47)', 'the same product on both. [Presence, files, mentions, calls, integrations and AI](collab-space:scripts/build-artifact.mjs#31-32) are left out of the second, and [so is sign-up](collab-space:docs/adr/019-one-product-two-hosts.md#90-97)'],
    ], copy: [['Tested', 'Another store, another payment service: the application does not know their names, and goes on. [The experiment](=parts)', 'that old records move along. They stay in the old store']] },
    private: 'In AppBoundry, applications built by four independent toolchains run through one contract, so the runtime does not need to know what made them. In AppPort experiments, single operations inside two public COBOL sample programs were replaced by new services in other languages, and the programs that called them were not changed. To be accepted, a replacement had to behave like the original, including its oddities. One of the originals stores a balance below zero as a positive number. The new one had to do that too.',
    open: ['Should a replacement repeat the mistakes of the original?', 'What happens when the data itself has to change its shape.', 'If two copies have the same name, which one is meant? [That became a question of its own.](?which-copy)', '**Aspiration.** Replacing a whole framework under a product while people use it. Nothing public here shows that.'],
  },
  {
    id: 'still-say-no', question: 'What is the last moment you can still say no?', acts: { how: 'until', on: [9] },
    finding: 'The permission was taken back after the third step. The fourth never happened.',
    why: 'Permission is usually asked for once, at the beginning. But people change their minds in the middle. They leave the company, or lose the laptop. How far does a thing get that nobody allows any more, and who has measured it?',
    principle: 'A permission is something that can be taken back. A program that remembers an old yes has a memory, and no permission.',
    tried: [
      '**Ask again before the next action.** ([The experiment](=revoke), [bx](bx:tests/e2e/controlled.test.mjs#167-175))',
      '**Ask again before handing over the result.** ([clearline](clearline:test/scenarios/t-analytics-end-to-end.test.ts#59-83))',
      '**Give the last moment a name.** Until work is claimed, it can be withdrawn. After that it can only be abandoned, which is something else. ([boundry-maint](boundry-maint:contracts/governance/v1/SPEC.md#108-117))',
      '**Put a limit on not knowing.** Whoever missed the news may be wrong for thirty seconds, or for five minutes more if nobody can be reached. Both can be set. ([resolver](resolver:README.md#78-84))',
      '**Measure it with a guest who will not leave.** The test takes away the browser’s own way to hang up, and then times the other side. ([meetings](meetings:scripts/e2e-termination.mjs#44-48))',
    ],
    changed: `**“A pin never changes: cache it without expiry.”** That was a comment in a program, and it was right. Version 3 of a value will always be version 3. So whoever had asked for a fixed version once was never told to ask again.

Then [a review](resolver:docs/production-readiness-review.md#172-173) asked about a key that had leaked and been revoked. The value of version 3 had not changed. The permission to use it had. Every program that had pinned it would have gone on for ever. [Two tests](resolver:packages/server/test/audit.test.ts#23-43) failed first, and pass now. The price is one more question every thirty seconds.

**The last moment moved, and it moved earlier.** A written rule used to say that work can be withdrawn until something outside has changed. [Now it ends when the work is claimed](boundry-maint:contracts/governance/v1/SPEC.md#23-23), whether or not anything has happened outside.`,
    exists: { code: [
      ['Tested', 'A report is ready, and the person who asked for it loses access. It is not delivered, and the next one is refused before it starts. [clearline](clearline:test/scenarios/t-analytics-end-to-end.test.ts#59-83)', 'stopping a query while it runs'],
      ['Observed', 'Somebody loses access to a call. The other side hangs up within about a quarter of a second, also when that person’s program ignores every request to stop. [meetings](meetings:docs/acceptance/meetings-9c3b06e-feltkit-0.3.32.txt#39-48)', '[two people who both ignore it](meetings:PHASE-3.1-CLOSURE.md#76-80). Nothing on the server can end that call. And in this run, signing out somewhere else took too long. A later table says that it was repaired, and has no recording'],
      ['Tested', 'After work was claimed, nobody can pretend that it did not start. Giving it up takes a person, a reason, and an answer to what is real by now. [boundry-maint](boundry-maint:test/abandon.test.ts#46-79)', 'stopping it. That is not what it does'],
      ['Tested', 'A value is revoked through one server. A client of another one stops using it when its time is up. [resolver](resolver:packages/server/test/audit.test.ts#76-84)', 'that this happens at once'],
    ], copy: [['Tested', 'An agent moves files for somebody. After the third, the permission is taken back. It asks before the fourth, and stops. [The experiment](=revoke)', 'real files. They are six names in a list, and the permission server is real. Nor does it show an action that was already on its way. Between the answer and the action there is always a gap, and one of the wrong versions gets through it']] },
    private: 'In AppBoundry’s design, recording that a permission was withdrawn and knowing that nothing can act on it any more are two separate states. The word “effective” is reserved for the second.',
    open: ['What to do with work that is on its way. One project refuses to deliver it, one lets nobody withdraw it any more, one stops at the next step. Nobody has shown which is right.', 'Thirty seconds, and five minutes, were chosen. Nothing here says that they are the right numbers.'],
  },
  {
    id: 'a-better-runtime', question: 'Can a better runtime make the model matter less?', acts: { how: 'big', on: [6] },
    finding: 'Two weak models, about 260 runs. No part of the runtime was shown to make them finish more.',
    why: 'A small model is cheap, private and always there. It is also weaker. Perhaps the software around it can make up for that, with better context, a memory, shorter instructions and recorded ways of working. Two of the projects here were built on that hope.',
    principle: 'Move everything into the runtime that does not need a model. What then still fails shows what the model is for.',
    tried: [
      '**Add one part at a time, and count.** Hard tasks in six small repositories that were written for the test, with checks that the agent never sees. ([stack-agent](stack-agent:docs/product/hard-task-bakeoff.md#14-36))',
      '**Ask an easier question.** Not “which of these is the total?”, but “is this the total?”, for each of them. ([lomi](lomi:docs/sessions/session-03.md#16-39))',
      '**Suspect the request, and not the model.** ([stack-agent](stack-agent:docs/product/small-model-reliability/README.md#46-53))',
    ],
    changed: `**The bet was lost.** One weak model finished the work in 23 of 59 runs with the plain runtime, and in 17 of 59 when it was given carefully chosen context. The other one gained nothing that stands out from chance, and the shorter instructions broke it. A strong model finished [all 17 of its runs](stack-agent:docs/product/hard-task-bakeoff.md#296-299) on the same tasks. [The report](stack-agent:docs/product/hard-task-bakeoff.md#14-36) says: “the gap is the model”.

What the runtime did contribute was honesty. No run counted as finished because the model said so, and 19 claims were refused on the spot. Its value is now described as “safety and honest stopping”, and the plain version is the one that is recommended.

**But some of the weakness was not the model’s.** Another small model had to answer in a fixed form, and never once asked for a tool in 12 trials. The runtime had [sorted the fields of that form by the alphabet](stack-agent:crates/fx-native-provider/src/openai.rs#50-57), so an answer that began in the natural order could no longer ask for anything. In the right order, it used tools 50 times in 12 trials. [It passed three of the twelve, as before](stack-agent:docs/product/small-model-reliability/README.md#3-5): the ones where the right thing was to refuse. It finished none of the others.

And in another project, one small model went from 1 of 16 right answers [to 16 of 16](lomi:docs/sessions/session-03.md#27-39). It was asked differently, and ordinary code had first taken away candidates that could not be right.`,
    exists: { code: [
      ['Observed', 'About 260 runs with two weak models. No part of the runtime was shown to make either of them finish more. [stack-agent](stack-agent:docs/product/hard-task-bakeoff.md#208-222)', 'that no runtime could. It is one runtime and one set of tasks. [One of the two was tried with only one part in full](stack-agent:docs/product/hard-task-bakeoff.md#142-146), because the credits ran out'],
      ['Observed', 'The same small model got 1, 12, 14 and 16 of 16 right, depending on how it was asked and what it could choose from. [lomi](lomi:docs/sessions/session-03.md#27-39)', 'accuracy in general. Four of the instructions were written after looking at the documents'],
      ['Tested', 'The form for the answer now reaches the model in the order in which it was written. [stack-agent](stack-agent:crates/fx-native-provider/tests/conformance.rs#354-370)', 'a better result. The number of passed trials did not move'],
      ['Observed', '38 runs passed the project’s own tests and failed the hidden ones. [stack-agent](stack-agent:docs/product/hard-task-bakeoff.md#345-360)', 'that the checks are enough. It shows the opposite'],
    ] },
    private: null,
    open: ['How to tell a weak model from a badly asked one. The experiments above point in opposite directions.', 'Whether the result holds with more trials. The report itself asks for them.', '**Aspiration.** A runtime that makes a small model good enough for hard work. So far, it makes a small model honest.'],
  },
  {
    id: 'what-stays-fixed', question: 'What should stay deterministic when intelligence is probabilistic?', acts: { how: 'loose', on: [7] },
    finding: 'A model cut 151 questions to 61. A plain rule cut them to 35.',
    why: 'A model can be wrong in a calm and complete sentence. That is no problem while somebody else decides what is true and what is allowed. It becomes one when the same sentence also closes the ticket.',
    principle: 'A model may propose, explain and rephrase. Facts, permissions and the word “finished” stay with code, or with a person.',
    tried: [
      '**Let it quote, and look for the quotation.** What cannot be found does not count. ([lomi](lomi:packages/docops/src/__tests__/docops.test.ts#129-140), [the experiment](=quotation))',
      '**Let it rephrase, and never state.** A new number, name or promise is refused. ([xls-intel](xls-intel:tests/interview.test.ts#71-93))',
      '**Let it propose, and let something else say yes.** ([voice-agent](voice-agent:tests/model.test.ts#40-63))',
      '**Leave it out.** ([signal](signal:README.md#7-7))',
      '**Try the opposite.** Fixed checks against a model’s judgment. The checks lost. ([boundry-review](boundry-review:docs/calibration/pilot-2026-12.md#24-46))',
    ],
    changed: `**The model was supposed to ask fewer questions.** A tool reads a spreadsheet and asks its owner about everything that it cannot settle: 151 questions. A model got them down to 61. It had to beat a plain rule: one question for each table, record type or sheet, and the critical ones by themselves. [The rule got them down to 35](xls-intel:docs/AI-ASSESSMENT.md#129-167).

The check on the model’s wording had two surprises as well. It threw out “November has only 30 days”. That is true, and it was right to go: the spreadsheet does not say so. And it let through a false sentence about what the application would do, because there was no number in it. The rule since then: “Anything that states what the system will do must come from the system’s state, not from a model.”

**And once, the rules lost.** In [a trial with six planted faults](boundry-review:docs/calibration/pilot-2026-12.md#24-46), the fixed checks missed all six. Two models missed none. So neither side wins everywhere, and it is worth finding out before choosing one.`,
    exists: { code: [
      ['Tested', 'A model names a supplier that is not in the document, invents the quotation, and is 99% sure. The field stays empty. [lomi](lomi:packages/docops/src/__tests__/docops.test.ts#129-140)', 'a real quotation that is about something else. And the model is a stand-in'],
      ['Observed', '151 questions, then 61 with a model, or 35 with a rule. [xls-intel](xls-intel:docs/AI-ASSESSMENT.md#129-167)', 'that the 35 are better questions. They were counted'],
      ['Observed', 'Six planted faults. Fixed checks missed all of them, two models none. [boundry-review](boundry-review:docs/calibration/pilot-2026-12.md#24-46)', 'how it is with harder ones. This example was easy, and its author wrote the answers'],
      ['Observed', 'Asked for something that the contract did not allow, a version with no way to say so was counted as a success five times out of five. One that had a way used it five times out of five. [secret-agent](secret-agent:docs/three-arm-eval.md#30-53)', 'a rate, or that this was the only difference between them. A third version had no way to say so either, and failed safely'],
      ['Tested', 'A telephone assistant asks for something that it may not do. It is refused, written down, and nothing is booked. [voice-agent](voice-agent:tests/model.test.ts#40-63)', 'a real model. This one follows a script'],
      ['Tested', 'One line adds two numbers, and 19 tests guard it. **Three changes to it got past them, and two of those were wrong.** [The experiment](=cent)', 'that the tests are enough. It shows where they end'],
      ['Tested', '“Yes, 51%” can hide that 82% went to neither yes nor no. The program puts a flag on it. [The experiment](=unsure)', 'that such a warning goes along with wrong answers. The numbers were chosen for the test'],
    ], copy: [['Tested', 'A model may leave a note on an invoice, and may not approve it, whatever the note says. [The application](=parts)', 'a real model']] },
    private: 'In Org EVE the model can propose a call into an application, but ordinary code decides whether it is allowed, and restricted information is withheld at its source. Its evaluator is tested by planting failures, including a reply that claims an action that never happened.',
    open: ['A sentence can change its meaning without a new number, name or promise. Every check described here can let it through.', 'Which work needs a rule, and which needs a model? Each of them lost once. The third possibility is [to have no model at all](?without-the-model).', 'The tests that decide what “finished” means come from the same project as the work.'],
  },
  {
    id: 'dies-halfway', question: 'If it dies halfway, what may the next one assume?', acts: { how: 'crack', on: [4] },
    finding: 'Killed at eleven moments. Never two invoices. Four times, the answer was “uncertain”.',
    why: 'Every program stops one day in the middle of something. The next one finds half a note and has to decide. Do it again? Then a customer may pay twice. Assume that it was done? Then perhaps nobody did it.',
    principle: 'What has to survive must be written down before it is needed. What nobody saw is called unknown, and not guessed.',
    tried: [
      '**Kill it at eleven chosen moments** around one invoice, and see what the next one does. ([appworks](appworks:packages/recipe-runtime/test/conformance.test.ts#31-85))',
      '**Separate the one that decides from the ones that work,** so that the first can die alone. ([compute](compute:crates/compute-cli/tests/recovery.rs#295-412))',
      '**Stop a phone app’s database at every step** that it takes on the disk. ([become](become:tests/phone-feltdb.test.ts#134-154))',
      '**Kill a program that moves coins** from one jar to another, and count the coins. ([The experiment](=crash))',
    ],
    changed: `**Recovery meant starting again quickly, for one day.** On 24 September, a project proved that a killed controller is replaced and [its services are started again](https://github.com/rkendel1/compute/commit/1c9d09c34ecdd04977f8390a8cef776d4d11bfc0), with nothing running twice. That was the goal, and it worked.

It also meant that every restart of the controller took the applications down for seconds. The next day, [they were given to a small process that outlives it](https://github.com/rkendel1/compute/commit/8daf442dda37e1d1f2531f0782cd7005b02663cf). Now the controller can die, and they do not notice: [none of 398 requests failed](compute:docs/hardening-audit.md#40-50). The best recovery was the one that is not needed.

**And one answer looks wrong at first.** A worker writes down what it is about to do, and is killed before it does it. The test can see that no invoice exists. The program still ends as “uncertain”, because [“an intent record is not proof of dispatch”](appworks:packages/recipe-runtime/test/conformance.test.ts#111-118). The test knows more than the program. The program does not pretend.`,
    exists: { code: [
      ['Tested', 'Killed at eleven moments around one invoice. There are never two, and in four cases the answer is “uncertain”. [appworks](appworks:packages/recipe-runtime/test/conformance.test.ts#31-85)', 'a real accounting service. The ledger is a file made for the test'],
      ['Tested', 'The controller is killed and comes back. The application answers all the time, in the same process. [compute](compute:crates/compute-cli/tests/recovery.rs#295-412), [recorded](compute:docs/hardening-audit.md#40-50)', 'losing the machine. All of it ran on [one computer](compute:docs/hardening-audit.md#19-23)'],
      ['Tested', 'A job ends while nobody is in charge. It is written down once, afterwards. [compute](compute:crates/compute-cli/tests/recovery.rs#556-636)', 'losing the process that remembers it'],
      ['Tested', 'The database of a phone app is stopped at each step while it tidies its file. It loses nothing that was confirmed. [become](become:tests/phone-feltdb.test.ts#134-154)', 'a phone. The test runs on a computer, with a stand-in for the phone’s files. [Nothing has run on a real iPhone yet](become:docs/backlog.md#638-638)'],
    ], copy: [['Tested', 'A program moves coins and is killed twenty times. Every move that it reported is there, and no coin is lost. [The experiment](=crash)', 'a power cut']] },
    private: 'An AppBoundry experiment started an application only when a request arrived and kept nothing running in between. No action was repeated, but it is an experiment, not a supported mode. FeltDB cuts its own log at every possible byte to check what a crash can leave behind, and does not claim to survive a power cut.',
    open: ['What should a person do with an honest “uncertain”? [Somebody has to go and look](?who-looks), and that person can be wrong, too.', 'Losing the power, or the whole machine, in the middle of a write.', '**Aspiration.** Software that does not have to keep running: started when somebody needs it, and gone afterwards.'],
  },
  {
    id: 'how-much-can-go', question: 'How much complexity can go before capability goes with it?', acts: { how: 'thin', on: [], all: true },
    finding: 'A set of icons was turned down as unnecessary. There are 32 of them now.',
    why: 'Every part of a system has to be paid for, learned and repaired by somebody. Taking parts out is an improvement as long as the thing that people came for still works. The difficulty is to notice the one part that mattered, and to notice it early.',
    principle: 'The smallest system that does the whole job is the best one. Most of the work is in the word “whole”.',
    tried: [
      '**Build the same product twice,** once from ordinary parts and once on a platform, and send both the same orders. ([managed-integrations](managed-integrations:docs/experiment/REPORT.md#75-94))',
      '**Pack an application into one closed file.** It was refused. ([meetings](meetings:docs/bench/appboundry-build-refusal.txt#1-10))',
      '**Give a package’s own machinery back to its host.** ([github-integration](github-integration:MIGRATION.md#1-17))',
      '**Leave something out,** and write down when to look at it again. ([stack-ui](stack-ui:docs/decisions.md#95-102))',
      '**Take a decision apart.** It has nine reasons. Five of them could all be wrong, and it would still stand. ([The argument](=decision))',
      '**Replace a model by a rule.** ([The other question](?what-stays-fixed))',
    ],
    changed: `**The icons.** The first decision was to have no set of icons, and to make do with a few symbols from the font. Each of them stood next to a word that already said it, so [a set would have added files and a license to choose, and nobody could have read more](stack-ui:docs/decisions.md#95-102).

Then there were buttons for pause, interrupt and stop. Symbols from a font came out [“too small and inconsistently across fonts”](stack-ui:docs/decisions.md#436-439). Then a menu that folds away needed something to show when it is folded. [Now there is a set of 32](stack-ui:docs/decisions.md#588-601), as an exception that the owner made to one of the project’s own rules.

Leaving them out was not wrong. The first decision had even named the moment when it would stop being right: “when a component needs an icon with no text beside it”. That is what makes it a good decision, and not only a short one.`,
    exists: { code: [
      ['Observed', 'The same burst of 200 orders: 400 seconds in the version built from ordinary parts, 4 seconds in the one on a platform. In that burst, the older one was faster at saying “received”. [managed-integrations](managed-integrations:docs/experiment/REPORT.md#75-94)', 'either of them at its best, or with the real order system. That was a simulator. The report puts most of the gap down to one setting, and the newer version does less'],
      ['Observed', 'A build tool turns an application down, because the result “would behave differently from your application, so nothing was built”. [meetings](meetings:docs/bench/appboundry-build-refusal.txt#1-10)', 'what packing it would have saved'],
      ['Implemented', 'An integration gave up its own database, its own permissions and its own keys. [github-integration](github-integration:MIGRATION.md#1-17)', 'that anybody moved to it. Nothing of the old programming interface was kept, and access without an account was lost'],
    ] },
    private: 'Moving a private product off a separate database server removed most of its storage dependencies and a server to run. The first replacement was no shorter than the code it replaced.',
    open: ['Whether less code makes the next change cheaper. Nothing public here shows it.', 'When a program gets smaller, who has to understand the part that left? [The next question](?before-it-helps) is about that person.'],
  },
  {
    id: 'before-it-helps', question: 'How much must a person understand before it helps them?', acts: { how: 'shrink', on: [5] },
    finding: 'It would have built 25 of 80 spreadsheets. Then it built 4. Then 25, and none of them was wrong.',
    why: 'Most tools have to be learned before they do anything for you. A tool that guesses seems friendlier. But its guess comes out later, and often through a customer.',
    principle: 'People should have to understand their own work, and nothing else. What the software does not know, it asks, in their words.',
    tried: [
      '**Turn a spreadsheet into an application, and ask about every calculation that cannot be carried over.** ([xls-intel](xls-intel:docs/SUBTOTAL-AND-NAMES.md#14-23))',
      '**Seeing is not knowing.** What a tool has only watched somebody do, it may not do by itself before it was checked. ([bx](bx:tests/unit/authority.test.ts#36-47))',
      '**Words that do not claim too much.** An approved reply to a guest is “ready”, and not “sent”. ([tableOS](tableOS:tests/operations.test.ts#31-40))',
      '**Test the words.** A test fails when an owner would see a cell address or a formula. ([xls-intel](xls-intel:tests/decisions.test.ts#38-51))',
    ],
    changed: `**25, then 4, then 25.** A tool turns accounting spreadsheets into applications. Of 80 that Microsoft has published as templates, [it would have built 25](xls-intel:benchmark/accounting/before.json#1-9). Its own checks turned down 14 of those, and at least one of the others was wrong. [802 formulas](xls-intel:docs/ACCOUNTING-BENCHMARK.md#39-47) were neither calculated nor mentioned.

So it was made to ask whenever it could not account for a calculation. [It built 4.](xls-intel:docs/ACCOUNTING-BENCHMARK.md#13-16) Then the causes were removed one after the other: 21, and then [25](xls-intel:docs/SUBTOTAL-AND-NAMES.md#14-23).

It is the same number as in the beginning, and not the same thing. Those 25 it would have tried. These are built, and pass. 22 of them calculate, and all 22 still give the right results when the inputs are changed. The other three only keep records. No formula goes unmentioned. For most of the 80, the honest answer is still no.`,
    exists: { code: [
      ['Observed', '25 of 80 accounting templates are built, and 31 of 298 others. 33 of these calculate and could be tried with changed inputs. None was wrong. [xls-intel](xls-intel:docs/SUBTOTAL-AND-NAMES.md#14-23)', 'spreadsheets of real customers, or a complete application. [Names and addresses that were typed in are left behind](xls-intel:docs/ACCOUNTING-BENCHMARK.md#18-20)'],
      ['Tested', 'An owner is asked one question at a time, with no cell address and no formula in it. [xls-intel](xls-intel:tests/decisions.test.ts#38-51)', 'that people understand the words that are left'],
      ['Tested', 'A result that the application would not calculate stops the work until the owner decides. [xls-intel](xls-intel:tests/coverage.test.ts#24-36)', 'the questions that it never thinks of'],
      ['Tested', 'An action that was only seen cannot be used. It has to be checked, and then released. [bx](bx:tests/unit/authority.test.ts#36-47)', 'use by anybody outside the project'],
      ['Tested', 'Every formula of a sample workbook that can be checked is worked out again and compared, to the cent. [The experiment](=cent)', 'other workbooks'],
    ] },
    private: null,
    open: ['[No owner has been asked yet.](xls-intel:docs/OWNER-INTERVIEW.md#47-50) Everything above was judged by its makers.', 'A careful person would ask 43 questions about the test workbooks. [The tool raises about five of them.](xls-intel:docs/OWNER-INTERVIEW.md#62-66)', 'How many times may a tool say no before somebody gives up on it? That was not measured. [A plain rule](?what-stays-fixed) at least made it ask less often.'],
  },
  {
    id: 'which-copy', question: 'When you leave with your work, which copy is the real one?', acts: { how: 'copy', on: [] },
    finding: 'Both installations call it by the same name. The rest is not settled.',
    why: 'A service that you cannot leave owns your work, whatever the contract says. So the work has to be able to go. But then it exists twice, under the same name, and both copies are right about the past.',
    principle: 'What belongs to a customer can be taken along, and still makes sense somewhere else.',
    tried: [
      '**Move a shared workspace** to an installation that has never heard of the first one. ([collab-space](collab-space:tests/e2e/http.e2e.mjs#297-325))',
      '**Make a backup that ordinary tools can open,** and let one of them be the judge. ([color-by-number](color-by-number:scripts/e2e-backup.mts#133-150))',
      '**Delete it, and do not take the application’s word for it.** The test opens the database files and searches them for the words that it had planted. ([cold](cold:test/data-portability.test.js#195-223))',
    ],
    changed: `**It could run on one runtime. Now it can run on two.** A shared workspace was built so that it could move. Its own records said that one runtime was closed to it: AppBoundry, Boundry’s own runtime, [“is not a supported target yet”](collab-space:docs/adr/006-hosting-storage-domain-replaceable.md#24-26).

Later it was [built for both](collab-space:docs/adr/019-one-product-two-hosts.md#23-54) from the same source files. It cost something. [Live presence, cursors and sign-up](collab-space:docs/adr/019-one-product-two-hosts.md#90-97) exist on only one of the two, and so do [files, mentions, calls and AI](collab-space:scripts/build-artifact.mjs#31-32).

What lets a workspace go from one installation to another is an earlier decision, about names. [The name of a workspace contains no address](collab-space:docs/adr/001-identity-independent-of-hosting.md#9-19). The address is worked out from the name, and not the other way round. And the same decision opened the question on this page.`,
    exists: { code: [
      ['Tested', 'A workspace is taken from one installation to another, which has other accounts and another address. The workspace and the note in it keep their names, and the first installation goes on. [collab-space](collab-space:tests/e2e/http.e2e.mjs#297-325)', 'two machines, or two owners. [Who had access does not come along](collab-space:docs/DEPLOYMENT.md#124-126)'],
      ['Tested', 'Restored from a backup into an empty folder, it holds the same records and history. Old sign-ins are refused. [collab-space](collab-space:tests/e2e/artifact.e2e.mjs#389-409)', 'every record. The test compares a chosen part. It needs AppBoundry, whose source is private'],
      ['Tested', 'A standard ZIP tool finds [no fault in a backup](color-by-number:scripts/e2e-backup.mts#133-150), and gets [the same bytes](color-by-number:tests/backup-format.test.ts#54-61) out of a file from the same writer. (color-by-number)', 'another application that reads it'],
      ['Tested', 'Restoring overwrites nothing, unless somebody confirms it. What has changed since comes back as a second copy. [color-by-number](color-by-number:tests/backup-restore.test.ts#127-146)', 'which of the two to keep. That is up to the person'],
      ['Tested', 'After “erase”, the deleted words are no longer in the files on the disk. [cold](cold:test/data-portability.test.js#195-223)', '[browsers, older copies and backups](cold:docs/data-portability.md#79-88)'],
    ] },
    private: 'A FeltKit backup holds one application’s records, history and unfinished work as readable lines with a checksum. Restoring refuses to overwrite anything, and sign-in sessions are left out on purpose.',
    open: ['Which copy decides after a move, and who says so? [The project names this as open.](collab-space:docs/adr/001-identity-independent-of-hosting.md#25-26)', 'Nothing shows that a customer has ever left with their data.', 'The workspace runs without Boundry’s services. It still needs Boundry’s packages.', '**Aspiration.** To leave with everything, including the permission to act. A copied permission would only be [an old yes](?still-say-no).'],
  },
  {
    id: 'beyond-the-screen', question: 'What counts as done when it is a parcel, or a phone call?', acts: { how: 'out', on: [7, 8, 9, 10, 11, 12] },
    finding: 'The cheaper parcel was the one that would have crossed the ocean.',
    why: 'A wrong number on a screen can be corrected. A wrong poster has been printed, paid for and posted. A wrong phone call has been heard. Software that leaves the screen cannot take things back. So [the last moment to say no](?still-say-no) is before it acts, and it has to know much better what it does not know.',
    principle: 'The result is what arrives, and not what the system believes.',
    tried: [
      '**Ask the printer, and not the manual.** Orders were placed with a print company’s real test service, and then cancelled. ([color-by-number](color-by-number:docs/print-fulfillment/api-test-log.md#49-76))',
      '**Say first that a machine is speaking.** ([voice-agent](voice-agent:tests/functional.test.ts#47-60))',
      '**Draw only what is known.** A coastline that ends in the middle of a map is reported, and not completed. ([route-print](route-print:tests/coastline.test.ts#54-58))',
      '**Keep the work on the device,** so that no server stands between a finger and the picture. ([color-by-number](color-by-number:docs/native-target-audit.md#78-83))',
      '**A ladder of words, with an empty top.** “Physically verified” means that something was made and delivered. [Nothing has got there.](pattern-lab:docs/report.md#5-13) (pattern-lab)',
    ],
    changed: `**The manual was not the world.** The test service of a print company found [eight things](color-by-number:docs/print-fulfillment/api-test-log.md#49-71) that the documentation had not made clear. Each would have reached a customer. A greeting card would have come with a thin strip of the picture across its front and back.

The best one is about parcels. For a print to the United States, “Standard” was cheaper than “Budget”. It was also made in the Netherlands, while “Budget” was made in the United States. So choosing by price would have sent it across the ocean. [Now the place decides first, then the ordinary way of sending, and only then the price.](color-by-number:tests/print/core.test.ts#160-174)

**And an application for coloring could not have colored offline.** It was planned on a platform whose phone apps ask a server for everything. [An audit](color-by-number:docs/native-target-audit.md#11-24), before it was built, held that against the product’s own rules, and found four conflicts. So [the coloring was kept on the device](color-by-number:docs/native-target-audit.md#78-83).`,
    exists: { code: [
      ['Observed', 'Orders for a print, a mug, a cushion and a phone case were placed at a real test service, repeated without a second copy, and cancelled. [color-by-number](color-by-number:docs/print-fulfillment/api-test-log.md#24-71)', '[the color, the delivery, or that the printer can fetch the picture](color-by-number:docs/print-fulfillment/api-test-log.md#80-84). Nothing was printed'],
      ['Tested', 'The place where it is made decides before the price, with the offers that the test service made that day. [color-by-number](color-by-number:tests/print/core.test.ts#160-174)', 'tomorrow’s offers'],
      ['Tested', 'A call opens with the words that an automated assistant is speaking. Then it books, and texts. [voice-agent](voice-agent:tests/functional.test.ts#47-60)', '[a telephone](voice-agent:docs/ACCEPTANCE.md#35-38). It is a simulation'],
      ['Tested', 'The same map, drawn twice, is the same picture, byte for byte. [route-print](route-print:tests/render.test.ts#57-67)', 'a printed map, or one in the size for printing. The test draws a small one'],
      ['Tested', 'The database that a phone app carries with it is stopped while it tidies its file, and loses nothing. [become](become:tests/phone-feltdb.test.ts#134-154)', 'a phone. The test runs on a computer, and [nothing has run on a real iPhone yet](become:docs/backlog.md#638-638)'],
    ] },
    private: 'FeltKit now holds one order service for printed goods. Three separate apps share its rules for pricing, payment and lost answers, and each keeps its own customers and orders.',
    open: ['Nobody has held one of the prints or answered one of the calls, as far as these records show.', 'An order has to go on after the customer has closed the application. [One project names this as its first obstacle.](color-by-number:docs/print-fulfillment/readiness.md#34-40)', '**Aspiration.** “Physically verified”, for anything at all.'],
  },
];

// The nine tests of the Durable Representation Manifesto, and how far the public work gets with each of them.
export const NINE = [
  ['Process crash', 'Durable state can be recovered', 'shown', 'A program is [killed twenty times](=crash), and no coin is lost. Another one is [killed at eleven moments](?dies-halfway) around one invoice.', 'A power cut, or a lost machine.'],
  ['Permission revocation', 'Previously granted authority is withdrawn', 'shown', 'A permission is [taken back in the middle of the work](=revoke), and the next step does not happen. The same holds for [a report that was ready to go](?still-say-no).', 'An action that is already on its way.'],
  ['AI unavailable', 'Core product capabilities still work', 'part', 'With no model, [a task is still made](?without-the-model), and a summary says that it cannot be. [Tests of a restaurant’s inquiries, replies and reviews](tableOS:tests/operations.test.ts#1-6) need none.', 'A product that was used without its model for longer than a test.'],
  ['Model replacement', 'Identity and meaning survive', 'part', 'A running program [picks up the new model’s name and key](=provider). No model is called.', 'Identity and meaning. In one comparison of two models, [eight accepted sentences had changed the meaning](?without-the-model).'],
  ['Runtime replacement', 'State and capabilities survive', 'part', 'One set of source files [is built for two hosts](?still-the-same).', 'State that was carried from one host to the other. Some of the capabilities, too.'],
  ['Application migration', 'Data and behavior remain intact', 'part', 'A workspace is [restored somewhere else](?which-copy) and imported into a second installation.', 'Two real machines, two owners, or every record compared.'],
  ['AI hallucination', 'Generated claims cannot overwrite evidence', 'part', 'An [invented quotation](=quotation) is thrown out, and [an invented supplier](?what-stays-fixed) leaves the field empty.', 'A real quotation that proves something else, or a sentence that shifts its meaning.'],
  ['Customer departure', 'Customer-owned information remains portable', 'part', 'Work can be [taken along](?which-copy), in a file that ordinary tools open.', 'A customer who has done it. The permission to act does not come along.'],
  ['Framework replacement', 'The product remains operational', 'open', 'One product was [built twice](?how-much-can-go), on different foundations.', 'All of it. Nothing shows a product that stayed in use while that happened.'],
];
