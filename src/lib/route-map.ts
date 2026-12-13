// The map on the pass: coast, borders, towns by size, distance rings and the shortest way from a city to the beach.
// Coast and borders: Natural Earth. Towns: GeoNames. Three files, so a pass from Bucharest never loads the whole world.
import { geoArea, geoAzimuthalEqualArea, geoCircle, geoDistance, geoGraticule, geoInterpolate, geoPath } from 'd3-geo';
import { merge, mesh } from 'topojson-client';
import { CITIES } from './geo.ts';

type Place = { lat: number; lng: number; name?: string };
export const BEACH = { lat: 43.95, lng: 28.64, name: 'Costinești' };
const KM = 6371, files = new Map<string, Promise<any>>(), keep = <T,>(k: string, f: () => Promise<T>): Promise<T> => { if (!files.has(k)) files.set(k, f().catch(x => { files.delete(k); throw x; })); return files.get(k)!; };
/** The file ends somewhere: the straight cut at its edge is no coast. */
const uncut = (m: { type: 'MultiLineString'; coordinates: number[][][] }, [w, s, e, n]: number[]) => { const end = ([x, y]: number[]) => Math.min(Math.abs(x - w), Math.abs(x - e), Math.abs(y - s), Math.abs(y - n)) < 0.07; return { ...m, coordinates: m.coordinates.flatMap(l => { const out: number[][][] = [[]]; l.forEach((q, i) => { if (i && end(q) && end(l[i - 1])) out.push([]); out.at(-1)!.push(q); }); return out.filter(x => x.length > 1); }) }; };
export const shapes = (k: 'near' | 'europe' | 'world') => keep(k, async () => { const t = await (await fetch(`/earth/${k}.json`)).json(), o = t.objects.c; const land = merge(t, o.geometries); /* a sliver at the edge of the file would fill the whole sea */ land.coordinates = land.coordinates.filter(c => geoArea({ type: 'Polygon', coordinates: c }) < 6); return { land, coast: uncut(mesh(t, o, (a, b) => a === b) as any, t.bbox), lines: mesh(t, o, (a, b) => a !== b) }; });
export const towns = () => keep('towns', async () => { const v = new DataView(await (await fetch('/earth/towns.bin')).arrayBuffer()), n = v.byteLength / 6; return Array.from({ length: n }, (_, i) => [v.getInt16(i * 6, true) / 100, v.getInt16(i * 6 + 2, true) / 100, v.getUint16(i * 6 + 4, true)] as [number, number, number]); });
const face = new Map<string, Promise<HTMLImageElement>>(), photo = (u: string) => { if (!face.has(u)) face.set(u, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; })); return face.get(u)!; };
export const coords = (p: Place) => `${Math.abs(p.lat).toFixed(2)}° ${p.lat < 0 ? 'S' : 'N'}  ${Math.abs(p.lng).toFixed(2)}° ${p.lng < 0 ? 'W' : 'E'}`;

/** `dark` is black ink for a coloured pass. `at` is the part of the canvas where the way has to fit: left, top, right, bottom, from 0 to 1. */
export type Look = { dark?: boolean; accent: string; /** The colour of the map itself, three numbers: 255,214,140. */ land?: string; at?: [number, number, number, number]; pin?: string; names?: boolean; still?: boolean; /** City names in the language of the page. */ say?: (name: string) => string };
const runs = new WeakMap<HTMLCanvasElement, number>();
export async function routeMap(cv: HTMLCanvasElement, city: Place | undefined, { dark = false, accent, land = '255,255,255', at = [0.17, 0.2, 0.83, 0.62], pin, names = true, still = false, say: called = x => x }: Look) {
  const run = (runs.get(cv) ?? 0) + 1; runs.set(cv, run);
  const W = cv.width, H = cv.height, from: Place = city ?? { lat: 49.5, lng: 8 }, a: [number, number] = [from.lng, from.lat], b: [number, number] = [BEACH.lng, BEACH.lat], km = geoDistance(a, b) * KM, u = W / 1200, ink = (o: number) => `rgba(${dark ? '0,0,0' : land},${o})`, mid = geoInterpolate(a, b)(0.5);
  const set = km < 520 ? 'near' : km < 4200 ? 'europe' : 'world', [geo, dots, img] = await Promise.all([shapes(set), towns(), pin ? photo(pin).catch(() => null) : null]), css = getComputedStyle(document.documentElement), type = css.getPropertyValue('--font-ui').trim() || 'sans-serif';
  if (runs.get(cv) !== run) return;
  // the way fits into its part of the canvas, and a short way still shows the coast around it
  const box: [[number, number], [number, number]] = [[at[0] * W, at[1] * H], [at[2] * W, at[3] * H]], way = { type: 'LineString' as const, coordinates: [a, b] }, p = geoAzimuthalEqualArea().rotate([-mid[0], -mid[1]]).fitExtent(box, way), most = (W / 560) * KM;
  if (p.scale() > most) { p.scale(most); const m = p(mid as [number, number])!, t = p.translate(); p.translate([t[0] + (box[0][0] + box[1][0]) / 2 - m[0], t[1] + (box[0][1] + box[1][1]) / 2 - m[1]]); }
  p.clipExtent([[-60, -60], [W + 60, H + 60]]); const perKm = p.scale() / KM, base = document.createElement('canvas'); base.width = W; base.height = H; const g = base.getContext('2d')!, path = geoPath(p, g); g.lineJoin = g.lineCap = 'round';
  const line = (o: any, w: number, c: string, dash: number[] = []) => { g.beginPath(); path(o); g.setLineDash(dash.map(x => x * u)); g.lineWidth = w * u; g.strokeStyle = c; g.stroke(); g.setLineDash([]); };
  // sea: lines that follow the coast, as on a sailing chart
  for (const [w, o] of [[92, 0.035], [62, 0.045], [36, 0.06], [16, 0.09]]) line(geo.coast, w, ink(o));
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); path(geo.land); g.fillStyle = '#000'; g.fill(); g.globalCompositeOperation = 'source-over';
  g.beginPath(); path(geo.land); g.fillStyle = ink(dark ? 0.1 : 0.085); g.fill();
  const step = km < 520 ? 1 : km < 1600 ? 2 : km < 4200 ? 5 : 15; line(geoGraticule().step([step, step]).extent([[-180, -80], [180, 80.01]])(), 1, ink(dark ? 0.13 : 0.1));
  line(geo.lines, 1.8, ink(dark ? 0.42 : 0.34), [7, 7]); line(geo.coast, 2.4, ink(dark ? 0.8 : 0.72));
  const ring = km < 130 ? 50 : km < 520 ? 100 : km < 1300 ? 250 : km < 4200 ? 500 : 2000; for (let r = ring; r < (W * 1.2) / perKm && r < 19000; r += ring) line(geoCircle().center(b).radius((r / KM) * (180 / Math.PI)).precision(2)(), 1.6, ink(dark ? 0.3 : 0.24), [1.5, 9]);
  const least = km < 520 ? 0 : km < 1300 ? 12 : km < 4200 ? 25 : 120; for (const [x, y, k] of dots) { if (k < least) continue; const q = p([x, y]); if (!q || q[0] < 0 || q[1] < 0 || q[0] > W || q[1] > H) continue; const r = (0.95 + Math.log10(1 + k) * (km < 520 ? 1.5 : 1.15)) * u; g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.fillStyle = ink(Math.min(0.95, (dark ? 0.34 : 0.3) + Math.log10(1 + k) * 0.2)); g.fill(); }
  const A = p(a)!, B = p(b)!, N = 90, arc = geoInterpolate(a, b), pts = Array.from({ length: N + 1 }, (_, i) => { const q = p(arc(i / N))!, lift = Math.sin((i / N) * Math.PI) * Math.min(0.16 * Math.hypot(B[0] - A[0], B[1] - A[1]), 120 * u); return [q[0], q[1] - lift] as [number, number]; });
  const put = (s: string, x: number, y: number, size: number, o: number, mode: CanvasTextAlign = 'left', weight = 600) => { g.font = `${weight} ${size * u}px ${type}`; g.textAlign = mode; g.textBaseline = 'middle'; g.lineWidth = 7 * u; g.strokeStyle = dark ? 'rgba(255,255,255,0)' : 'rgba(0,0,0,.55)'; if (!dark) g.strokeText(s, x, y); g.fillStyle = ink(o); g.fillText(s, x, y); };
  if (names) {
    g.font = `700 ${46 * u}px ${type}`; const wb = g.measureText(called(BEACH.name)).width, rb = B[0] + 62 * u + wb < W - 14 * u, yb = city && !rb ? 44 * u : 0;
    const busy: [number, number, number, number][] = [rb ? [B[0] - 60 * u, B[1] - 44 * u, B[0] + 74 * u + wb, B[1] + 44 * u] : [B[0] - 78 * u - wb, B[1] - 44 * u, B[0] + 60 * u, B[1] + yb + 34 * u], ...(city ? [[A[0] - 150 * u, A[1] - 150 * u, A[0] + 170 * u, A[1] + 90 * u] as [number, number, number, number], ...pts.filter((_, i) => i % 3 === 0).map(([x, y]) => [x - 16 * u, y - 14 * u, x + 16 * u, y + 14 * u] as [number, number, number, number])] : [])], hit = (x: number, y: number, w: number, h: number) => busy.some(r => x < r[2] && x + w > r[0] && y < r[3] && y + h > r[1]); let n = 0;
    for (const c of [...CITIES].sort((x, y) => y.size - x.size)) { const q = p([c.lng, c.lat]); if (!q || n > 9 || q[0] < 24 * u || q[0] > W - 24 * u || q[1] < at[1] * H * 0.45 || q[1] > H * Math.min(0.76, at[3] + 0.07) || (city && Math.hypot(q[0] - A[0], q[1] - A[1]) < 40 * u)) continue; g.font = `600 ${33 * u}px ${type}`; const w = g.measureText(called(c.name)).width, left = q[0] + w + 30 * u > W, x = left ? q[0] - 14 * u - w : q[0] + 14 * u; if (x < 8 * u || hit(x, q[1] - 20 * u, w, 40 * u)) continue; busy.push([x - 10 * u, q[1] - 24 * u, x + w + 10 * u, q[1] + 24 * u]); put(called(c.name), x, q[1], 33, dark ? 0.72 : 0.7); n++; }
    for (let r = ring, n = 0; n < 4 && r < (W * 1.2) / perKm; r += ring) { const e = geoCircle().center(b).radius((r / KM) * (180 / Math.PI))(), q = p((e.coordinates[0] as [number, number][]).reduce((x, y) => (Math.abs((p(y)?.[0] ?? -9e3) - W * 0.8) + Math.abs((p(y)?.[1] ?? -9e3) - H * 0.12) < Math.abs((p(x)?.[0] ?? -9e3) - W * 0.8) + Math.abs((p(x)?.[1] ?? -9e3) - H * 0.12) ? y : x))); if (!q || q[0] < 60 * u || q[0] > W - 60 * u || q[1] < at[1] * H * 0.45 || q[1] > H * Math.min(0.7, at[3] + 0.05) || hit(q[0] - 50 * u, q[1] - 16 * u, 100 * u, 32 * u)) continue; busy.push([q[0] - 60 * u, q[1] - 20 * u, q[0] + 60 * u, q[1] + 20 * u]); put(`${r.toLocaleString('en-GB')} km`, q[0], q[1], 25, dark ? 0.6 : 0.55, 'center', 500); n++; }
  }
  // the way itself, drawn from the city to the beach
  const c = cv.getContext('2d')!, col = dark ? '#000' : accent;
  const draw = (k: number) => {
    c.clearRect(0, 0, W, H); c.drawImage(base, 0, 0); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = col;
    if (!dark) { c.shadowColor = accent; c.shadowBlur = 30 * u; }
    if (city) { c.lineWidth = 9 * u; c.beginPath(); pts.slice(0, Math.max(2, Math.round(k * N) + 1)).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
    for (const [r, w] of [[15, 0], [30, 5], [46, 2.5]]) { c.beginPath(); c.arc(B[0], B[1], r * u, 0, 7); if (w) { c.lineWidth = w * u; c.stroke(); } else c.fill(); }
    if (city) {
      const R0 = (img ? 92 : 15) * u, y = img ? A[1] - 118 * u : A[1]; if (img) { c.beginPath(); c.moveTo(A[0] - 34 * u, A[1] - 44 * u); c.lineTo(A[0], A[1]); c.lineTo(A[0] + 34 * u, A[1] - 44 * u); c.fill(); }
      c.beginPath(); c.arc(A[0], y, R0 + (img ? 9 * u : 0), 0, 7); c.fill(); c.shadowBlur = 0; if (img) { const s = Math.min(img.width, img.height); c.save(); c.beginPath(); c.arc(A[0], y, R0, 0, 7); c.clip(); c.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, A[0] - R0, y - R0, R0 * 2, R0 * 2); c.restore(); } else { c.lineWidth = 3 * u; c.beginPath(); c.arc(A[0], A[1], 28 * u, 0, 7); c.stroke(); }
    }
    c.shadowBlur = 0;
    if (names) { const say = (s: string, x: number, y: number, left: boolean) => { c.font = `700 ${46 * u}px ${type}`; c.textBaseline = 'middle'; c.textAlign = left ? 'right' : 'left'; if (!dark) { c.lineWidth = 9 * u; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText(s, x, y); } c.fillStyle = dark ? '#000' : '#fff'; c.fillText(s, x, y); }; c.font = `700 ${46 * u}px ${type}`; const wide = c.measureText(called(BEACH.name)).width, right = B[0] + 62 * u + wide < W - 14 * u; say(called(BEACH.name), right ? B[0] + 62 * u : B[0] - 62 * u, B[1] + (city && !right ? 44 * u : 0), !right); if (city?.name) { const w = c.measureText(called(city.name)).width, near = km < 130, lx = A[0] + (A[0] < B[0] ? -1 : 1) * (img ? 24 : 44) * u, leftish = A[0] < B[0] ? lx - w > 14 * u : lx + w > W - 14 * u; if (img) { c.textAlign = 'center'; say(called(city.name), Math.min(W - w - 14 * u, Math.max(14 * u, A[0] - w / 2)), A[1] + 46 * u, false); } else say(called(city.name), leftish ? lx : Math.min(W - w - 14 * u, Math.max(14 * u, A[0] - w / 2)), leftish ? A[1] : A[1] + (near ? -62 : 62) * u, leftish && A[0] < B[0]); } }
  };
  if (still || !city || matchMedia('(prefers-reduced-motion: reduce)').matches) return draw(1);
  const t0 = performance.now(), tick = (t: number) => { if (runs.get(cv) !== run) return; const k = Math.min(1, (t - t0) / 1100); draw(1 - (1 - k) ** 3); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); setTimeout(() => { if (runs.get(cv) === run) draw(1); }, 1600);      // a hidden tab gets the finished map too
}
