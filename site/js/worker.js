// The model runs here, off the page's main thread. It is started from a blob: URL so that it inherits the page's
// content security policy, which allows downloads from the model host and this site and nothing else.
let lib, tok, model, stopper;
const post = (type, data = {}) => self.postMessage({ type, ...data });
self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'load') {
      lib = await import(data.base + 'vendor/transformers.min.js');
      const { env, AutoTokenizer, AutoModelForCausalLM, InterruptableStoppingCriteria } = lib;
      env.allowLocalModels = false; env.useWasmCache = false;
      env.backends.onnx.wasm.wasmPaths = { mjs: data.base + 'vendor/ort-wasm-simd-threaded.asyncify.mjs', wasm: data.base + 'vendor/ort-wasm-simd-threaded.asyncify.wasm' };
      env.backends.onnx.wasm.proxy = false;
      const files = new Map();
      const progress_callback = (p) => {
        if (p.status !== 'progress' || !p.total) return;
        files.set(p.file, [p.loaded, p.total]);
        let loaded = 0, total = 0; for (const [l, t] of files.values()) { loaded += l; total += t; }
        post('progress', { loaded, total });
      };
      const options = { revision: data.revision, progress_callback };
      tok = await AutoTokenizer.from_pretrained(data.model, options);
      model = await AutoModelForCausalLM.from_pretrained(data.model, { ...options, dtype: data.dtype, device: data.device });
      stopper = new InterruptableStoppingCriteria();
      // On the processor, generation never gives way, so a request to stop would wait until the end. Let one in before each word.
      const forward = model.forward.bind(model), gate = new MessageChannel(); let open = () => {};
      gate.port1.onmessage = () => open();
      model.forward = async (x) => { await new Promise((r) => { open = r; gate.port2.postMessage(0); }); return forward(x); };
      post('starting');
      await model.generate({ ...tok('Hello'), max_new_tokens: 1 });
      post('ready');
    } else if (data.type === 'generate') {
      stopper.reset();
      const inputs = tok.apply_chat_template(data.messages, { add_generation_prompt: true, return_dict: true });
      const started = performance.now(); let first = 0, n = 0;
      const streamer = new lib.TextStreamer(tok, { skip_prompt: true, skip_special_tokens: true, callback_function: (text) => post('text', { id: data.id, text }), token_callback_function: () => { n++; first ||= performance.now() - started; } });
      await model.generate({ ...inputs, max_new_tokens: data.max ?? 150, do_sample: Boolean(data.temperature), ...(data.temperature ? { temperature: data.temperature, top_k: 40 } : { repetition_penalty: 1.05 }), streamer, stopping_criteria: stopper });
      post('done', { id: data.id, ms: Math.round(performance.now() - started), first: Math.round(first), tokens: n, stopped: Boolean(stopper.interrupted) });
    } else if (data.type === 'stop') stopper?.interrupt();
  } catch (e) { post('error', { id: data.id, during: data.type, message: String(e?.message ?? e).slice(0, 300) }); }
};
