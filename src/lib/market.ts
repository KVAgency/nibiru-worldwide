import { FORMATS } from './brand.ts';
import { hash, rng } from './rand.ts';
/** Buyers per 100 clicks for a kind of video in a country, in the sample world. */
export function convOf(cc: string, format: string) { const r = rng(hash(cc + format)); return (1.3 + FORMATS.indexOf(format) * 0.05 + r() * 3.2) / 100; }
