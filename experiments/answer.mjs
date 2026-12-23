// Answers a visitor on their own issue. Everything it writes comes from this file, the experiments and checked numbers.
// It never repeats what the visitor wrote.
//   node experiments/answer.mjs <results-dir>     ASK, EXPERIMENT, EARLIER, RESULT and ISSUE come from the workflow
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { LIMITS } from './hear.mjs';
import { expected } from '../profile/state.mjs';
import { readResults, runUrl, say } from './record.mjs';
/** What to say, which labels to add, and whether the issue is finished. A failure stays open, where people can see it. */
export function answer({ ask, experiment, earlier, result, results, experiments }) {
  const closed = (text) => ({ text, labels: [], close: true });
  if (ask === 'unknown') return closed(`There is no experiment ${experiment}. They are numbered 1 to ${experiments.length}.`);
  if (ask === 'recent') return closed(`Experiment ${experiment} was run less than ${LIMITS.minutesBetweenRunsOfOne} minutes ago, so it was not run again. The result is in issue ${/^\d+$/.test(earlier) ? `#${earlier}` : 'list'}.`);
  if (ask === 'enough') return closed(`This was not run. Each person can start ${LIMITS.perPersonPerDay} runs a day. The commands are in \`experiments/experiments.json\`, and they work on any machine.`);
  if (ask === 'busy') return closed(`This was not run. The limit is ${LIMITS.everyonePerDay} runs a day for everyone together, or the count could not be read. The commands are in \`experiments/experiments.json\`, and they work on any machine.`);
  const r = results.find((x) => String(x.experiment) === String(experiment));
  if (!r && result === 'cancelled') return closed(`This was not run. Experiment ${experiment} was already running and another request took the place in the queue.`);
  if (!r) return { text: `**No result came back for experiment ${experiment}.** That is a fault in this page or in GitHub's runner, and not in the code under test. This stays open until someone has looked.`, labels: [`experiment-${experiment}`, 'no-result'], close: false };
  const x = experiments.find((e) => e.id === r.experiment), good = expected(r, x);
  return { text: say(r, x), labels: [`experiment-${experiment}`, good ? 'as-expected' : 'look-at-this'], close: good };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { ASK, EXPERIMENT, EARLIER, RESULT, ISSUE, GH_TOKEN, GITHUB_REPOSITORY, GITHUB_API_URL } = process.env;
  if (!/^[1-9]\d*$/.test(ISSUE ?? '') || !/^(?:[1-9]|10)$/.test(EXPERIMENT ?? '')) throw new Error('not an issue or not an experiment');
  const { experiments } = JSON.parse(readFileSync(new URL('./experiments.json', import.meta.url), 'utf8'));
  const a = answer({ ask: ASK, experiment: EXPERIMENT, earlier: EARLIER, result: RESULT, results: readResults(process.argv[2], experiments, { url: runUrl() }), experiments });
  const send = async (method, path, body) => {
    const r = await fetch(`${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/issues/${ISSUE}${path}`, { method, headers: { authorization: `Bearer ${GH_TOKEN}`, accept: 'application/vnd.github+json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(`${method} ${path}: ${r.status}`);
  };
  await send('POST', '/comments', { body: a.text });
  if (a.labels.length) await send('POST', '/labels', { labels: a.labels });
  if (a.close) await send('PATCH', '', { state: 'closed' });
}
