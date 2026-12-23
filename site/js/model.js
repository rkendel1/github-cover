// Chooses how the model can run on this device, and talks to the worker. Shared by the interrogation and the lab.
export const MODEL = { id: 'HuggingFaceTB/SmolLM2-360M-Instruct', name: 'SmolLM2 360M', revision: 'a10cc1512eabd3dde888204e902eca88bddb4951' };
const base = new URL('../', import.meta.url).href;
const MB = { q4f16: 273, q4: 388 };

/** Asks the browser what it can do. Downloads nothing. */
export async function detect() {
  if (typeof WebAssembly !== 'object' || typeof Worker !== 'function') return { ok: false, why: 'This browser cannot run WebAssembly in the background, which the model needs.' };
  const memory = navigator.deviceMemory;
  let adapter = null;
  try { adapter = await navigator.gpu?.requestAdapter(); } catch { /* treated as absent */ }
  if (adapter && !adapter.isFallbackAdapter && !adapter.info?.isFallbackAdapter) {
    const half = adapter.features.has('shader-f16'), dtype = half ? 'q4f16' : 'q4';
    return { ok: true, device: 'webgpu', dtype, mb: MB[dtype], slow: false, where: 'your graphics chip' };
  }
  if (memory && memory < 4) return { ok: false, why: 'This device has too little memory for the model, and no graphics chip the browser can use.' };
  return { ok: true, device: 'wasm', dtype: 'q4', mb: MB.q4, slow: true, where: 'your processor, because this browser offers no usable graphics chip' };
}

export class LocalModel {
  state = 'idle'; #worker; #jobs = new Map(); #n = 0; #load;
  load(how, onProgress = () => {}) {
    if (this.#load) return this.#load;
    this.state = 'loading';
    this.#load = new Promise((resolve, reject) => {
      // A dynamic import, because browsers check a static one in a worker against worker-src, which allows only blob: here.
      const src = URL.createObjectURL(new Blob([`import(${JSON.stringify(base + 'js/worker.js')}).then(()=>postMessage({type:'up'}),(e)=>postMessage({type:'error',during:'load',message:String(e)}))`], { type: 'text/javascript' }));
      const fail = (m) => { this.state = 'failed'; this.close(); reject(new Error(m)); };
      this.#worker = new Worker(src, { type: 'module' });
      this.#worker.onerror = (e) => { e.preventDefault(); fail(e.message || 'The background worker could not start.'); };
      this.#worker.onmessage = ({ data: m }) => {
        const job = this.#jobs.get(m.id);
        if (m.type === 'up') this.#worker.postMessage({ type: 'load', base, model: MODEL.id, revision: MODEL.revision, device: how.device, dtype: how.dtype });
        else if (m.type === 'progress' || m.type === 'starting') onProgress(m);
        else if (m.type === 'ready') { this.state = 'ready'; resolve(this); }
        else if (m.type === 'text') job?.onText(m.text);
        else if (m.type === 'done') { this.#jobs.delete(m.id); job?.resolve(m); }
        else if (m.type === 'error') { if (m.during === 'load') fail(m.message); else { this.#jobs.delete(m.id); job?.reject(new Error(m.message)); } }
      };
    });
    return this.#load;
  }
  generate(messages, { onText = () => {}, temperature, max } = {}) {
    const id = ++this.#n;
    return new Promise((resolve, reject) => { this.#jobs.set(id, { resolve, reject, onText }); this.#worker.postMessage({ type: 'generate', id, messages, temperature, max }); });
  }
  stop() { this.#worker?.postMessage({ type: 'stop' }); }
  close() { this.#worker?.terminate(); this.#worker = null; this.#load = null; for (const j of this.#jobs.values()) j.reject(new Error('stopped')); this.#jobs.clear(); if (this.state !== 'failed') this.state = 'idle'; }
}
export const model = new LocalModel();
/** One loader for both pages: button, size, progress, failure and what to do instead. */
export async function loader(el, { verb, onReady }) {
  const how = await detect();
  const p = (t, c = '') => Object.assign(document.createElement('p'), { textContent: t, className: c });
  if (!how.ok) { el.replaceChildren(p(`${how.why} The sources work without it.`, 'quiet')); el.dataset.state = 'unsupported'; return how; }
  const idle = (note) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: verb });
    el.dataset.state = 'idle';
    el.replaceChildren(...(note ? [p(note)] : []), b, p(`Downloads ${MODEL.name} once, about ${how.mb} MB, from Hugging Face. It then runs on ${how.where}.${how.slow ? ' Expect it to be slow: a minute or more for an answer.' : ''} What you type stays in this tab.`, 'quiet'));
    b.style.marginBottom = '1rem';
    b.onclick = async () => {
      const bar = Object.assign(document.createElement('progress'), { max: 1, value: 0 }), text = p('Starting the download…', 'quiet'), stop = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Cancel' });
      bar.setAttribute('aria-label', 'Model download'); let cancelled = false;
      stop.onclick = () => { cancelled = true; clearTimeout(timer); model.close(); idle('Cancelled. Files that finished downloading are kept by your browser.'); };
      // A download can stall without failing. Then say so, because a bar that stands still explains nothing.
      const quiet = p('', 'quiet'); quiet.setAttribute('role', 'status'); let timer;
      const watch = () => { clearTimeout(timer); quiet.textContent = ''; timer = setTimeout(() => { quiet.textContent = 'Nothing has happened for 30 seconds. You can keep waiting, or cancel and try again. The sources work without the model.'; }, 30_000); };
      el.dataset.state = 'loading'; el.replaceChildren(bar, text, quiet, stop); watch();
      try {
        await model.load(how, (m) => { watch(); if (m.type === 'starting') { bar.removeAttribute('value'); text.textContent = 'Downloaded. Starting the model…'; } else { bar.value = m.loaded / m.total; text.textContent = `${Math.round(m.loaded / 1e6)} of ${Math.round(m.total / 1e6)} MB`; } });
        el.dataset.state = 'ready'; onReady(how);
      } catch (e) { if (!cancelled) { model.close(); model.state = 'idle'; idle(/fetch|network|load failed/i.test(e.message) ? 'The download did not finish. Check your connection and try again. The sources still work.' : `The model could not start on this device. The sources still work. (${e.message})`); el.dataset.state = 'failed'; } }
      finally { clearTimeout(timer); }
    };
  };
  idle();
  return how;
}
