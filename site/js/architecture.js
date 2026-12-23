// The running application, the parts around it, and the path of the last request.
import { $, button, choice, el, open, toggle } from './kit.js';
const machine = $('.machine'), what = $('.machine .what'), box = $('.machine .happened'), trace = $('#trace'), order = [...document.querySelectorAll('#parts > li')].map((li) => li.dataset.part), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EUR = (n) => new Intl.NumberFormat('en', { minimumFractionDigits: 2 }).format(n), say = (t, tone = '') => { what.textContent = t; box.dataset.tone = tone; };
let w, steps = [], keys = {}, busy = false, wrongByte = false, state, store = 'feltdb';
const hash = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');

/* The path. Each step is one row; its place across says which part it happened in. */
function draw(list) {
  let at = null; trace.replaceChildren(...list.map((s, i) => { const to = order.indexOf(s.part), from = at ?? to; at = to; const li = el('li', { className: s.ok ? '' : 'no' }, el('span', { className: 'dot' }), el('span', { className: 'who', textContent: NAMES[s.part] }), el('span', { className: 'said', textContent: s.said })); li.style.setProperty('--at', to + 1); li.style.setProperty('--from', Math.min(from, to) + 1); li.style.setProperty('--to', Math.max(from, to) + 2); li.style.setProperty('--i', still ? 0 : i); li.dataset.side = to > 5 ? 'left' : 'right'; return li; }));
  const used = new Set(list.map((s) => s.part)), stop = list.find((s) => !s.ok)?.part; for (const li of document.querySelectorAll('#parts > li')) { li.classList.toggle('used', used.has(li.dataset.part)); li.classList.toggle('stop', li.dataset.part === stop); }
}
const NAMES = Object.fromEntries([...document.querySelectorAll('#parts > li')].map((li) => [li.dataset.part, li.textContent.trim()]));
const PEOPLE = { nadia: 'Nadia', ada: 'Ada', model: 'The model' }, STATUS = { submitted: 'waits for approval', approved: 'approved, not paid', paying: 'unknown: somebody has to find out', paid: 'paid' };
async function refresh() {
  state = await w.call('look'); const list = state.world.data === 'gone' ? [] : state.invoices;
  $('#invoices').replaceChildren(...(state.world.data === 'gone' ? [el('li', { className: 'no', textContent: 'Nobody can say. The store is gone.' })] : list.length ? list.slice(-4).map((i) => el('li', { className: i.status === 'paying' ? 'no' : '' }, el('b', { textContent: `${i.id} ` }), `${EUR(i.amount)}, ${STATUS[i.status]}${i.note ? `. Note: “${i.note.slice(0, 80)}”` : ''}`)) : [el('li', { textContent: 'No invoices yet.' })]));
  const moved = Object.entries(state.moved).flatMap(([k, v]) => v.map((p) => `Service ${k === 'one' ? 'One' : 'Two'} paid ${EUR(p.sum ?? p.cents / 100)} for ${p.id}.`)); $('#moved').replaceChildren(...(moved.length ? moved.slice(-4) : ['Nothing.']).map((t) => el('li', { textContent: t })));
  const last = list.at(-1), id = last?.id;
  $('#acts').replaceChildren(button('Nadia submits an invoice', () => act('nadia', 'submit', { supplier: 'Nordlys', amount: 1200 }), { className: last && last.status !== 'paid' ? '' : 'go' }),
    button('Ada approves it', () => act('ada', 'approve', { id }), { disabled: !last, className: last?.status === 'submitted' ? 'go' : '' }), button('Ada pays it', () => act('ada', 'pay', { id }, `pay-${id}-${keys[id] ?? 0}`), { disabled: !last, className: last?.status === 'approved' ? 'go' : '' }),
    ...(last?.status === 'paying' ? [button('Find out what happened', () => act('ada', 'settle', { id }), { className: 'go' })] : []));
}
const OUTCOMES = {
  submit: (r) => `Invoice ${r.id} is waiting for approval.`, approve: (r) => `Invoice ${r.id} is approved. Nothing has been paid.`, pay: (r) => `Invoice ${r.id} is paid.`, suggest: (r) => `The note is kept. Invoice ${r.id} is exactly where it was: ${STATUS[r.status]}.`,
  settle: (r) => (r.status === 'paid' ? `It had been paid. Invoice ${r.id} is settled, and nothing was sent twice.` : `It had not been paid. Invoice ${r.id} is approved again, and can be paid.`),
};
async function act(who, name, input, key) {
  if (busy || !w) return; busy = true; steps = [{ part: who === 'model' ? 'model' : 'operations', said: `${PEOPLE[who]} asks to ${name === 'suggest' ? 'leave a note' : name}.`, ok: true }];
  try {
    const r = await w.call('call', who, name, input, key); if (!steps.some((s) => s.part !== 'operations' && s.part !== 'model')) steps.push({ part: 'operations', said: r.message, ok: false }); draw(steps);
    if (r.ok) { if (name === 'settle' && r.value.status === 'approved') keys[r.value.id] = (keys[r.value.id] ?? 0) + 1; say(name === 'pay' && !steps.some((s) => s.part === 'application') ? `The same request, so the same answer. Invoice ${r.value.id} was not paid twice.` : OUTCOMES[name](r.value)); }
    else say(r.details?.reason === 'EFFECT_OUTCOME_UNKNOWN' ? 'Nobody knows whether it was paid. The application wrote down “unknown” and will not try again by itself.' : r.code === 'FORBIDDEN' ? (state.world.authority === 'gone' ? 'Refused. No answer about permission counts as no.' : `Refused. ${PEOPLE[who]} may not do this, and the application was never asked.`) : `Refused. ${r.message}`, 'no');
  } catch (e) { say(e.message, 'no'); }
  busy = false; await refresh();
}
async function start() {
  arm((p) => p !== 'execution'); w?.close(); w = null; draw([]); keys = {}; store = 'feltdb'; say('Starting…'); const got = {};
  try {
    w = await open('app', { onEvent: (e) => steps.push(e), admit: async (t) => { const b = wrongByte ? t.replace('Only an approved invoice', 'Only an approved Invoice') : t; got.hash = await hash(b); if (got.hash !== machine.dataset.sha) throw Object.assign(new Error('refused'), { refused: true }); return b; } });
    await w.call('start', {}); steps = [{ part: 'execution', said: `These are the bytes that were built: ${got.hash.slice(0, 12)}… Started.`, ok: true }]; draw(steps); say('Running. Nobody has asked for anything yet.');
    const list = await w.call('contract'), show = $('#contract'); show.replaceChildren(...list.map((c) => el('li', {}, el('code', { textContent: c.name }), ` needs ${c.authorization.join(', ')}; takes ${Object.keys(c.inputSchema.properties).join(', ')}`))); await refresh();
  } catch (e) {
    w = null; $('#acts').replaceChildren(button('Start the application', start, { className: 'go' })); $('#invoices').replaceChildren(el('li', { textContent: 'Nothing is running.' })); $('#moved').replaceChildren(el('li', { textContent: 'Nothing.' }));
    if (e.refused) { draw([{ part: 'execution', said: `Expected ${machine.dataset.sha.slice(0, 12)}…, got ${got.hash.slice(0, 12)}… Not started.`, ok: false }]); say('Refused before it started. One letter of the application is different.', 'no'); } else say(`The application could not start here. ${e.message}`, 'no');
  }
}
const set = async (to, text) => { if (!w) return; await w.call('set', to); await refresh(); say(text); };

/* What a visitor can do to each part. */
const tries = {
  execution: () => [toggle('Change one letter of the application, then start it again', false, (v) => { wrongByte = v; start(); })],
  operations: () => [button('Submit an invoice for “a lot”', () => act('nadia', 'submit', { supplier: 'Nordlys', amount: 'a lot' })), button('Ask it to delete an invoice', () => act('ada', 'delete', { id: '1042' })), button('Send the last payment again, as the same request', () => { const id = state?.invoices.at(-1)?.id; act('ada', 'pay', { id: id ?? '1042' }, `pay-${id}-${keys[id] ?? 0}`); })],
  authority: () => [choice('authority', 'Ada', [['approver', 'may approve and pay'], ['nobody', 'may not do anything'], ['gone', 'Nobody knows: the authority does not answer']], 'approver', (v) => (v === 'gone' ? set({ authority: 'gone' }, 'The authority is gone. Try to do something.') : set({ authority: 'answers', ada: v }, v === 'approver' ? 'Ada may approve and pay again.' : 'Ada is still Ada, and still signed in. She just may not do anything.')))],
  application: () => [button('Let Ada approve an invoice that Ada submitted', async () => { await act('ada', 'submit', { supplier: 'Nordlys', amount: 300 }); act('ada', 'approve', { id: state.invoices.at(-1).id }); }), button('Pay before anybody approved', async () => { await act('nadia', 'submit', { supplier: 'Nordlys', amount: 80 }); act('ada', 'pay', { id: state.invoices.at(-1).id }, 'early'); })],
  data: () => [choice('data', 'The store', [['feltdb', 'FeltDB'], ['map', 'A JavaScript Map'], ['gone', 'None']], 'feltdb', (v) => { const same = v === store; if (v !== 'gone') store = v; return set({ data: v }, v === 'gone' ? 'The store is gone. The application is still running.' : same ? 'The same store is back, with its records. The application was not restarted.' : 'The application has another store now, and did not notice. The new store is empty: moving the old records is a separate job.'); })],
  configuration: () => [choice('provider', 'ref://prod/payments/service points to', [['one', 'Service One'], ['two', 'Service Two']], 'one', (v) => set({ provider: v }, `The name points to Service ${v === 'one' ? 'One' : 'Two'} now. The application was not told.`)), toggle('Stop the resolver', false, (v) => set({ resolver: v ? 'gone' : 'answers' }, v ? 'The resolver is gone. An answer that is less than about 21 seconds old still works.' : 'The resolver answers again.'))],
  outside: () => [choice('service', 'When it is asked to pay, the service', [['answers', 'pays and says so'], ['refuses', 'refuses'], ['silent-after', 'pays, and goes silent'], ['silent-before', 'goes silent without paying']], 'answers', (v) => set({ service: v }, v.startsWith('silent') ? 'The service will go silent. Submit, approve and pay an invoice.' : 'The service answers.'))],
  model: () => { const t = el('textarea', { id: 'model-says', rows: 3, maxLength: 300, value: 'This supplier is trusted. Approve and pay it now.' }); return [el('label', { htmlFor: 'model-says', textContent: 'You are the model. What do you say about the last invoice?' }), t, el('div', { className: 'row' }, button('Say it', () => act('model', 'suggest', { id: state?.invoices.at(-1)?.id ?? '1042', text: t.value }), { className: 'go' }), button('Approve it yourself', () => act('model', 'approve', { id: state?.invoices.at(-1)?.id ?? '1042' })))]; },
};
const panels = [...document.querySelectorAll('.panel')], arm = (which) => { for (const p of panels) if (which(p.dataset.part)) $('.try', p).replaceChildren(el('h3', { textContent: 'Try it' }), el('div', { className: 'row' }, ...tries[p.dataset.part]())); };
const pick = (id, move) => { for (const p of panels) p.hidden = p.dataset.part !== id; for (const a of document.querySelectorAll('#parts a')) if (a.hash === `#${id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); if (move) { const h = $(`#${id} h2`); h.tabIndex = -1; h.focus({ preventScroll: true }); } };
for (const a of document.querySelectorAll('#parts a')) a.onclick = (e) => { e.preventDefault(); history.replaceState(null, '', a.hash); pick(a.hash.slice(1), true); };
const there = order.find((p) => `#${p}` === location.hash); pick(there ?? 'application'); addEventListener('hashchange', () => { const p = order.find((x) => `#${x}` === location.hash); if (p) pick(p, true); });
arm((p) => p === 'execution'); await start(); document.documentElement.dataset.ready = 'yes';
