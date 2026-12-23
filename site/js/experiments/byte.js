// 508 bytes, one name. The name is worked out by the original Rust code, compiled to WebAssembly. The host is ours.
import { button, bytes, el, short, toggle } from '../kit.js';
const ONE = 165, printable = (b) => (b > 32 && b < 127 ? String.fromCharCode(b) : '·');
export async function identity() {
  const { instance } = await WebAssembly.instantiate(await bytes('identity.wasm'), {}), x = instance.exports, put = (b) => { const p = x.alloc(b.length); new Uint8Array(x.memory.buffer, p, b.length).set(b); return [p, b.length]; };
  return (manifest, wasm) => { const n = x.identify(...put(manifest), ...put(wasm)); return JSON.parse(new TextDecoder().decode(new Uint8Array(x.memory.buffer, x.answer(), n))); };
}
/** A host for this one program: it runs it, and gives it storage or doesn't. */
export async function run(wasm, storage) {
  const wrote = {}; let memory; const text = (p, n) => new TextDecoder().decode(new Uint8Array(memory.buffer, p, Math.min(n, 64)));
  const { instance } = await WebAssembly.instantiate(wasm, storage ? { app_capabilities: { storage_write: (p, n, v, m) => { wrote[text(p, n)] = text(v, m); } } } : {}); memory = instance.exports.memory; instance.exports.handle_request(); return wrote;
}
export default async function ({ stage, happened, data }) {
  const [app, manifest, identify] = await Promise.all([bytes('app.wasm'), bytes('app.manifest.json'), identity()]), now = app.slice(); let storage = true, careless = false, at = ONE;
  const grid = el('div', { className: 'hex', role: 'group', 'aria-label': 'The 508 bytes of the program. Use the arrow keys to move and Enter to change one.' }), cells = [...app].map((b, i) => el('button', { type: 'button', tabIndex: i === ONE ? 0 : -1, onclick: () => pick(i) })); grid.append(...cells);
  const paint = (i) => { const c = cells[i]; c.textContent = now[i].toString(16).padStart(2, '0'); c.className = now[i] !== app[i] ? 'no' : i >= 152 && i <= ONE ? 'data' : ''; c.setAttribute('aria-label', `${c.textContent}, byte ${i}: ${now[i]}${printable(now[i]) === '·' ? '' : `, the character ${printable(now[i])}`}${now[i] !== app[i] ? ', changed' : ''}`); };
  const where = el('p', { className: 'small', id: 'byte-where' }), value = el('input', { type: 'number', min: 0, max: 255, id: 'byte-value', oninput: () => { const v = Math.max(0, Math.min(255, Math.round(Number(value.value) || 0))); now[at] = v; paint(at); mine(); go(); } });
  const mine = () => { where.textContent = `Byte ${at} of 508 is ${now[at]}${printable(now[at]) === '·' ? '' : `, the character “${printable(now[at])}”`}.${now[at] !== app[at] ? ` It was ${app[at]}.` : ''}`; };
  const pick = (i, focus) => { cells[at].tabIndex = -1; at = i; cells[i].tabIndex = 0; for (const c of cells) c.removeAttribute('aria-current'); cells[i].setAttribute('aria-current', 'true'); value.value = now[i]; mine(); if (focus) cells[i].focus(); };
  grid.onkeydown = (e) => { const wide = Math.max(1, cells.findIndex((c) => c.offsetTop > cells[0].offsetTop)), d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: wide, ArrowUp: -wide }[e.key]; if (d) { e.preventDefault(); pick(Math.max(0, Math.min(507, at + d)), true); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); value.focus(); value.select(); } };
  const change = (i, v) => { pick(i); now[i] = v; value.value = v; paint(i); mine(); go(); }, names = el('div', { className: 'names2' });
  stage.append(grid, el('div', { className: 'two' }, el('div', {}, el('p', { className: 'pick' }, el('label', { htmlFor: 'byte-value', textContent: 'New value of this byte, 0 to 255' }), value), where, el('div', { className: 'row' }, button('Turn its 1 into a 9', () => change(ONE, 57)), button('Change where it writes', () => change(125, 5)), button('Change a letter that does nothing', () => change(303, 98)), button('Put it back', () => { now.set(app); cells.forEach((_, i) => paint(i)); pick(ONE); go(); }))), el('div', {}, names, toggle('Run it even if its name is wrong', false, (v) => { careless = v; go(); }), toggle('Give it access to storage', true, (v) => { storage = v; go(); }))));
  const go = async () => {
    const r = identify(manifest, now), same = !r.error && r.actual === r.declared;
    names.replaceChildren(el('p', {}, el('b', { textContent: 'Its manifest says ' }), el('span', { className: 'hash', textContent: short(`sha256:${r.declared}`) })), el('p', {}, el('b', { textContent: 'These bytes are ' }), el('span', { className: same ? 'hash' : 'hash no', textContent: short(`sha256:${r.actual}`) })), el('p', {}, el('b', { textContent: 'Application ID ' }), el('span', { className: 'hash', textContent: short(r.id) })));
    if (!same && !careless) return happened('Refused before it ran. These are not the bytes that were built.', 'no');
    let out; try { out = await run(now, storage); } catch (e) { return happened(e instanceof WebAssembly.LinkError || /import/i.test(e.message) ? 'It never started. It asks for storage, and nothing here gives it any.' : `It broke: ${e.message.replace(/^WebAssembly\.\w+\(\):\s*/, '')}`, 'no'); }
    const [path, v] = Object.entries(out)[0] ?? []; happened(same ? `It ran, in your browser, and wrote ${v} to ${path}. Same bytes, same name as on the Linux machine that built it.` : v === undefined ? 'It ran and wrote nothing. It is not the program that was built.' : v === '1' && path === '/data/counter' ? `It ran and wrote ${v} to ${path}, exactly like the original. You would never have known that it was altered.` : `It ran and wrote ${v || 'nothing'} to ${path}. The program that was built writes 1 to /data/counter.`, same ? '' : 'no');
  };
  cells.forEach((_, i) => paint(i)); pick(ONE); await go();
}
