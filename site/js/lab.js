import { loader, model } from './model.js';
import { runCoupled, runDeclared } from '../lab/apps.js';
import { due, prompt, tally } from '../lab/due.js';
import { examples, filter } from '../lab/filter.js';
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const line = (ok, title, text) => el('li', { className: ok ? '' : 'no' }, el('div', {}, el('b', { textContent: title }), el('span', { textContent: text })));

/* A. Capability and coupling */
const world = $('#world');
function drawWorld() {
  const f = new FormData(world), options = { storage: f.get('storage'), identity: f.has('identity'), currency: f.has('currency'), notify: f.has('notify') };
  for (const [id, run] of [['#coupled', runCoupled], ['#declared', runDeclared]]) {
    const rows = run(options), ok = rows.filter((r) => r.ok).length;
    $(id).replaceChildren(...rows.map((r) => line(r.ok, r.name, r.value)));
    $(`${id}-n`).textContent = `${ok} of ${rows.length} features work`;
  }
}
world.oninput = drawWorld; drawWorld();

/* B. A real WebAssembly module and its permissions */
const NAMES = { 'clock.minutes': 'Read the clock', 'notes.read': 'Read your note', 'network.send': 'Send data out' };
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const original = new Uint8Array(await (await fetch(new URL('../lab/guest.wasm', import.meta.url))).arrayBuffer());
const expected = $('#guest').dataset.sha256;
const wants = WebAssembly.Module.imports(await WebAssembly.compile(original)).map((i) => `${i.module}.${i.name}`);
$('#asks').textContent = wants.map((w) => NAMES[w].toLowerCase()).join(', ');
async function runGuest() {
  const f = new FormData($('#guest')), bytes = original.slice(), log = [], out = $('#guest-log'), say = (t) => { $('#guest-verdict').textContent = t; };
  if (f.has('tamper')) bytes[103] ^= 1; // The address where it keeps the time: 0 becomes 1. A test checks that this is still the right byte.
  const digest = hex(await crypto.subtle.digest('SHA-256', bytes));
  if (digest !== expected && !f.has('careless')) {
    out.replaceChildren(line(false, 'Identity check', `Expected ${expected.slice(0, 12)}…, got ${digest.slice(0, 12)}…`), line(false, 'Program', 'Never loaded.'));
    return say('Refused. This is not the program that was approved.');
  }
  log.push(line(digest === expected, 'Identity check', digest === expected ? `Matches ${digest.slice(0, 12)}…` : 'Did not match. You told the host to run it anyway.'));
  const note = f.get('note') || ' ', sent = []; let memory; const text = (p, n) => new TextDecoder().decode(new Uint8Array(memory.buffer, p, Math.max(0, n)));
  const real = {
    'clock.minutes': () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); },
    'notes.read': (p, max) => { const b = new TextEncoder().encode(note).slice(0, max); new Uint8Array(memory.buffer).set(b, p); return b.length; },
    'network.send': (p, n) => { sent.push(text(p, n)); return n; }, // The host keeps it. Nothing leaves this page.
  };
  const imports = {}, asked = [];
  for (const w of wants) {
    const [m, n] = w.split('.'), rule = f.get(w); if (rule === 'absent') continue;
    (imports[m] ??= {})[n] = (...a) => { const r = rule === 'allow' ? real[w](...a) : -1; asked.push([w, rule, r]); return r; };
  }
  try {
    const instance = await WebAssembly.instantiate(await WebAssembly.compile(bytes), imports);
    memory = instance.exports.memory; const code = instance.exports.run();
    for (const [w, rule] of asked) log.push(line(rule === 'allow', NAMES[w], rule === 'allow' ? (w === 'network.send' ? `Allowed. It tried to send: “${sent.at(-1)}”` : 'Asked and allowed.') : 'Asked. The host said no.'));
    for (const w of wants) if (!asked.some(([x]) => x === w)) log.push(line(false, NAMES[w], 'Never asked, because an earlier answer stopped it.'));
    const mins = new DataView(memory.buffer).getInt32(0, true), clock = mins < 0 ? 'It could not even tell the time.' : mins >= 1440 ? `It says the time is ${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}. One bit is different, and nothing complained.` : `It told the time, ${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}.`;
    say(`${clock} ${['It never saw your note.', 'It read your note, and could not send it.', 'It read your note and sent it.'][code] ?? `It returned ${code}, which means nothing.`}`);
  } catch (e) {
    const m = e.message.replace(/^WebAssembly\.\w+\(\):\s*/, '');
    log.push(line(false, 'Program', `The browser's WebAssembly engine said: ${m}`));
    say(e instanceof WebAssembly.LinkError || /import/i.test(e.message) ? 'It never started. Something it needs does not exist here.' : 'It broke. This is why the identity check comes first.');
  }
  out.replaceChildren(...log);
}
$('#guest').oninput = runGuest; $('#guest').onsubmit = (e) => { e.preventDefault(); runGuest(); }; runGuest();

/* C. Deterministic and probabilistic */
const task = $('#task'), SAMPLES = 8;
function drawDue() {
  const text = task.value, t = performance.now(); let r; for (let i = 0; i < 1000; i++) r = due(text); const ms = (performance.now() - t) / 1000;
  $('#code-answer').textContent = r.ok ? r.date : 'It will not answer.';
  $('#code-how').textContent = r.ok ? `The same answer 1,000 times out of 1,000. About ${ms < 0.01 ? 'a hundredth of a millisecond or less' : `${ms.toFixed(2)} ms`} each.` : `${r.why} The same refusal 1,000 times out of 1,000.`;
}
function drawTally(rows, n, tail) {
  const right = due(task.value);
  $('#model-out').replaceChildren(el('p', { className: 'verdict', textContent: rows.length === 1 ? `One answer, ${n} times` : `${rows.length} different answers in ${n} tries` }),
    el('div', { className: 'scroll' }, el('table', {}, el('tbody', {}, ...rows.map(([a, k]) => el('tr', {}, el('td', { textContent: a }), el('td', { textContent: `${k} of ${n}`, className: 'count' }), el('td', { textContent: right.ok ? (a.includes(right.date) ? 'matches the code' : 'wrong') : 'a guess' })))))), el('p', { className: 'quiet', textContent: tail }));
}
const recorded = JSON.parse($('#recorded').textContent);
function drawRecorded() {
  const r = recorded.cases.find((c) => c.text === task.value);
  if (r) drawTally(r.tally, r.n, `Recorded ${recorded.when} with ${recorded.model} on ${recorded.where}. Load the model to run it yourself.`);
  else $('#model-out').replaceChildren(el('p', { className: 'quiet', textContent: 'No recording for your own words. Load the model to try them.' }));
}
async function sample() {
  const b = $('#sample'), text = task.value, answers = []; b.disabled = true; let ms = 0;
  try { for (let i = 0; i < SAMPLES; i++) { b.textContent = `Asking, ${i + 1} of ${SAMPLES}…`; let a = ''; const r = await model.generate(prompt(text), { onText: (t) => { a += t; }, temperature: 0.8, max: 24 }); ms += r.ms; answers.push(a); drawTally(tally(answers), answers.length, `Live, on this device. ${(ms / answers.length / 1000).toFixed(1)} seconds each.`); } }
  catch (e) { $('#model-out').append(el('p', { textContent: `It stopped: ${e.message}` })); }
  b.disabled = false; b.textContent = `Ask it ${SAMPLES} more times`;
}
for (const b of document.querySelectorAll('[data-task]')) b.onclick = () => { task.value = b.dataset.task; task.oninput(); };
task.oninput = () => { drawDue(); if (model.state !== 'ready') drawRecorded(); else $('#model-out').replaceChildren(); };
task.oninput();
$('#sample').onclick = sample;
loader($('#lab-model'), { verb: 'Load the model', onReady: () => { $('#lab-model').hidden = true; $('#sample').hidden = false; sample(); } });

/* D. The Randy filter */
const idea = $('#idea');
function judge() {
  const { words, findings } = filter(idea.value), out = $('#findings');
  if (words < 8) return out.replaceChildren(el('p', { className: 'quiet', textContent: 'Give it at least a sentence or two.' }));
  out.replaceChildren(el('p', { className: 'verdict', textContent: findings.length ? `${findings.length} ${findings.length === 1 ? 'thing' : 'things'} to ask about` : 'It found nothing to ask about' }),
    ...(findings.length ? findings.map((f) => { const d = el('div', { className: 'find' }, el('h3', { textContent: f.title })); if (f.quotes.length) { const p = el('p', { textContent: 'You wrote: ' }); f.quotes.forEach((q, i) => p.append(i ? ', ' : '', el('mark', { textContent: q }))); d.append(p); } d.append(el('p', { className: 'quiet', textContent: f.ask })); return d; }) : [el('p', { textContent: 'That means no rule matched. It does not mean the idea is good.' })]));
}
$('#filter').onsubmit = (e) => { e.preventDefault(); judge(); };
for (const b of document.querySelectorAll('[data-idea]')) b.onclick = () => { idea.value = examples[b.dataset.idea]; judge(); };
document.documentElement.dataset.lab = 'ready';
