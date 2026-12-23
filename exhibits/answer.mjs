// Answers a visitor on their own issue. Everything it writes comes from this file, the exhibits and checked numbers.
// It never repeats what the visitor wrote.
//   node exhibits/answer.mjs <results-dir>     ASK, EXHIBIT, EARLIER, RESULT and ISSUE come from the workflow
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { LIMITS } from './hear.mjs';
import { readResults, runUrl, say } from './record.mjs';
/** What to say, which labels to add, and whether the issue is finished. A failure stays open, where people can see it. */
export function answer({ ask, exhibit, earlier, result, results, exhibits }) {
  const closed = (text) => ({ text, labels: [], close: true });
  if (ask === 'unknown') return closed(`There is no exhibit ${exhibit}. They are numbered 1 to ${exhibits.length}.`);
  if (ask === 'recent') return closed(`Exhibit ${exhibit} was run less than ${LIMITS.minutesBetweenRunsOfOneExhibit} minutes ago, so it was not run again. The result is in issue ${/^\d+$/.test(earlier) ? `#${earlier}` : 'list'}.`);
  if (ask === 'enough') return closed(`This was not run. Each person can start ${LIMITS.perPersonPerDay} runs a day. The commands are in \`exhibits/exhibits.json\`, and they work on any machine.`);
  if (ask === 'busy') return closed(`This was not run. The limit is ${LIMITS.everyonePerDay} runs a day for everyone together, or the count could not be read. The commands are in \`exhibits/exhibits.json\`, and they work on any machine.`);
  const r = results.find((x) => String(x.exhibit) === String(exhibit));
  if (!r && result === 'cancelled') return closed(`This was not run. Exhibit ${exhibit} was already running and another request took the place in the queue.`);
  if (!r) return { text: `**No result came back for exhibit ${exhibit}.** That is a fault in this page or in GitHub's runner, and not in the code under test. This stays open until someone has looked.`, labels: [`exhibit-${exhibit}`, 'no-result'], close: false };
  const good = Boolean(r.intact?.ok && r.sabotaged?.noticed);
  return { text: say(r, exhibits.find((e) => e.id === r.exhibit)), labels: [`exhibit-${exhibit}`, good ? 'held' : 'failed'], close: good };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { ASK, EXHIBIT, EARLIER, RESULT, ISSUE, GH_TOKEN, GITHUB_REPOSITORY, GITHUB_API_URL } = process.env;
  if (!/^[1-9]\d*$/.test(ISSUE ?? '') || !/^[1-9]$/.test(EXHIBIT ?? '')) throw new Error('not an issue or not an exhibit');
  const { exhibits } = JSON.parse(readFileSync(new URL('./exhibits.json', import.meta.url), 'utf8'));
  const a = answer({ ask: ASK, exhibit: EXHIBIT, earlier: EARLIER, result: RESULT, results: readResults(process.argv[2], exhibits, { url: runUrl() }), exhibits });
  const send = async (method, path, body) => {
    const r = await fetch(`${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/issues/${ISSUE}${path}`, { method, headers: { authorization: `Bearer ${GH_TOKEN}`, accept: 'application/vnd.github+json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`${method} ${path}: ${r.status}`);
  };
  await send('POST', '/comments', { body: a.text });
  if (a.labels.length) await send('POST', '/labels', { labels: a.labels });
  if (a.close) await send('PATCH', '', { state: 'closed' });
}
