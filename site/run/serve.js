// Every original runs in a worker of its own, so that a page stays usable whatever the code does.
export function serve(does) {
  self.onmessage = async ({ data: { id, op, args } }) => {
    try { self.postMessage({ id, value: await does[op](...args) }); } catch (e) { self.postMessage({ id, error: { message: String(e?.message ?? e), code: e?.code, name: e?.name } }); }
  };
}
export const tell = (event) => self.postMessage({ event });
