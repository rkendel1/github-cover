// Decides what a visitor's issue is asking for, and whether it may run now. Prints lines for $GITHUB_OUTPUT.
// Only the title is read, and only one exact form counts. All that survives of it is a number from 1 to 10.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
export const LIMITS = { minutesBetweenRunsOfOne: 60, perPersonPerDay: 3, everyonePerDay: 30 };
export function hear(title, experiments) {
  const m = /^\s*run experiment ([1-9]|10)\s*$/i.exec(title);
  if (!m) return { ask: 'none', experiment: '' };
  return { ask: experiments.some((e) => String(e.id) === m[1]) ? 'run' : 'unknown', experiment: m[1] };
}
/** The limits. They count GitHub's own list of runs, because a visitor can rename an issue but not a run.
    If the list is missing or too long to read whole, the answer is no.
    history: { total, runs: [{ number, actor, conclusion }] } for the last 24 hours. earlier: { issue, at } or null. */
export function limit({ number, actor, history, earlier, now = Date.now() }) {
  if (earlier && now - Date.parse(earlier.at) < LIMITS.minutesBetweenRunsOfOne * 60_000) return { ask: 'recent', earlier: earlier.issue };
  if (!history || history.total > history.runs.length) return { ask: 'busy' };
  const before = history.runs.filter((r) => r.number < number && r.conclusion !== 'skipped');
  if (before.length >= LIMITS.everyonePerDay) return { ask: 'busy' };
  if (before.filter((r) => r.actor === actor).length >= LIMITS.perPersonPerDay) return { ask: 'enough' };
  return { ask: 'run' };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { experiments } = JSON.parse(readFileSync(new URL('./experiments.json', import.meta.url), 'utf8')), event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const api = async (path) => {
    const r = await fetch(`${process.env.GITHUB_API_URL}/repos/${process.env.GITHUB_REPOSITORY}/${path}`, { headers: { authorization: `Bearer ${process.env.GH_TOKEN}`, accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(20_000) });
    if (!r.ok) throw new Error(`${r.status} for ${path}`); return r.json();
  };
  let h = hear(event.issue.title, experiments), earlier = '';
  if (h.ask === 'run') {
    let history = null, last = null;
    try {
      const since = new Date(Date.now() - 86_400_000).toISOString().slice(0, 19) + 'Z';
      const list = await api(`actions/workflows/visitor.yml/runs?event=issues&per_page=100&created=${encodeURIComponent(`>=${since}`)}`);
      history = { total: list.total_count, runs: list.workflow_runs.map((r) => ({ number: r.run_number, actor: r.actor?.login, conclusion: r.conclusion })) };
      const [i] = await api(`issues?state=all&labels=experiment-${h.experiment}&sort=created&direction=desc&per_page=1`);
      if (i) last = { issue: i.number, at: i.created_at };
    } catch (e) { console.error(`The limits could not be read, so nothing runs: ${e.message}`); history = null; }
    const l = limit({ number: Number(process.env.GITHUB_RUN_NUMBER), actor: event.issue.user.login, history, earlier: last });
    h = { ...h, ask: l.ask }; earlier = l.earlier ?? '';
  }
  console.log(`ask=${h.ask}\nexperiment=${h.experiment}\nearlier=${earlier}\nlist=${JSON.stringify(h.ask === 'run' ? experiments.filter((x) => String(x.id) === h.experiment).map(({ id, question }) => ({ id, question })) : [])}`);
}
