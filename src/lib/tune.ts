// Sound for the invented songs: a small band made by the browser, so no music rights are needed.
import { RATE, unpack } from './sound';
type Tune = { bpm: number; root: number; chords: number[][]; lead: (number | null)[]; four: boolean; tone: OscillatorType };
const TUNES: Record<string, Tune> = {
  valuri: { bpm: 92, root: 57, chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], lead: [12, null, 15, null, 14, 12, null, 10, null, null, 12, null, 7, null, null, null], four: false, tone: 'triangle' },
  nisip: { bpm: 112, root: 60, chords: [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [7, 11, 14]], lead: [12, null, null, 16, null, 14, 12, null, 9, null, 12, null, null, 7, 9, null], four: false, tone: 'square' },
  granita: { bpm: 128, root: 55, chords: [[0, 3, 7], [3, 7, 10], [-2, 2, 5], [-4, 0, 3]], lead: [12, null, 12, null, 15, null, 14, null, 12, null, 10, null, 12, null, null, 7], four: true, tone: 'sawtooth' },
  midnight: { bpm: 124, root: 53, chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], lead: [null, null, 19, null, 17, null, 15, null, 14, null, 15, null, 12, null, null, null], four: true, tone: 'sawtooth' },
  tren: { bpm: 100, root: 52, chords: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5]], lead: [null, null, 12, null, null, 14, null, null, 15, null, 14, null, 12, null, null, null], four: true, tone: 'triangle' },
  sare: { bpm: 96, root: 62, chords: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]], lead: [7, null, 9, null, null, 12, null, null, 9, null, null, 7, null, null, 4, null], four: false, tone: 'triangle' },
  bilete: { bpm: 118, root: 58, chords: [[0, 4, 7], [7, 11, 14], [-3, 0, 4], [5, 9, 12]], lead: [12, 12, null, 12, null, 14, null, 16, null, null, 14, null, 12, null, null, null], four: true, tone: 'square' },
  lumini: { bpm: 86, root: 50, chords: [[0, 3, 7], [5, 8, 12], [-4, 0, 3], [-2, 2, 5]], lead: [null, 12, null, null, 10, null, null, 7, null, null, 8, null, null, null, 7, null], four: false, tone: 'sawtooth' },
  telefon: { bpm: 140, root: 48, chords: [[0, 3, 7], [1, 5, 8], [0, 3, 7], [-2, 1, 5]], lead: [12, null, null, 12, null, null, 13, null, 12, null, null, null, 10, null, null, null], four: false, tone: 'sawtooth' },
  vara: { bpm: 76, root: 60, chords: [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], lead: [16, null, null, null, 14, null, 12, null, null, null, 9, null, null, null, 7, null], four: false, tone: 'triangle' },
  km0: { bpm: 122, root: 57, chords: [[0, 3, 7], [3, 7, 10], [-4, 0, 3], [-2, 2, 5]], lead: [12, null, 10, null, 7, null, null, 10, 12, null, null, 15, null, 14, null, null], four: true, tone: 'square' },
  ploaie: { bpm: 82, root: 55, chords: [[0, 4, 7], [4, 7, 11], [-3, 0, 4], [5, 9, 12]], lead: [null, null, 11, null, 12, null, null, 7, null, null, 9, null, null, 7, null, null], four: false, tone: 'triangle' },
};
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12), kept = new Map<string, Promise<AudioBuffer>>();
/** Eight bars as a sound file in memory. */
export function tune(id: string): Promise<AudioBuffer> {
  if (!kept.has(id)) kept.set(id, (async () => {
    if (id.startsWith('a-')) { const r = await fetch('/api/sound?id=' + encodeURIComponent(id.slice(2))); if (r.ok) { const d = unpack(new Uint8Array(await r.arrayBuffer())), b = new OfflineAudioContext(1, d.length, RATE).createBuffer(1, d.length, RATE); b.copyToChannel(d as Float32Array<ArrayBuffer>, 0); return b; } }
    const t = TUNES[id] ?? TUNES.valuri, beat = 60 / t.bpm, s16 = beat / 4, secs = beat * 32, c = new OfflineAudioContext(2, Math.ceil(44100 * secs), 44100), out = c.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; const end = c.createGain(); end.gain.value = 0.8; out.connect(end); end.connect(c.destination);
    const pump = c.createGain(); pump.connect(out); const noise = c.createBuffer(1, 44100, 44100), nd = noise.getChannelData(0); let seed = 7; for (let i = 0; i < nd.length; i++) { seed = (seed * 16807) % 2147483647; nd[i] = (seed / 1073741823) - 1; }
    const voice = (to: AudioNode, type: OscillatorType, f: number, at: number, len: number, vol: number, cut: number, det = 0) => { if (at >= secs) return; const o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(); o.type = type; o.frequency.value = f; o.detune.value = det; l.type = 'lowpass'; l.frequency.setValueAtTime(cut, at); l.frequency.exponentialRampToValueAtTime(Math.max(120, cut * 0.4), at + len); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(l); l.connect(g); g.connect(to); o.start(at); o.stop(at + len + 0.02); };
    const hit = (at: number, f: number, q: number, len: number, vol: number, type: BiquadFilterType) => { const b = c.createBufferSource(), g = c.createGain(), l = c.createBiquadFilter(); b.buffer = noise; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len); b.connect(l); l.connect(g); g.connect(out); b.start(at, (at * 7) % 0.5, len + 0.02); };
    const kick = (at: number) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, at); o.frequency.exponentialRampToValueAtTime(43, at + 0.11); g.gain.setValueAtTime(0.95, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.34); o.connect(g); g.connect(out); o.start(at); o.stop(at + 0.36); pump.gain.setValueAtTime(0.35, at); pump.gain.linearRampToValueAtTime(1, at + beat * 0.7); };
    for (let bar = 0; bar < 8; bar++) {
      const b0 = bar * beat * 4, ch = t.chords[bar % 4], full = bar >= 2;
      for (const n of ch) for (const d of [-7, 7]) voice(pump, t.tone === 'square' ? 'triangle' : 'sawtooth', hz(t.root + n), b0, beat * 3.95, 0.055, full ? 2100 : 900, d);
      for (let i = 0; i < 16; i++) { const at = b0 + i * s16; if (full && (t.four ? i % 4 === 0 : [0, 6, 10].includes(i))) kick(at); if (full && (i === 4 || i === 12)) hit(at, 1700, 0.7, 0.16, 0.36, 'bandpass'); if (full && i % 2 === (t.four ? 0 : i % 4 === 3 ? 1 : 0)) hit(at, 8200, 0.6, i % 4 === 2 ? 0.09 : 0.035, 0.13, 'highpass'); if (full && (t.four ? i % 4 === 2 : [0, 3, 6, 10, 13].includes(i))) voice(pump, 'sine', hz(t.root - 24 + ch[0]), at, s16 * (t.four ? 1.8 : 2.4), 0.5, 900); const n = t.lead[(i + (bar % 2 ? 0 : 0)) % 16]; if (n !== null && bar % 4 !== 3) { voice(out, t.tone, hz(t.root + n), at, s16 * 2.6, 0.085, 3400); voice(out, t.tone, hz(t.root + n), at + s16 * 3, s16 * 2.2, 0.03, 1800); } }
    }
    return c.startRendering();
  })());
  return kept.get(id)!;
}
let live: { ctx: AudioContext; src: AudioBufferSourceNode; an: AnalyserNode; id: string } | null = null;
export const playing = () => live?.id ?? null;
export const meter = () => live?.an ?? null;
export function hush() { if (!live) return; try { live.src.stop(); } catch { /* it already stopped */ } live.ctx.close(); live = null; }
export async function play(id: string) { hush(); const ctx = new AudioContext(), buf = await tune(id), src = ctx.createBufferSource(), an = ctx.createAnalyser(), g = ctx.createGain(); an.fftSize = 128; g.gain.value = 0.8; src.buffer = buf; src.loop = true; src.connect(g); g.connect(an); an.connect(ctx.destination); src.start(); live = { ctx, src, an, id }; return buf.duration; }
