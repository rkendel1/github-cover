// What every experiment shares: starting the original code in a worker, the line that can be edited, and the test button.
export const $ = (s, r = document) => r.querySelector(s);
export const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (k in n && k !== 'list') n[k] = v; else n.setAttribute(k, v); n.append(...kids.filter((x) => x != null)); return n; };
export const button = (text, onclick, props = {}) => el('button', { type: 'button', textContent: text, onclick, ...props });
export const choice = (name, legend, options, value, onchange) => el('fieldset', { className: 'choice' }, el('legend', { textContent: legend }), ...options.map(([v, text]) => el('label', {}, el('input', { type: 'radio', name, value: v, checked: v === value, onchange: () => onchange(v) }), el('span', { textContent: text }))));
export const toggle = (text, checked, onchange) => { const input = el('input', { type: 'checkbox', checked, onchange: () => onchange(input.checked) }); return el('label', { className: 'toggle' }, input, el('span', { textContent: text })); };
export const short = (hash) => `${hash.slice(0, 19)}…`;
export const later = (f, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
export const latest = (f) => { let n = 0; return async (...a) => { const mine = ++n; return f(() => mine === n, ...a); }; };

const GAP = '__THE_LINE__', texts = new Map(), at = (f) => new URL(`../run/${f}`, import.meta.url);
export const bytes = async (f) => { const r = await fetch(at(f)); if (!r.ok) throw new Error(`${f} could not be loaded (${r.status}).`); return new Uint8Array(await r.arrayBuffer()); };
/** Starts a bundle in a worker, with the visitor's text in the gap. It runs here only: no address can carry it, and nothing sends it. */
export async function open(name, { edit = '', onEvent = () => {}, limit = 20000, admit = (t) => t } = {}) {
  if (!texts.has(name)) texts.set(name, fetch(at(`${name}.js`)).then((r) => { if (!r.ok) throw new Error(`The code could not be loaded (${r.status}).`); return r.text(); }).catch((e) => { texts.delete(name); throw e; }));
  const url = URL.createObjectURL(new Blob([(await admit(await texts.get(name))).replace(GAP, () => `(${edit}\n)`)], { type: 'text/javascript' })), worker = new Worker(url, { type: 'module' }), waiting = new Map(); let n = 0, over;
  const end = (e) => { over ??= e; worker.terminate(); URL.revokeObjectURL(url); for (const w of waiting.values()) { clearTimeout(w.timer); w.no(over); } waiting.clear(); };
  worker.onmessage = ({ data: m }) => { if (m.event !== undefined) return onEvent(m.event); const w = waiting.get(m.id); if (!w) return; waiting.delete(m.id); clearTimeout(w.timer); if (m.error) w.no(Object.assign(new Error(m.error.message), m.error)); else w.yes(m.value); };
  worker.onerror = (e) => { e.preventDefault?.(); end(Object.assign(new Error(e.message ? e.message.replace(/^Uncaught /, '') : 'JavaScript cannot read this line.'), { broken: true })); };
  return { call: (op, ...args) => over ? Promise.reject(over) : new Promise((yes, no) => { const id = ++n; waiting.set(id, { yes, no, timer: setTimeout(() => end(new Error(`It did not finish within ${limit / 1000} seconds, so this page stopped it.`)), limit) }); worker.postMessage({ id, op, args }); }), close: () => end(new Error('closed')) };
}

/** One line of the original source. The part between the marks can be changed. */
export function line(spec, { choices = [], onchange, label = 'The part you can change' }) {
  const fit = () => { input.style.width = `${Math.max(3, input.value.length) + 1}ch`; }, mark = () => { for (const b of row.children) b.setAttribute('aria-pressed', String(b.dataset.edit === input.value)); };
  const set = (v) => { input.value = v; fit(); mark(); onchange(v); };
  const input = el('input', { type: 'text', value: spec.original, spellcheck: false, autocomplete: 'off', autocapitalize: 'off', maxLength: 200, 'aria-label': label, oninput: () => { fit(); mark(); onchange(input.value); } });
  const all = [['As written', spec.original], ...choices], row = el('div', { className: 'row' }, ...all.map(([text, v]) => button(text, () => set(v), { 'data-edit': v, 'aria-pressed': String(v === spec.original) })));
  fit();
  const box = el('div', { className: 'line' }, el('p', { className: 'where' }, el('a', { href: `https://github.com/${spec.repo}/blob/${spec.commit}/${spec.file}#L${spec.line}`, textContent: `${spec.repo.split('/')[1]}/${spec.file}, line ${spec.line}` })), el('code', { className: 'code', tabIndex: 0 }, spec.before, el('span', { className: 'gap' }, input), spec.after), row);
  // Read when it is asked for. A copy made here would stay at the original line for ever.
  Object.defineProperty(box, 'value', { get: () => input.value }); return Object.assign(box, { set });
}

/** Runs the original test file against the code as it is now. */
export function tests(run, { text = 'Run its own tests', aside } = {}) {
  const out = el('div', { className: 'tests', 'aria-live': 'polite' }), b = button(text, async () => {
    b.disabled = true; b.textContent = 'Running…'; const t = performance.now();
    try {
      const rows = await run(), bad = rows.filter((r) => !r.passed).length;
      out.replaceChildren(el('p', { className: bad ? 'tally no' : 'tally', textContent: bad ? `${bad} of ${rows.length} tests fail.` : `All ${rows.length} tests pass.` }), el('ul', { className: 'names' }, ...rows.map((r) => el('li', { className: r.passed ? '' : 'no' }, el('b', { textContent: r.passed ? 'pass ' : 'fail ' }), r.name))), el('p', { className: 'small', textContent: `${((performance.now() - t) / 1000).toFixed(1)} seconds, in this page.${aside ? ` ${aside}` : ''}` }));
      out.dispatchEvent(new CustomEvent('tested', { bubbles: true, detail: { bad, total: rows.length } }));
    } catch (e) { out.replaceChildren(el('p', { className: 'tally no', textContent: e.message })); }
    b.disabled = false; b.textContent = text;
  }, { className: 'go' });
  return Object.assign(el('div', { className: 'testing' }, b, out), { clear: () => out.replaceChildren(), run: () => b.click() });
}
