// A client that keeps running while the visitor changes what a name points to. One mark is one request of the application.
import { button, choice, el, line, open, tests, toggle } from '../kit.js';
const WAYS = { one: { provider: 'provider-one', model: 'model-a', key: 'first' }, two: { provider: 'provider-two', model: 'model-b', key: 'second' } };
export default async function ({ stage, happened, lines }) {
  const strip = el('ol', { className: 'strip', 'aria-hidden': 'true' }), now = el('p', { className: 'now' }); let w, timer, target, busy = false, moved = null, running = false, first;
  const point = choice('provider-to', 'ref://prod/chat/model points to', [['one', 'Provider one'], ['two', 'Provider two']], 'one', async (v) => { target = v; moved = performance.now(); try { await w.call('point', WAYS[v]); } catch {} });
  const mute = toggle('Hold back the notices of a change', false, (v) => w?.call('mute', v)), stop = toggle('Stop the resolver', false, (v) => w?.call('stop', v)), pause = button('Pause', () => (running ? halt() : go()));
  const editor = line(lines.provider, { onchange: () => restart(), label: 'When the client may use what it already has', choices: [['Keep the first answer, as in the GitHub fault', lines.provider.ours], ['Never keep anything', 'false']] });
  stage.append(el('div', { className: 'two' }, el('div', {}, point, mute, stop), el('div', {}, now, strip, el('p', { className: 'row' }, pause))), editor);
  const mark = (c, t) => { strip.append(el('li', { className: c, title: t })); while (strip.children.length > 60) strip.firstChild.remove(); };
  const tick = async () => {
    if (busy) return; busy = true;
    try {
      const r = await w.call('ask'), is = r.provider === 'provider-one' ? 'one' : 'two', behind = is !== target; mark(behind ? `${is} old` : is, r.provider);
      now.replaceChildren(el('b', { textContent: r.provider }), el('span', { textContent: ` ${r.model}, ${r.key ? `key ${r.key}` : 'no key: it is never kept, and the resolver does not answer'}` }));
      const from = r.requests ? 'It asked the resolver.' : 'It used what it already had.';
      happened(behind ? `The client still uses ${r.provider}. The name points to ${WAYS[target].provider}. ${from}` : moved && performance.now() - moved < 4000 && is === target && first !== is ? `Switched to ${r.provider}, with its own key, while running. Nothing was restarted.` : `The client uses ${r.provider}. ${from}`, behind ? 'no' : ''); if (!moved) first = is;
    } catch (e) { mark('none', 'no answer'); now.textContent = 'No provider'; happened('The resolver has been silent for longer than the last answer may be used, so the client has nothing to work with.', 'no'); }
    busy = false;
  };
  const go = () => { running = true; pause.textContent = 'Pause'; timer = setInterval(tick, 700); tick(); }, halt = () => { running = false; pause.textContent = 'Continue'; clearInterval(timer); };
  const restart = async () => {
    clearInterval(timer); w?.close(); strip.replaceChildren(); target = first = 'one'; moved = null; busy = false; for (const i of stage.querySelectorAll('input[type=checkbox]')) i.checked = false; point.querySelector('input').checked = true;
    try { w = await open('provider', { edit: editor.value, limit: 6000 }); await w.call('begin', { ttlSeconds: 8, maxStaleSeconds: 6 }); go(); } catch (e) { happened(e.broken ? 'JavaScript cannot read this line any more.' : e.message, 'no'); }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && running) halt(); });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && running) halt(); }).observe(stage);
  await restart();
}
