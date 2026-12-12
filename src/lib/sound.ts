// Fifteen seconds of an artist's own file: opened in the browser, cut, packed to one byte a sample. The full song never leaves the phone.
export const RATE = 22050, SECS = 15, SIZE = RATE * SECS;

export async function openSound(file: File): Promise<Float32Array> {
  if (file.size > 80e6) throw new Error('big'); const ctx = new AudioContext(); let raw: AudioBuffer;
  try { raw = await ctx.decodeAudioData(await file.arrayBuffer()); } finally { ctx.close(); }
  if (raw.duration > 900) throw new Error('long'); if (raw.duration < 5) throw new Error('short');
  const off = new OfflineAudioContext(1, Math.ceil(raw.duration * RATE), RATE), src = off.createBufferSource(); src.buffer = raw; src.connect(off.destination); src.start(); return (await off.startRendering()).getChannelData(0);
}
/** The loudest fifteen seconds, usually the chorus. Returns the second where they start. */
export function loudest(d: Float32Array): number {
  const hop = RATE / 2, n = Math.floor(d.length / hop), w = SECS * 2, sum = [0]; for (let i = 0; i < n; i++) { let a = 0; for (let k = i * hop; k < (i + 1) * hop; k += 4) a += d[k] * d[k]; sum.push(sum[i] + a); }
  let best = 0, at = 0; for (let i = 0; i + w <= n; i++) { const v = sum[i + w] - sum[i]; if (v > best * 1.02) { best = v; at = i; } } return at / 2;
}
export function peaks(d: Float32Array, n: number): number[] { const k = d.length / n, out = Array.from({ length: n }, (_, i) => { let m = 0; for (let j = Math.floor(i * k); j < (i + 1) * k; j += 8) m = Math.max(m, Math.abs(d[j] ?? 0)); return m; }), top = Math.max(0.01, ...out); return out.map(x => x / top); }
export function cut(d: Float32Array, start: number): Float32Array {
  const from = Math.max(0, Math.min(d.length - SIZE, Math.round(start * RATE))), out = new Float32Array(SIZE), fade = RATE * 0.03; out.set(d.subarray(Math.max(0, from), Math.max(0, from) + SIZE)); let top = 0.01; for (const x of out) top = Math.max(top, Math.abs(x));
  for (let i = 0; i < SIZE; i++) out[i] *= (0.92 / top) * Math.min(1, i / fade, (SIZE - i) / fade); return out;
}
const LOG = Math.log(256);
export const pack = (d: Float32Array): Uint8Array => Uint8Array.from(d, x => Math.round(((Math.sign(x) * Math.log(1 + 255 * Math.min(1, Math.abs(x)))) / LOG + 1) * 127.5));
export const unpack = (b: Uint8Array): Float32Array => { const t = Float32Array.from({ length: 256 }, (_, i) => { const y = i / 127.5 - 1; return (Math.sign(y) * (256 ** Math.abs(y) - 1)) / 255; }); return Float32Array.from(b, x => t[x]); };
export const toText = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
