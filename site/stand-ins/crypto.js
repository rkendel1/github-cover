// Stands in for `node:crypto`: SHA-256 and random bytes, which is all the original files here use of it.
const K = new Uint32Array(64), H0 = new Uint32Array(8);
{ let n = 2, i = 0; const frac = (x) => ((x - Math.floor(x)) * 2 ** 32) | 0; while (i < 64) { let prime = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; } if (prime) { if (i < 8) H0[i] = frac(Math.sqrt(n)); K[i++] = frac(Math.cbrt(n)); } n++; } }
const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
class Hash {
  #h = new Uint32Array(H0); #block = new Uint8Array(64); #at = 0; #length = 0; #w = new Uint32Array(64);
  update(data) {
    const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data; this.#length += bytes.length;
    for (let i = 0; i < bytes.length;) { const n = Math.min(64 - this.#at, bytes.length - i); this.#block.set(bytes.subarray(i, i + n), this.#at); this.#at += n; i += n; if (this.#at === 64) { this.#mix(); this.#at = 0; } }
    return this;
  }
  #mix() {
    const w = this.#w, b = this.#block, h = this.#h;
    for (let i = 0; i < 16; i++) w[i] = (b[i * 4] << 24) | (b[i * 4 + 1] << 16) | (b[i * 4 + 2] << 8) | b[i * 4 + 3];
    for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + w[i - 7] + (((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3)) + (((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10)); }
    let [a, B, c, d, e, f, g, z] = h;
    for (let i = 0; i < 64; i++) {
      const t = (z + (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const u = ((((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) + ((a & B) ^ (a & c) ^ (B & c))) | 0;
      z = g; g = f; f = e; e = (d + t) | 0; d = c; c = B; B = a; a = (t + u) | 0;
    }
    [a, B, c, d, e, f, g, z].forEach((v, i) => { h[i] += v; });
  }
  digest(as) {
    const bits = this.#length * 8, pad = new Uint8Array(72 - ((this.#length + 8) % 64));
    pad[0] = 0x80; const v = new DataView(pad.buffer); v.setUint32(pad.length - 8, Math.floor(bits / 2 ** 32)); v.setUint32(pad.length - 4, bits >>> 0); this.update(pad);
    const out = new Uint8Array(32), o = new DataView(out.buffer); this.#h.forEach((x, i) => o.setUint32(i * 4, x));
    if (as === 'hex') return hex(out); if (as === 'base64url') return btoa(String.fromCharCode(...out)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return out;
  }
}
export const createHash = (name) => { if (name !== 'sha256') throw new Error(`this stand-in has no ${name}`); return new Hash(); };
export const sha256 = (bytes) => new Hash().update(bytes).digest('hex');
export const randomBytes = (n) => { const b = crypto.getRandomValues(new Uint8Array(n)); b.toString = () => hex(b); return b; };
const absent = (what) => () => { throw new Error(`this stand-in does not offer ${what}`); };
export const createPublicKey = absent('keys'), generateKeyPairSync = absent('keys'), sign = absent('signing'), verify = absent('signing');
export const randomUUID = () => crypto.randomUUID();
