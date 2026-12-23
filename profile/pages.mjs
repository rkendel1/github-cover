// The profile, a page for each question, and the nine tests. What they say is in questions.mjs. What they stand on is in evidence.mjs.
import { REPO, evidence, picture } from './evidence.mjs';
import { LINES, bare } from './lines.mjs';
import { COMMITS, NINE, QUESTIONS } from './questions.mjs';
/** Turns the short links of questions.mjs into real ones. `up` leads from the page to the root of the repository. */
export const links = (s, up) => s
  .replace(/\]\(([\w-]+):([^)#\s]+)#(\d+)-(\d+)\)/g, (_, repo, path, a, b) => { if (!COMMITS[repo]) throw new Error(`no commit for ${repo}`); return `](https://github.com/rkendel1/${repo}/blob/${COMMITS[repo]}/${path}#L${a}${a === b ? '' : `-L${b}`})`; })
  .replace(/\]\(=([\w-]+)\)/g, `](${up}evidence/$1.md)`).replace(/\]\(\?([\w-]+)\)/g, `](${up}questions/$1.md)`);
const KIND = { code: ['Public implementation', 'The real code. You can open it.'], copy: ['Public reproduction', 'Written for these pages. It is not the original, and proves nothing about it.'] };
const STATE = { shown: ['●', 'Shown in public'], part: ['◐', 'Shown in part'], open: ['○', 'Not shown'] };

/** The lines through one question. Each says what was found here, and leads to the next stop. After the last one comes the first. */
const crossing = (q) => LINES.filter((l) => q.id in l.stops).map((l) => { const at = Object.keys(l.stops), next = at[(at.indexOf(q.id) + 1) % at.length]; return `${l.mark} **${l.name}.** ${bare(l.stops[q.id])}<br>→ [${bare(l.stops[next])}](${next}.md)`; }).join('\n\n');

function investigation(q) {
  return links(`[← All the questions](../README.md)

<h1>${picture(`page-${q.id}`, `${q.question} ${q.finding}`, '../')}</h1>

${q.why}

> **The principle.** ${q.principle}

## What was tried

${q.tried.map((t) => `- ${t}`).join('\n')}

## What failed, or changed the answer

${q.changed}

## What exists today

${Object.entries(q.exists).map(([kind, items]) => `**${KIND[kind][0]}.** ${KIND[kind][1]}\n\n${items.map(([state, says, not]) => `- **${state}.** ${says}<br><sub>Does not show: ${not}.</sub>`).join('\n')}`).join('\n\n')}

<sub>[What these words mean](../evidence/check.md#what-the-words-mean). As far as is known, nobody outside has reproduced any of it.</sub>

## What stays private

${q.private ? `**Private implementation.** ${q.private}\n\n<sub>This is a description, and not evidence. You cannot check it here. [Why, and what is public about it](../evidence/private.md)</sub>` : 'Nothing private is needed for this answer. All of it is linked above.'}

## Still open

${q.open.map((t) => `- ${t}`).join('\n')}

## Where it meets the others

${crossing(q)}

---

**[Say where this is wrong](${REPO}/issues/new?template=challenge.yml&question=${encodeURIComponent(q.question)})** · [All five lines](../README.md#where-the-questions-meet)
`, '../');
}

export function pages(data) {
  const out = evidence(data);
  QUESTIONS.forEach((q) => { out[`questions/${q.id}.md`] = investigation(q); });

  out['questions/nine-tests.md'] = links(`[← All the questions](../README.md)

# What has to survive?

Everything in the heap on the profile can be replaced: the model, the server, the framework, the company that runs it. A piece of software is worth more than its parts when something stays. These nine tests say what. They are the acceptance criteria of the Durable Representation Manifesto, which stands behind the work on this profile.

A test like that is only useful when it can be failed. So this is how far the public evidence gets today.

${Object.entries(STATE).map(([k, [mark, says]]) => `## ${mark} ${says}\n\n${NINE.filter((t) => t[2] === k).map(([when, then, , shows, lacks]) => `**${when} → ${then.charAt(0).toLowerCase()}${then.slice(1)}**<br>${shows}<br><sub>Missing: ${lacks.charAt(0).toLowerCase()}${lacks.slice(1)}</sub>`).join('\n\n')}`).join('\n\n')}

---

“Shown” means that something public did it, once, under the conditions that its page names. It does not mean that every product here can do it.

**[Say where this is wrong](${REPO}/issues/new?template=challenge.yml&question=${encodeURIComponent('The nine tests')})** · First question: [${QUESTIONS[0].question}](${QUESTIONS[0].id}.md)
`, '../');

  const to = (href, name, alt) => `<a href="${href}">${picture(name, alt)}</a>`, nine = (k) => NINE.filter((t) => t[2] === k).map((t) => t[0]).join(' · ');
  out['README.md'] = `${to('questions/nine-tests.md', 'wall', 'A wall. Its bricks are called model, framework, vendor, session, server, browser and so on. They fall, and two sentences are left standing: Software was never the destination. Making capability accessible is.')}${to('#your-move', 'invite', 'Cross-examine me. Open a question. It says what was tried, what failed, and what nobody has shown yet. The colored lines show where the questions meet.')}${QUESTIONS.map((q) => to(`questions/${q.id}.md`, q.id, `${q.question} ${q.finding} ${LINES.filter((l) => q.id in l.stops).map((l) => l.name).join('. ')}.`)).join('')}${to('questions/nine-tests.md', 'heap', 'The bricks lie in a heap. This is where it landed. The sentence is still up there. Nine tests say what else has to survive when all of this is replaced.')}

I'm Randy Kendel. I founded [Boundry](https://boundry.company), and I build systems that turn intent into working software.

## Where the questions meet

Five things came up again and again, in different projects. Each link leads to what is behind it, how well it is shown, and what it does not show.

${LINES.map((l) => `${l.mark} **${l.name}.** ${Object.entries(l.stops).map(([id, says]) => `${says.replace(']', `](questions/${id}.md)`)}`).join(' ')}`).join('\n\n')}

## What has to survive

Nine things happen to software sooner or later. The Durable Representation Manifesto has a test for each of them, and this is how far the public evidence gets:

${Object.entries(STATE).map(([k, [mark, says]]) => `${mark} **${says}:** ${nine(k)}`).join('<br>\n')}

[The nine tests, and what is still missing →](questions/nine-tests.md)

## Your move

- **[Find the changes that got past 19 tests](evidence/cent.md#five-changes-to-one-line).** One line adds two numbers. Here are five changes to it. Decide which ones the tests notice, and then open the answers.
- **[Get a wrong line past](evidence/check.md#change-a-line-yourself).** Fork this repository, turn its workflows on, and change one line with GitHub's pencil. The original tests run on it.
- **[Say where this is wrong](${REPO}/issues/new?template=challenge.yml).** It becomes a public issue.
- **[Run an experiment again](${REPO}/issues/new?template=run.yml).** Open an issue, and the result is posted in it.

<sub>**What you can't check here:** much of this work is private, and a description of it is not evidence. [What is public about it, and what is missing](evidence/private.md) · [How to check the rest](evidence/check.md) · [The repositories behind the answers](evidence/repositories.md)</sub>
`;
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.replace(/\n{3,}/g, '\n\n')]));
}
