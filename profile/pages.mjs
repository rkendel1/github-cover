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

export function readme(cases, ctx) {
  const door = ([n, ...words]) => { const p = picture(n, words.join('. '), ''); return ctx.site ? `<a href="${ctx.site}${n === 'interrogate' ? '' : `${n}/`}">${p}</a>` : p; };
  return `<!-- Written by profile/build.mjs from proofs/, exhibits/ and record/. Edit those, not this file. -->
${ctx.draft ? `${draftNote}\n` : ''}${picture('open', ctx.open, '')}

I'm Randy Kendel. I founded [Boundry](https://boundry.company), and I build systems that turn intent into working software.

Below are seven demonstrations, one for each repository. **Each one says what its test shows, and you can run that test from this page.** GitHub runs it, breaks one line of the code on purpose, and runs it again, so you can see whether the test notices.

${cases.map((c) => `<a href="proofs/${c.file}">${picture(`proof-${c.proof.id}`, c.alt, '')}</a>\n\n**[See how it works](proofs/${c.file})** · [Run it yourself](${run(c, ctx)}) · [Repository](https://github.com/${c.exhibit.repo})\n`).join('\n<br>\n\n')}
<br>

${ctx.doors.map(door).join('\n\n')}

[More work](docs/work.md) · [Boundry](https://boundry.company) · [Career](https://www.randykendel.com) · [How this page works](docs/how-it-works.md)
`;
}

export function proofPage(c, cases, ctx) {
  const { proof, exhibit: x, excerpt: e, result: r } = c, next = cases[(cases.indexOf(c) + 1) % cases.length];
  const code = (k) => `${proof[k].says}\n\n\`\`\`${lang(e[k].path)}\n${e[k].code}\n\`\`\`\n\n[${e[k].path}, lines ${e[k].from}–${e[k].to}](${blob(x, e[k].path, e[k].from, e[k].to)})`;
  const fold = (title, body) => `<details>\n<summary><b>${title}</b></summary>\n\n<br>\n\n${body}\n\n</details>\n`;
  return `<!-- Written by profile/build.mjs. Edit proofs/proofs.json instead. -->
[← All seven](../README.md)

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
