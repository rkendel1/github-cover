// Runs a bundle the way a page does, without a browser: the bundle gets a `self`, and its messages come back as answers.
import { bundle, GAP, lines } from './bundles.mjs';
import vm from 'node:vm';
const texts = new Map();
export async function open(name, edit) {
  if (!texts.has(name)) texts.set(name, bundle(name).then((b) => b.text)); const text = (await texts.get(name)).replace(GAP, () => `(${edit ?? lines[name]?.original}\n)`).replace(/export\s*\{[^}]*\};?\s*$/, '');
  const waiting = new Map(), events = []; let n = 0;
  const self = { postMessage: (m) => { if (m.event !== undefined) { events.push(m.event); return; } const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w.no(Object.assign(new Error(m.error.message), m.error)); else w.yes(m.value); } };
  // The bundle runs in this realm, so that its objects compare as equal to ours.
  new vm.Script(`(function (self, postMessage) {${text}\n})`, { filename: `${name}.js`, importModuleDynamically: vm.constants.USE_MAIN_CONTEXT_DEFAULT_LOADER }).runInThisContext()(self, self.postMessage);
  return { events, call: (op, ...args) => new Promise((yes, no) => { const id = ++n; waiting.set(id, { yes, no }); self.onmessage({ data: { id, op, args } }); }) };
}
