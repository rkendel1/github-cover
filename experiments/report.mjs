// What a run says on GitHub: the summary of a job, and a note at the line in question. Nothing here decides anything.
import { appendFileSync } from 'node:fs';
export const tests = (n) => `${n} test${n === 1 ? '' : 's'}`;
export const outcome = (r) => (r.result === 'caught' ? `**Caught** by ${tests(r.failed)}` : r.result === 'past' ? '**Got past** every test' : 'Did not build, so it shows nothing');
const code = (s) => `\`\` ${s.replaceAll('|', '\\|')} \`\``;
export function table(x, result) {
  const changed = (r) => (r.measured ? ` ${r.measured[0]} of ${r.measured[1]} results match.` : '');
  return `| The line | What happened |\n| --- | --- |\n| ${code(x.line)}<br>As written | ${result.written ? `${tests(result.written.passed)} pass.${changed(result.written)}` : 'It could not be run.'} |\n${result.wrong.map((r, i) => `| ${code(x.wrong[i].line)}<br>${x.wrong[i].says} | ${outcome(r)}.${changed(r)} |`).join('\n')}`;
}
export const summary = (x, result) => `## ${x.question}\n\n${x.repo ? `The tests of [\`${x.repo.split('/')[1]}\`](https://github.com/${x.repo}/tree/${x.commit})` : `The tests of \`${x.folder}\``}, run as they are and then with one line changed, in \`${x.file}\`.\n\n${table(x, result)}\n${result.wrong.some((r) => r.by?.length) ? `\n<details><summary>The tests that noticed</summary>\n\n${result.wrong.map((r, i) => (r.by?.length ? `- ${x.wrong[i].says}\n${r.by.map((n) => `  - \`${n}\``).join('\n')}` : '')).filter(Boolean).join('\n')}\n\n</details>\n` : ''}${result.error ? `\nIt stopped early: ${result.error}\n` : ''}`;
const safe = (s) => String(s).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A'), prop = (s) => safe(s).replace(/:/g, '%3A').replace(/,/g, '%2C');
/** A note that GitHub shows on the run, and beside the line when that line is part of a change. */
export const note = (level, title, text, at) => { if (process.env.GITHUB_ACTIONS) console.log(`::${level} ${at ? `file=${prop(at.file)},line=${at.line},` : ''}title=${prop(title)}::${safe(text)}`); };
export function report(x, result) {
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary(x, result));
  const n = (k) => result.wrong.filter((r) => r.result === k).length;
  note(result.error ? 'warning' : 'notice', x.question, result.error ?? `As written, ${tests(result.written.passed)} pass. Of ${result.wrong.length} wrong lines, ${n('caught')} were caught and ${n('past')} got past.`);
}
