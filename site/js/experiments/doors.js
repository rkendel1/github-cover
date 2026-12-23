// A page tries six ways to ask for something. The browser enforces the visitor's list, and the page reports what came back.
import { button, el, toggle } from '../kit.js';
const base = new URL('../../run/doors/', import.meta.url).href;
export const KINDS = [['image', 'image.svg', 'img-src', 'images', '<img src="…">'], ['script', 'script.js', 'script-src', 'scripts', '<script src="…">'], ['data', 'data.json', 'connect-src', 'data requests', 'fetch("…")'], ['style', 'style.css', 'style-src', 'stylesheets', '<link rel="stylesheet" href="…">'], ['imported', 'imported.css', 'style-src', 'stylesheets asked for by a stylesheet', '@import "…";'], ['module', 'module.js', 'script-src', 'modules loaded while running', 'import("…")']];
/** Opens the page with a policy that stops the listed kinds, and answers what arrived. */
export function visit(host, stop) {
  const allow = { 'script-src': [`${base}page.js`] }; for (const [id, file, rule] of KINDS) if (!stop.includes(id)) (allow[rule] ??= []).push(base + file);
  const policy = ["default-src 'none'", ...Object.entries(allow).map(([k, v]) => `${k} ${v.join(' ')}`)].join('; ');
  const frame = el('iframe', { title: 'The page that is being tested. It shows nothing.', srcdoc: `<!doctype html><meta http-equiv="Content-Security-Policy" content="${policy}"><script src="${base}page.js"></script>`, hidden: true });
  return new Promise((yes, no) => { const end = () => { clearTimeout(t); removeEventListener('message', hear); frame.remove(); }, t = setTimeout(() => { end(); no(new Error('The page did not report back.')); }, 5000), hear = (e) => { if (e.source !== frame.contentWindow || !e.data.doors) return; end(); yes(e.data.doors); }; addEventListener('message', hear); host.append(frame); });
}
export default async function ({ stage, happened }) {
  const stop = new Set(['image', 'script', 'data']), known = new Set(stop), list = el('div', { className: 'doors-list' }), page = el('ol', { className: 'doors-page' }, ...KINDS.map(([, , , , code]) => el('li', {}, el('code', { textContent: code }), el('span'))));
  let all = false;
  const draw = () => list.replaceChildren(el('p', { className: 'legend', textContent: 'Your list of what to stop' }), ...KINDS.filter(([id]) => known.has(id)).map(([id, , , name]) => toggle(name, stop.has(id), (v) => { if (v) stop.add(id); else stop.delete(id); go(); })));
  stage.append(el('div', { className: 'two' }, el('div', {}, list, toggle('No list. Stop everything that was not allowed.', false, (v) => { all = v; list.classList.toggle('off', v); go(); }), el('div', { className: 'row' }, button('Open the page again', () => go(), { className: 'go' }))), el('div', {}, el('p', { className: 'legend', textContent: 'The page asks for' }), page)));
  const go = async () => {
    let r; try { r = await visit(stage, all ? KINDS.map(([id]) => id) : [...stop]); } catch (e) { return happened(e.message, 'no'); }
    const out = KINDS.filter(([id]) => r.arrived[id]); let fresh = 0;
    KINDS.forEach(([id, file], i) => { const li = page.children[i], got = r.arrived[id], not = r.stopped.includes(file); li.className = got ? 'no' : ''; li.lastChild.textContent = got ? 'got out' : not ? 'stopped' : id === 'imported' && !r.arrived.style ? 'never asked for' : 'no answer'; });
    for (const [id] of out) if (!known.has(id)) { known.add(id); fresh++; } draw();
    happened(out.length ? `${out.length} of 6 requests got out.${fresh ? ' They were not on your list, because nobody thought of them. They are now.' : ''}` : all ? 'Nothing got out. This rule needs no list, so no entry can be missing. It still needs a browser that applies it to every request.' : 'Nothing got out. The list is complete for this page. Is it complete for the next one?', out.length ? 'no' : '');
  };
  draw(); await go();
}
