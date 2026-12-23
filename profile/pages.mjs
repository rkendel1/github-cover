// The words around the plates. Only what GitHub renders: links, images, <picture>, <details> and code.
import { day } from './state.mjs';
const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const picture = (name, alt, base) => `<picture><source media="(max-width: 700px)" srcset="${base}assets/${name}-narrow.svg"><img src="${base}assets/${name}.svg" width="100%" alt="${attr(alt)}"></picture>`;
const issue = (repo, template, title) => `https://github.com/${repo}/issues/new?template=${template}.yml&title=${encodeURIComponent(title)}`;
const blob = (x, path, a, b) => `https://github.com/${x.repo}/blob/${x.commit}/${path}${a ? `#L${a}${b && b !== a ? `-L${b}` : ''}` : ''}`;
const lang = (p) => ({ ts: 'ts', mjs: 'js', rs: 'rust', py: 'python' }[p.split('.').at(-1)] ?? '');
const run = (c, ctx) => issue(ctx.repo, 'rerun', `Re-run exhibit ${c.proof.id}`);
/** Shown until the words have been approved. */
export const draftNote = '> [!NOTE]\n> **Draft for review.** Not approved and not published.\n';

const QUESTIONS = [['move', 'Is it still the same software when it moves?'], ['know', 'It said it was done. Was it?'], ['doubt', 'How sure is 51%?'], ['compose', 'What still works when you take something away?']];
export function readme(ctx) {
  const plate = picture('open', ctx.open ?? '', ''), to = (p, t) => (ctx.site ? `[${t}](${ctx.site}${p})` : t);
  return `<!-- Written by profile/build.mjs. Edit profile/pages.mjs, not this file. -->
${ctx.draft ? `${draftNote}\n` : ''}${ctx.site ? `<a href="${ctx.site}">${plate}</a>` : plate}

I'm Randy Kendel. I founded [Boundry](https://boundry.company), and I build systems that turn intent into working software.

This page is only the door. Behind it, you can change a line of real code and see what notices, take an application apart while it runs, and argue with an engineering decision. All of it happens in your browser. Most of the work is in private repositories, so the site also says what you can check for yourself and what you can't.

### ${ctx.site ? `[Come in and break something](${ctx.site})` : 'The site is not published yet'}
${ctx.site ? '' : '\nTo open it from a copy of this repository, with Node 22 or later: `npm ci --ignore-scripts && npm run dev`\n'}
${ctx.site ? 'Or start with a question:' : 'It starts from four questions:'}

${QUESTIONS.map(([p, q]) => `- ${to(`${p}/`, q)}`).join('\n')}

<sub>Staying on GitHub? Each of these seven repositories has a test that you can run from here, and then watch fail on purpose: ${ctx.exhibits ?? ''}. · [How this is made](docs/how-it-works.md) · [Career](https://www.randykendel.com)</sub>
`;
}

export function proofPage(c, cases, ctx) {
  const { proof, exhibit: x, excerpt: e, result: r } = c, next = cases[(cases.indexOf(c) + 1) % cases.length];
  const code = (k) => `${proof[k].says}\n\n\`\`\`${lang(e[k].path)}\n${e[k].code}\n\`\`\`\n\n[${e[k].path}, lines ${e[k].from}–${e[k].to}](${blob(x, e[k].path, e[k].from, e[k].to)})`;
  const fold = (title, body) => `<details>\n<summary><b>${title}</b></summary>\n\n<br>\n\n${body}\n\n</details>\n`;
  return `<!-- Written by profile/build.mjs. Edit proofs/proofs.json instead. -->
[← Randy Kendel](../README.md)

${ctx.draft ? `${draftNote}\n` : ''}${picture(`proof-${proof.id}`, c.alt, '../')}

${proof.how}

## Watch it fail

This is the line that gets broken. ${x.sabotage.says}

\`\`\`diff
- ${x.sabotage.find}
+ ${x.sabotage.replace}
\`\`\`

| | What happens | The tests |
| --- | --- | --- |
| **As written** | ${proof.holds} | ${r ? `${r.intact.passed} pass` : 'Not run yet'} |
| **With that line broken** | ${proof.broken.replace(/\.$/, '')} | ${r ? `${r.sabotaged.failed} fail` : 'Not run yet'} |

${r ? `Caught by:\n\n${proof.tests.map((t) => `- \`${t}\``).join('\n')}\n\n` : ''}${r ? `Last run that passed and caught the break: ${day(r.at)}${r.url ? `, [on GitHub](${r.url})` : ''}.\n\n` : ''}**Shown with:** ${proof.shown.charAt(0).toLowerCase()}${proof.shown.slice(1)}.${proof.more ? ` ${proof.more.says} [${proof.more.label}](${proof.more.url}).` : ''}

${proof.note ? `**How to read this.** ${proof.note}\n\n` : ''}Part of a larger idea: *${proof.idea.replace(/\.$/, '')}*. This test shows the property above, not the whole idea.

### [▶ Run it yourself](${run(c, ctx)})

You need a GitHub account. The link opens a form that is already filled in, and you press Create. The answer arrives as a comment, usually within ten minutes.

## Read it

${fold('The code', code('implementation'))}
${fold('The test', code('test'))}
${fold('Run it on your own computer', `Needs Git and ${x.needs}.\n\n\`\`\`sh\ngit clone https://github.com/${x.repo} && cd ${x.repo.split('/')[1]}\ngit checkout ${x.commit.slice(0, 12)}\n${[...x.setup, ...x.test, ...(x.measure ? [x.measure] : [])].join('\n')}\n\`\`\``)}
**[Next: ${next.proof.proves}](${next.file})** · [Ask about this](${issue(ctx.repo, 'question', `About ${proof.name}: `)})
`;
}
