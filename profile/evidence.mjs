// The pages in evidence/: ten experiments, what is private, how to check, and the list of repositories.
// Numbers, test names and results come from the record. Links to code always name the commit.
import { QUESTIONS } from './questions.mjs';
import { day } from './state.mjs';
export const REPO = 'https://github.com/rkendel1/github-cover';
const RAW = 'https://raw.githubusercontent.com/rkendel1/github-cover', ADR = 'https://github.com/rkendel1/agent-search/blob/4778b7fafb4f0ff49669d9fb5a99fe051c8e5ee6';
export const EXPERIMENTS = [
  { slug: 'cent', question: 'Would anyone notice one wrong cent?', from: ['cent'] },
  { slug: 'quotation', question: 'Can a made-up quotation pass as evidence?', from: ['quotation'] },
  { slug: 'done', question: 'It said “saved”. Was it?', from: ['done'] },
  { slug: 'unsure', question: '51% of what?', from: ['unsure'] },
  { slug: 'provider', question: 'Can an application change its AI provider without restarting?', from: ['provider'] },
  { slug: 'identity', question: 'Can software move without losing its identity?', from: ['identity', 'carrier'] },
  { slug: 'parts', question: 'What still works when you take something away?', from: ['parts'] },
  { slug: 'crash', question: 'What is still there after the process was killed?', from: ['crash'] },
  { slug: 'revoke', question: 'Can a permission be taken back while the work is going on?', from: ['revoke'] },
  { slug: 'decision', question: 'Which reason could be wrong without changing the decision?', from: [], about: 'agent-search' },
];
export const picture = (name, alt, up = '') => `<picture><source media="(max-width: 640px) and (prefers-color-scheme: dark)" srcset="${up}assets/${name}-dark-narrow.svg"><source media="(max-width: 640px)" srcset="${up}assets/${name}-light-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="${up}assets/${name}-dark-wide.svg"><img src="${up}assets/${name}-light-wide.svg" width="100%" align="top" alt="${alt.replace(/"/g, '&quot;')}"></picture>`;
const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`), n = (v) => v.toLocaleString('en-US');

/** The questions that use a page as evidence, or a repository. */
const usedBy = (what) => QUESTIONS.filter((q) => JSON.stringify(q).includes(what)).map((q) => `[${q.question}](../questions/${q.id}.md)`);

export function evidence({ experiments, results, work, uses, cells, quotations, payment, without, breaks, app }) {
  const X = Object.fromEntries(experiments.map((x) => [x.slug, x]));
  const at = (x, path) => (x.repo ? `https://github.com/${x.repo}/blob/${x.commit}/${path}` : `../${path}`), line = (x) => (x.repo ? at(x, `${x.file}#L${x.at}`) : `../${x.folder}/${x.file}#L${x.at}`), test = (s, name) => at(X[s], X[s].tests[name]);
  const all = (s) => results[s].written.passed, said = (s, i) => { const w = results[s].wrong[i]; return w.result === 'past' ? `Got past all ${all(s)}` : `Caught by ${w.failed}`; };
  const run = (s) => `[run of ${day(results[s].at)}](${results[s].url})`, names = (s, i) => results[s].wrong[i].by.map((b) => `[${b.split(' > ').at(-1).split('::').at(-1).replace(/_/g, '\\_')}](${test(s, b)})`);
  const tried = (s, why) => ['| Instead of the real line | The tests |', '| --- | --- |', ...X[s].wrong.map((w, i) => `| ${w.says}${w.line ? `<br><code>${html(w.line).replace(/\|/g, '&#124;')}</code>` : ''} | ${results[s].wrong[i].result === 'past' ? `**${said(s, i)}.**` : `${said(s, i)}.`}${why?.[i] ? ` ${why[i]}` : ''} |`)].join('\n');
  const red = (s) => (breaks[s] ? `One of these is public as [a commit](${REPO}/commit/${breaks[s].commit}). [Its run on GitHub](${breaks[s].run}) turned ${breaks[s].red ? 'red' : 'green, because no test noticed'}.` : '');
  const head = (slug, lead) => { const e = EXPERIMENTS.find((v) => v.slug === slug); return `[← All the questions](../README.md)\n\n# ${e.question}\n\n<sub>Evidence for: ${usedBy(`](=${slug})`).join(' · ')}</sub>\n\n${lead}\n`; };
  const foot = (slug, rows) => { const i = EXPERIMENTS.findIndex((v) => v.slug === slug), next = EXPERIMENTS[(i + 1) % EXPERIMENTS.length]; return `\n## What this shows, and what it does not\n\n| | On this question |\n| --- | --- |\n${Object.entries(rows).map(([k, v]) => `| **${k}** | ${v} |`).join('\n')}\n\n[Give a reason why this is wrong](${REPO}/issues/new?template=challenge.yml&question=${encodeURIComponent(EXPERIMENTS[i].question)}) ${EXPERIMENTS[i].from.some((v) => X[v].bench) ? '· [Change the line yourself](check.md#change-a-line-yourself) ' : ''}· Next: [${next.question}](${next.slug}.md)\n`; };
  const nobody = `Not yet. [Be the first](${REPO}/issues/new?template=challenge.yml&question=${encodeURIComponent('I ran it myself')})`, k2 = cells.find((c) => c.sheet === 'Orders' && c.cell === 'K2'), bad = cells.filter((c) => c.changed), out = {}, C = X.cent;
  const f1 = (re) => `../reproductions/invoices/invoices.mjs#L${app.findIndex((l) => re.test(l)) + 1}`, names79 = Object.keys(work.repositories), total = names79.length, using = names79.filter((v) => uses[v].length).length, started = (d) => `${+d.slice(8)} ${['Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+d.slice(5, 7) - 8]}`;

  out['evidence/cent.md'] = `${head('cent', 'A workbook runs part of a business. When software replaces it, every number has to survive. One line of the new engine handles every plus sign in a formula.')}
${picture('cent', `${cells.length} squares, one for each formula that can be checked. ${bad.length} in column K of the sheet Orders changed when a cent was added to every plus.`, '../')}

That is what happens with \`+ 0.01\` in that line. ${bad.length} of ${cells.length} formulas come out wrong.

## Find the wrong number yourself

**[Open the ${cells.length} formulas](../record/cells.csv)** and type \`changed\` into GitHub's search box above the table.

Take K2. The workbook has ${k2['saved in the workbook']}, and the engine gets ${k2['saved in the workbook']} as well. Its formula is \`${k2.formula}\`. That is two plus signs, so the extra cent counts twice, and the result is ${k2['with + 0.01']}.

## Five changes to one line

[The line](${line(C)}), as it is: \`${C.line}\`

**Which ones got past all ${all('cent')} tests?** Decide first, then open them.

${C.wrong.map((w, i) => `<details><summary><code>${html(w.line.replace('case "+": ', ''))}</code></summary><br>\n\n**${said('cent', i)}${results.cent.wrong[i].result === 'past' ? '' : ` of ${all('cent')}`}.** ${[`${bad.length} of the ${cells.length} formulas that can be checked no longer match. Among the tests: ${names('cent', 0)[0]}.`, `${results.cent.wrong[1].measured[1] - results.cent.wrong[1].measured[0]} of the ${cells.length} formulas that can be checked lost their cents.`, 'And it should: it is not wrong. Both orders give the same number.', 'No plus in these tests comes near a million. The largest result is 1,704.94.', 'No plus in these tests gives anything finer than a cent, so they cannot tell.'][i]}\n\n</details>`).join('\n')}

A wrong change that gets past shows where the evidence ends.

${red('cent')}
${foot('cent', {
    Implemented: `The engine, in [public code](https://github.com/${C.repo}/tree/${C.commit}/engine). No model is involved`, Tested: `${all('cent')} tests. ${cells.length} formulas of one sample workbook, against the values that LibreOffice had saved in it`, Observed: `All ${all('cent')} pass, and ${results.cent.written.measured?.join(' of ')} formulas match, in the ${run('cent')}`, 'Independently reproduced': nobody,
    'Not established': "That other workbooks work. 14 more formulas depend on today's date and are left out. In this comparison each formula starts from the saved values of the cells that it reads, so a chain of errors would not show. One of the 19 tests does follow such chains. The repository has more tests than these 19, and they were not run here",
  })}`;

  const Q = X.quotation;
  out['evidence/quotation.md'] = `${head('quotation', 'A reviewer, human or model, says something about a program and quotes the code to prove it. These four quotations are about [one real file](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/feltkit/runs.ts).')}
**Which ones would you accept?** Open them when you have decided. The answers come from [the original check](${line(Q)}). It was given these quotations and their places. It does not read the claims.

${quotations.map((q, i) => `**${i + 1}. “${q.claim}”**\n\n\`\`\`ts\n${q.quotation}\n\`\`\`\n<sub>cited as ${q.at}</sub>\n\n<details><summary>What did the check say?</summary><br>\n\n**${q.result === 'confirmed' ? 'Kept.' : 'Thrown out.'}** ${['The quotation is there. That it supports the claim is how this page reads it, and not something that the check says.', 'The line has never said this. `approved` was written over `verified`. The claim would have sounded right.', 'These words are in the file, but in line 123 and not near line 20. A quotation has to be where it says it is.', 'The quotation is real. The claim is absurd. This check only asks whether the words are there. Whether they prove anything is a different question, and somebody else has to answer it.'][i]}\n\n[Look at that line](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/${q.at.replace(':', '#L')})\n\n</details>\n`).join('\n')}
## Five ways to weaken the check

[The line](${line(Q)}), as it is: \`${Q.line}\`

${tried('quotation', [`Among them: ${list(names('quotation', 0).slice(1, 2))}.`, '', '', 'A quotation in the wrong case would be kept.', 'The rest of the quotation could say anything.'])}

${red('quotation')}
${foot('quotation', {
    Implemented: `The check, in [public code](https://github.com/${Q.repo}/tree/${Q.commit}). It opens the cited file and looks near the cited lines`, Tested: `${all('quotation')} tests, with missing text, missing files, missing lines, and text from elsewhere in the file`, Observed: `All pass in the ${run('quotation')}. The four quotations above went through the same code: [the result](../record/quotations.json)`, 'Independently reproduced': nobody,
    'Not established': 'That a kept quotation supports its claim. Quotations of fewer than 12 characters are not checked',
  })}`;

  const D = X.done, who = { ada: 'Ada', nadia: 'Nadia', app: 'Application', authority: 'Permissions', store: 'Database', resolver: 'Resolver', service: 'Payment service', log: 'Log' };
  const order = ['ada', 'app', 'authority', 'store', 'resolver', 'service', 'log'].filter((p) => payment.steps.some((s) => s.from === p || s.to === p)), show = (steps) => steps.map((s) => `  ${s.from}${s.ok ? '->>' : '--x'}${s.to}: ${s.said.replace(/[;#]/g, ',').replace('invoices.pay started and its outcome is unknown: Service One did not answer.', 'outcome unknown, Service One did not answer')}`).join('\n');
  out['evidence/done.md'] = `${head('done', 'A program asks for a payment, and nothing comes back. Was it paid? “Yes” and “no” are both guesses.')}
This is a recording. A small application was asked to pay invoice 1042, and the payment service went silent. Every arrow is from the recording.

\`\`\`mermaid
sequenceDiagram
${order.map((p) => `  ${p === 'ada' ? 'actor' : 'participant'} ${p} as ${who[p]}`).join('\n')}
${show(payment.steps.slice(0, payment.before))}
  Note over ${order[0]},${order.at(-1)}: The application does not know, and says so.
${show(payment.steps.slice(payment.before))}
\`\`\`

The payment was made ${payment.payments === 1 ? 'once' : `${payment.payments} times`}, by a made-up service. The program wrote down that it was about to pay, admitted that it did not know, and asked the service that it had asked before. It never paid again to find out.

## Take the caution away

[The line that asks](${line(X.parts)}): \`${X.parts.line}\`

${['| Instead | The tests |', '| --- | --- |', ...X.parts.wrong.slice(0, 4).map((w, i) => `| ${w.says} | ${said('parts', i)} of ${all('parts')}. ${names('parts', i)[i === 3 ? 2 : 0]} |`)].join('\n')}

The last of these is a change to [another line](${f1(/await effect\.begin/)}), the one that makes the note.

## The same question inside other people's applications

[bx](https://github.com/${D.repo}) works inside web applications that it did not write. When one of them answers “saved”, that is not enough: a change counts as checked only after it was read back.

\`\`\`ts
${D.line}
\`\`\`

There are three answers here as well: it was read back, it was not, and nobody said.

${tried('done', ['', '', 'In every test that finishes a change, somebody says yes or no. Silence is never tried.', 'Then reading would need a second reading.'])}

${red('done')}
${foot('done', {
    Implemented: `The payment: [a public reproduction](../reproductions/invoices), written for this page on published packages. The read-back: [public code](${line(D)})`, Tested: `${all('parts')} tests for the payment, ${all('done')} for bx. In the bx tests, the answers of the application are supplied by the test`, Observed: `All pass: ${run('parts')}. bx also has [a record of runs](https://github.com/${D.repo}/blob/${D.commit}/docs/EVIDENCE.md) in Directus 12.8.0 and the Django 6.1.4 admin. Those were not repeated here`, 'Independently reproduced': nobody,
    'Not established': 'What happens with a real payment service. The two here are made up, and no money moves. A service that cannot say what it did would leave the invoice open',
  })}`;

  const U = X.unsure;
  out['evidence/unsure.md'] = `${head('unsure', 'A model is asked for yes or no. The program reports: yes, 51%. That sounds like a close call. It was something else.')}
The numbers are an example from a test, and were chosen for it.

${picture('unsure', 'The program reports yes 51% and no 49%. As shares of everything the model could have said next, yes got 9%, no got 9%, and 82% went to neither of them.', '../')}

Yes and no shared 18% between them. The other 82% went to \`The\`: the model was about to start a sentence. Divide 9 by 18, and it looks like an opinion.

So [browser-agent-runtime](https://github.com/${U.repo}) keeps the 18% next to the 51%. Below one half, the answer carries a flag. The answer itself stays as it is.

\`\`\`ts
${U.line}
\`\`\`

## Is one half right?

Two tests watch this number. In one, the answers got 18%, and [the flag has to be there](${test('unsure', 'marks low mass as a diagnostic without changing the decision')}). In the other they got 98%, and [it must not be](${test('unsure', 'does not mark a decision the model actually committed to')}).

${tried('unsure', ['', '', '', ''])}

One half was chosen. These tests hold it between 18% and 98%, and say nothing about where in between it should be. Finding that out takes real questions with known answers.

${red('unsure')}
${foot('unsure', {
    Implemented: `The measurement and the flag, in [public code](${line(U)})`, Tested: `${all('unsure')} tests. The probabilities are fixed numbers in the test`, Observed: `All pass in the ${run('unsure')}`, 'Independently reproduced': nobody,
    'Not established': 'That the flag goes along with wrong answers. No model runs in these tests',
  })}`;

  const P = X.provider;
  out['evidence/provider.md'] = `${head('provider', 'A program asks for `ref://prod/chat/model` and gets whichever model that is today: provider, name and key. To be fast, it remembers the answer. To be right, it has to know when to forget it.')}
The decision to use an answer again is one line in [resolver](https://github.com/${P.repo}).

\`\`\`ts
if (hit                                         // Do I have an answer?
  && !hit.invalid                               // Has anybody told me that it changed?
  && age < hit.result.ttlSeconds * 1000)        // Is it still fresh?
  return hit.result;
\`\`\`
<sub>Spread over four lines here. [The original](${line(P)}) is one.</sub>

[The test](${test('provider', 'switches provider, model and credential, and the running client follows')}) starts a client, points the name at another provider, model and key, and waits. The client is never restarted. It has to come back with the new ones.

## Take the questions away

${tried('provider', ['The program never hears about the new provider.', 'It would find out later, when the answer expires. The test does not wait that long.', 'In these tests the notice always arrives.', 'It is slower, not wrong. No test here counts how often it asks.'])}

Only the five tests in this file were run here. The repository has more.

${red('provider')}
${foot('provider', {
    Implemented: `Client and server, in [public code](https://github.com/${P.repo}/tree/${P.commit}/packages)`, Tested: `${all('provider')} tests, with a server and a client in one process and made-up keys`, Observed: `All pass in the ${run('provider')}`, 'Independently reproduced': nobody,
    'Not established': 'That the new model answers as well as the old one. No AI provider is called',
  })}`;

  const I = X.identity, R = X.carrier, sha = '51aad05de57c0a9bfc0c0da51d8cb2c0329b1b2c5ee8799e328ae5c55a2fd1ee', where = `${RAW}/main/record/hello/app.wasm`;
  out['evidence/identity.md'] = `${head('identity', 'A file gets a new name, a new folder, a new server. Which of those makes it a different program? None, if its identity is made from what is inside.')}
Try it. This is a small program, compiled from [13 lines of Rust](https://github.com/${I.repo}/blob/${I.commit}/examples/hello/src/main.rs). It writes a 1 into a counter.

\`\`\`bash
curl -sL ${where} | shasum -a 256
\`\`\`

\`\`\`text
${sha}
\`\`\`

The same 64 characters are in [the manifest that travels with it](../record/hello/app.manifest.json). Rename the file, move it, get it from somebody else: they stay. Now let it write a 2. That is one byte of ${n(508)}.

\`\`\`bash
curl -sL ${where} | perl -pe 's/counter1/counter2/' | shasum -a 256
\`\`\`

\`\`\`text
70be30abf4666d22b72578b62d0164fe2c032f5129d43f14933c045606e0e8a4
\`\`\`

## Two places that compare

**Before it starts.** [portability](https://github.com/${I.repo}) copies the file and its manifest to another folder and runs it there. [The test](${test('identity', 'rust_and_go_examples_build_run_and_persist_state')}) checks that it is still the same application. It also [swaps the file](https://github.com/${I.repo}/blob/${I.commit}/crates/app-cli/tests/cross_language.rs#L251-L263), and then it must not start.

**When it arrives.** [distribution-protocol](https://github.com/${R.repo}) gets releases from more than one registry. [Two registries that share nothing](https://github.com/${R.repo}/blob/${R.commit}/packages/conformance/src/federation.test.mjs#L100-L123) have to name the same file. [Wrong bytes](https://github.com/${R.repo}/blob/${R.commit}/packages/conformance/src/acquire-stream.test.mjs#L190) are refused, and not kept.

| Instead of comparing the two | ${I.repo.split('/')[1]} | ${R.repo.split('/')[1]} |
| --- | --- | --- |
| Do not compare at all | ${said('identity', 0)} of ${all('identity')} | ${said('carrier', 0)} of ${all('carrier')} |
| Compare only the length | ${said('identity', 2)} of ${all('identity')} | ${said('carrier', 2)} of ${all('carrier')} |
| **Compare the first 8 of the 64 characters** | **${said('identity', 1)}** | **${said('carrier', 1)}** |
| Let it through if the size is right | | ${said('carrier', 3)} of ${all('carrier')} |
| Refuse the right file, accept the wrong one | ${said('identity', 3)} of ${all('identity')} | |

Two separate projects, and the same change gets past both. Eight characters are enough to notice an accident. They are not enough against somebody who looks for a second file with the same beginning, and no test here plays that part.

Lines: [portability](${line(I)}), [distribution-protocol](${line(R)}). ${red('carrier')}
${foot('identity', {
    Implemented: 'Both comparisons, in the public code linked above', Tested: `${all('identity')} tests in Rust, ${all('carrier')} in JavaScript. Two example programs, in Rust and Go. Two registries in memory, reached over HTTP`, Observed: `All pass: ${run('identity')}`, 'Independently reproduced': `${nobody}. The two commands above are a start`,
    'Not established': 'That it runs on another kind of machine. It was moved between folders of one Linux computer. That a program is harmless: an identity says which file it is, and not whether to trust it. In portability, the identity of an application also covers its manifest. Only the tests of these two parts were run here, and both repositories have more',
  })}`;

  const A = X.parts, f = (re) => `../reproductions/invoices/invoices.mjs#L${app.findIndex((l) => re.test(l)) + 1}`, cell = (v) => (['submitted', 'approved', 'paid'].includes(v) ? '🟩' : v.includes('outcome is unknown') ? '🟧 “outcome unknown”' : `⬜ “${v.replace(/\.$/, '')}”`);
  out['evidence/parts.md'] = `${head('parts', 'An application needs somewhere to keep things, somebody who says who may do what, and services outside. What does it know about them? Take one away and see.')}
[This one](../reproductions/invoices/invoices.mjs) handles invoices: submit, approve, pay. It was written for this page and runs on published packages. Everything was there until the step in question. Then one part went away, and that step was tried.

| Taken away | Submit | Approve | Pay |
| --- | --- | --- | --- |
${Object.entries(without).filter(([k]) => !k.includes('in its place')).map(([k, v]) => `| ${k} | ${cell(v.submit)} | ${cell(v.approve)} | ${cell(v.pay)} |`).join('\n')}

<sub>🟩 it worked &nbsp; ⬜ it refused, in these words &nbsp; 🟧 it does not know, and says so</sub>

Without the answer to “which payment service?”, a payment still goes through for up to two seconds, if the application has just asked. After that it is refused, as shown.

Nothing was paid without permission or without a record. Without the payment service, everything up to paying goes on.

## Put something else in its place

| Replaced | Submit | Approve | Pay |
| --- | --- | --- | --- |
${Object.entries(without).filter(([k]) => k.includes('in its place')).map(([k, v]) => `| ${k.replace(' in its place', '')} | ${cell(v.submit)} | ${cell(v.approve)} | ${cell(v.pay)} |`).join('\n')}

The payment service can be another one from one moment to the next. The store can as well, and new invoices work. But invoice 1042 stayed in the old one. Changing the part is easy. Moving what was in it is a job of its own, and this application does not do it.

How it manages: it names [what it needs](${f(/services: { records, payments }/)}), and never who provides it. [A test](${test('parts', 'the service that was asked to pay is the one that is asked again, even after it was replaced').replace(/#L\d+/, '#L48')}) searches the source for the names of stores, services and models.

## One change that got past

The smallest amount is a cent: \`${A.wrong[4].find}\`. With \`${A.wrong[4].line}\`, all ${all('parts')} tests still pass, and an invoice for nothing can be approved and paid. The four others are in [It said “saved”. Was it?](done.md#take-the-caution-away)
${foot('parts', {
    Implemented: 'A public reproduction. The operations run on the published AppPort package, the records on FeltDB, and the choice of service comes from a real Resolver server. Permissions are a short list. AuthBoundry is not connected here. [Another experiment](revoke.md) has it', Tested: `${all('parts')} tests`, Observed: `All pass in the ${run('parts')}. The tables above: [recorded answers](../record/without.json)`, 'Independently reproduced': `${nobody}. \`npm ci && npm test\` in [the folder](../reproductions/invoices) is enough`,
    'Not established': 'That the private products behave like this. A reproduction is not the original. Nothing here shows two people changing the same invoice. [A crash](crash.md) is tried elsewhere, with one of the parts',
  })}`;

  const K = X.crash, V = X.revoke;
  out['evidence/crash.md'] = `${head('crash', 'A program moves coins from one jar to the other, one at a time. After each move it says how many have moved. Somebody kills it in the middle, without a warning. What may the next one believe?')}
The two jars together always hold a million coins. A move changes both of them, or neither. And the program speaks only after the store has said yes. That takes one line:

\`\`\`js
${K.line}
say(moved);
\`\`\`
<sub>From [jars.mjs](${line(K)}). The store is the published FeltDB package, and writes to a folder.</sub>

[The test](${test('crash', 'every move that was reported is still there after the process was killed')}) starts it, waits until it has moved some coins, and kills it with \`SIGKILL\`, which no program can answer. Then another one starts in the same folder. Four stores, five kills each.

- Every move that was reported is still there.
- At most one more is there: it was finished, and there was no time left to say so.
- No coin is missing, and there is none too many.
- The work goes on where it stopped.

## Get it wrong

${tried('crash', [`Then the program says things that are not true: ${names('crash', 0)[0]}.`, `Then the kill finds the gap between the two: ${names('crash', 1)[0]}.`, 'Everything is gone.'])}

The tests notice all of them. So far, no wrong line has got past. The folder is small enough to look for one: change a line, and run \`npm test\`.
${foot('crash', {
    Implemented: 'A public reproduction, in [two files](../reproductions/standard). It was written for this page and runs on the published package', Tested: `${all('crash')} tests, with 20 kills`, Observed: `All pass in the ${run('crash')}, on one Linux computer`, 'Independently reproduced': `${nobody}. \`npm ci && npm test\` in [the folder](../reproductions/standard) is enough`,
    'Not established': 'A power cut, a full disk or a lost machine. When a process is killed, the operating system lives on and can still finish writing. A kill while the store tidies its files: here it always comes within the first few moves. That FeltDB’s server behaves in the same way: this is the version inside one process',
  })}`;

  out['evidence/revoke.md'] = `${head('revoke', 'An agent moves six files for Ada. She has allowed it. After the third file she takes it back. Does the agent notice before the fourth?')}
\`\`\`mermaid
sequenceDiagram
  actor Ada
  participant Agent
  participant Permissions
  Ada->>Permissions: It may move my files.
  loop three files
    Agent->>Permissions: May I move this one?
    Permissions-->>Agent: Yes.
  end
  Ada->>Permissions: I take it back.
  Agent->>Permissions: May I move the fourth?
  Permissions-->>Agent: No. It was taken back.
  Note over Agent: It stops, and says at which file.
\`\`\`

The permissions come from a real AuthBoundry server, started from the published package on the same machine. The agent has no model in it, and its files are six names in a list. It is a loop, and [this line](${line(V)}) stands inside it, and not before it:

\`\`\`js
${V.line}
\`\`\`

## Take the question away

${tried('revoke', [`It moves all six: ${names('revoke', 0)[0]}.`, '', 'Then a broken connection is a permission.', 'And this is the honest limit. Between “yes” and the action there is always a moment. Whoever takes the permission back in that moment is too late, and no test here notices how long it is.'])}
${foot('revoke', {
    Implemented: 'A public reproduction, in [two files](../reproductions/standard). It was written for this page. The server that decides is the published one, and its source is private', Tested: `${all('revoke')} tests. Also: no permission at all, somebody else’s permission, a restart of the server, and no answer`, Observed: `All pass in the ${run('revoke')}`, 'Independently reproduced': `${nobody}. \`npm ci && npm test\` in [the folder](../reproductions/standard) is enough`,
    'Not established': 'That an action can be stopped once it is on its way. That an agent with a model in it would ask. This one asks because its loop makes it ask. That it works across a network: here everything is on one machine. That it works with real files: these are six names in a list, and “no answer” is staged as well',
  })}`;

  const evidenceFor = (name) => [...new Set(usedBy(`(${name}:`).length ? usedBy(`(${name}:`) : EXPERIMENTS.filter((e) => e.about === name || e.from.some((v) => X[v].repo === `rkendel1/${name}`)).flatMap((e) => usedBy(`](=${e.slug})`)))].join(' · ');
  const listed = (o) => Object.entries(o).map(([name, [at, says]]) => `- [**${name}**](https://github.com/rkendel1/${name}), ${started(at)}. ${says}${evidenceFor(name) ? `<br>Evidence for: ${evidenceFor(name)}` : ''}`).join('\n');
  const months = Object.entries(Object.groupBy(Object.entries(work.repositories), ([, [at]]) => at.slice(5, 7))).sort().map(([m, list]) => `## ${{ '08': 'August', '09': 'September', 10: 'October', 11: 'November', 12: 'December' }[m]}\n\n${listed(Object.fromEntries(list))}`).join('\n\n');
  out['evidence/repositories.md'] = `[← All the questions](../README.md)

# The repositories

This is the raw material, in the order in which it was started. [The questions](../README.md) are the better way in.

These ${total} public repositories were started in this account since 4 August 2026, and use, or belong to, [Boundry](https://boundry.company)'s products. Not on the list: projects that began as a copy of somebody else's, starters with nothing else in them, and work with no tie to Boundry.

- **Being on this list is not a proof that something works.** Some are first drafts, and one is only a design.
- **“Evidence for”** names the questions that use a repository. Where it is missing, nothing was taken from it. That does not make it worth less.
- **Some lines name somebody else.** There, the work stands on that project or idea.

${months}

## Also used as evidence

These three do not use Boundry's products.

${listed(work.also)}

[Say where a line is wrong](${REPO}/issues/new?template=challenge.yml&question=${encodeURIComponent('The list of repositories')})
`;

  const why = [
    ['Assumption', 'Chromium needs more memory. The record gives no measurement.', 'The decision stands, and costs less than the record says.'],
    ['Fact', '[Obscura 0.2.8 let three kinds of request through](TEST): a stylesheet link, a CSS `@import` and a dynamic `import()`.', 'Then the strongest reason is gone. Obscura is no longer ruled out, and not shown to be safe either. Run the test again.', true],
    ['Fact', 'Obscura has a mode that is made to avoid being detected.', 'The decision stands. This was an extra reason.'],
    ['Assumption', 'The test page tries every way in which a page can ask for something.', 'This is the weakest point, and the decision needs it. Then “nothing got out” means by none of the ways that were tried. The design does not lean on that list alone: Chromium also starts without the ability to look up an address.', true],
    ['Assumption', 'The full Playwright package downloads browsers when it is installed.', 'The decision about the engine stands. And this one is wrong: the published package 1.63.0 has no such step.'],
    ['Fact', 'In the same test, nothing from Chromium got out.', 'Then the choice has no more evidence than the engine it turned down. Run the test again.', true],
    ['Interpretation', 'A proxy could have closed the three gaps.', 'The decision stands, and gets simpler: there was no second way to use Obscura.'],
    ['Requirement', 'Every request of a page has to pass an address check first.', 'Then the lighter engine is back in the race. This was a decision about control, and which browser won only followed from that.', true],
    ['Interpretation', 'Obscura may draw pages differently from what people see.', 'The decision stands. This was an extra reason.'],
  ];
  out['evidence/decision.md'] = `${head('decision', 'A search service had to open web pages in a real browser, and no page may reach the machine’s own network. Four options were on the table. The choice was **Chromium, with every request intercepted**.')}
These are the statements behind it. **Pick the one that you trust least.** Then open it and see what happens to the decision if you are right.

${why.map(([type, text, then]) => `<details><summary><b>${type}.</b> ${text.replace(/\[(.+?)\]\(TEST\)/, '$1').replace(/`(.+?)`/g, (_, c) => `<code>${html(c)}</code>`)}</summary><br>\n\n> ${then}\n\n</details>`).join('\n')}

${why.filter((w) => w[3]).length} of the ${why.length} carry the decision. The other ${why.filter((w) => !w[3]).length} could all be wrong, and it would still be Chromium.

## What nobody has answered

- Would the interception have caught everything by itself? Address lookup was switched off in the same test, so it shows both protections together.
- Does a later version of Obscura pass? The record names 0.2.8.
- Would the proxy have worked? It was never built.

## Read the original

[The decision, as it was written](${ADR}/docs/adr/0003-browser-runtime.md) · [The test that decided it](${ADR}/packages/browser/test/engine-conformance.test.ts)
${foot('decision', {
    Implemented: 'Chromium, in the public repository [agent-search](https://github.com/rkendel1/agent-search)', Tested: 'By the test linked above. In it, Obscura’s own block on private addresses was switched off, so that an escape could be seen', Observed: 'On 9 December 2026, according to the record. It was not run again for this page', 'Independently reproduced': nobody,
    'Not established': 'The three open questions. What happens to the decision if a reason falls is a reading of the record, and not a test',
  })}`;

  out['evidence/private.md'] = `[← All the questions](../README.md)

# What you can't check

Most of the products that the rest stands on are private. ${using} of the ${total} public repositories on [the list](repositories.md) declare at least one of their published packages. That is a line in a package file. It does not show how much of them is used, or what is inside.

Four labels say what you are looking at.

| Label | What it means |
| --- | --- |
| **Public implementation** | The real code. You can read it and run it |
| **Public reproduction** | Written for this page to show one property. It is not the original, and it proves nothing about the original |
| **Redacted evidence** | A record of something that happened, without what you would need to repeat it |
| **Private implementation** | You cannot see it. What is said about it is a description, and not evidence |

## How the parts fit

\`\`\`mermaid
flowchart LR
  want([Somebody wants something]) --> I[Intent] --> P[AppPort<br>what can be asked]
  E[Org EVE<br>an agent] --> P
  A[AuthBoundry<br>who may] --> P
  P --> F[FeltDB<br>what is true]
  P --> R[Resolver<br>which one it is now]
  K[FeltKit<br>builds on all of it] -.-> P
  B[AppBoundry<br>runs the result] -.-> P
  classDef open fill:#2da44e,color:#fff,stroke:#2da44e
  classDef part fill:transparent,stroke:#2da44e,stroke-width:3px
  classDef closed fill:transparent,stroke:#8c959f,stroke-dasharray:4
  class R open
  class P,F,K,A part
  class I,E,B closed
\`\`\`

<sub>Filled: public code. Solid border: private source, and its published package runs in one of the experiments. Dashed: private, and no experiment here runs it.</sub>

## What you can look at

**Resolver.** Which model, key or service a name means now.<br>**Public implementation:** [resolver](https://github.com/rkendel1/resolver).<br><sub>Missing: [see the question about it](provider.md).</sub>

**FeltDB.** The state that an application depends on.<br>**Published package, in a public reproduction:** [at work](parts.md), and [killed in the middle of it](crash.md). [npm](https://www.npmjs.com/package/@feltdb/core).<br><sub>Missing: a power cut. Two servers that change the same record.</sub>

**AppPort.** What an application can do, as contracts for people, programs and models.<br>**Published package, in a public reproduction:** [at work](parts.md). [npm](https://www.npmjs.com/package/appport).<br><sub>Missing: a run with AuthBoundry behind it.</sub>

**AuthBoundry.** Who may do what, for whom, under which conditions.<br>**Published package, in a public reproduction:** [a permission is taken back](revoke.md). npm: [server](https://www.npmjs.com/package/@authboundry/local), [client](https://www.npmjs.com/package/@authboundry/core).<br><sub>Missing: an agent with a real model that asks, and is refused. In the public tests it is a loop, or a stand-in.</sub>

**AppBoundry.** Checks a finished application, starts it, watches it, stops it.<br>**Redacted evidence:** [one deployment on a local test setup](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/docs/EVIDENCE.md#the-deployed-application), with stand-ins for the container and for DNS. The [package](https://www.npmjs.com/package/@appport/appboundry) is published.<br><sub>Missing: a deployment that anyone can repeat.</sub>

**FeltKit.** Builds applications on the other parts.<br>**Private implementation.** The [package](https://www.npmjs.com/package/@feltdb/feltkit) is published, and [bx](done.md), a public application built with it, runs its tests on it.<br><sub>Missing: the source of the tool.</sub>

**Org EVE.** An agent that works across the applications of an organization. In bx it may propose a change, and may not approve one.<br>**Redacted evidence:** [two runs with one small model](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/docs/EVIDENCE.md#org-eve). In the first, one test failed, and it was relaxed afterwards. **Public implementation:** [the test in bx, with a stand-in, that its role cannot approve](https://github.com/rkendel1/bx/blob/852ff5a1e7245cac0b1d73322971e348da2362d0/tests/unit/authority.test.ts#L107-L130).<br><sub>Missing: runs with other models, and in real use.</sub>

**Intent.** Turns what somebody wants, once it is allowed, into a controlled operation.<br>**Private implementation.** [Its place on Boundry's map](https://boundry.company/stack/).<br><sub>Missing: the code, and any record of it running.</sub>

Boundry's own statement is on [its evidence page](https://boundry.company/stack/evidence/): no capability there should be read as operationally verified.

[Say what you would need to see](${REPO}/issues/new?template=challenge.yml&question=${encodeURIComponent('Private work')})
`;

  out['evidence/check.md'] = `[← All the questions](../README.md)

# How to check any of this

## What you can see without an account

| | Without an account | Signed in |
| --- | --- | --- |
| Code, tests, commits, who changed a line and when | ✓ | ✓ |
| [Every formula](../record/cells.csv), with search | ✓ | ✓ |
| [A run](${results.cent.url}): which parts passed, and what the tests said | ✓ | ✓ |
| The full log of a run | | ✓ |
| Open an issue, or start a run through one | | ✓ |
| Change a line and run the tests | | ✓, in your own fork |

## Change a line yourself

[\`bench/\`](../bench) holds exact copies of seven of the files that these experiments are about.

1. [Fork this repository](${REPO}/fork).
2. Open **Actions** in your fork, and turn workflows on.
3. Open a file in \`bench/\`, for example \`calc.ts\`. Click the pencil, change one line, and commit.
4. The workflow **Bench** puts your file into a fresh copy of the repository that it came from, and runs the tests named in [experiments.json](../experiments/experiments.json).

Red means that the tests noticed, or that it could not be built. The summary says which. Green means that your line got past them. If it is wrong and it got past, [say so](${REPO}/issues/new?template=challenge.yml): this page is made for that.

It runs in your account, and nothing in this repository can be changed that way.

## Start a run here

Open an issue with the title \`Run experiment 2\`, or use [this form](${REPO}/issues/new?template=run.yml). GitHub runs the experiment and posts the result in the issue. Of what you write, only the number in the title is used. There are limits: about one run an hour for each experiment, three requests a day for each person, and 30 for everyone.

| | Question | Needs | About |
| --- | --- | --- | --- |
${experiments.map((x) => `| ${x.id} | ${x.question} | ${x.needs} | ${x.repo ? `[${x.repo.split('/')[1]}](https://github.com/${x.repo}/tree/${x.commit})` : `[${x.folder.split('/')[1]}](../${x.folder})`} |`).join('\n')}

## Run it on your own machine

\`\`\`bash
git clone ${REPO} && cd github-cover && node experiments/run.mjs 2 result.json
\`\`\`

It fetches the original repository at a fixed commit, runs its tests, and then runs them again for each changed line. The lines are in [experiments.json](../experiments/experiments.json).

## What the words mean

| Word | Here it means |
| --- | --- |
| **Implemented** | The code is there. Nothing is said about whether it works |
| **Tested** | A test runs it. The test names what it covers |
| **Observed** | It ran, and somebody wrote down what came out. The date is with the record |
| **Independently reproduced** | Somebody who has nothing to do with it got the same result |
| **Not established** | Nothing here shows it |
| **Aspiration** | It is wanted. It is not there |

On the pages of the questions, **Tested** means that a test for it is in the repository that is linked, at the commit that is linked. For these pages, those tests were read and not run. The experiments in the table above were run.

The test results come from [the record](../record). A workflow repeats the experiments [every week](${REPO}/actions/workflows/record.yml) and updates them. The other recordings were made once, in December 2026.
`;
  return out;
}
