'use client';
import { IN, type Part } from '@/lib/score';
import { aw, partName } from '@/lib/app-words';
import type { Lang } from '@/lib/geo';
import { num } from '@/lib/i18n';

/** 22,000 in English is 22.000 in German. */
const own = (v: string, l: Lang) => (l === 'en' ? v : /^[\d,]+$/.test(v) ? num(+v.replace(/,/g, ''), l) : v.replace('.', ','));

/** The score, with the line where the door opens. */
export function Score({ lang, total, parts }: { lang: Lang; total: number; parts: Part[] }) {
  const tone = total >= IN ? 'var(--a)' : '#ffcb6b';
  return (
    <section className="panel p-5 sm:p-6"><div className="flex items-end justify-between"><h2 className="text-[19px] font-semibold">{aw(lang, 'score')}</h2><p className="big text-[clamp(3.4rem,9vw,4.4rem)] leading-[.85]" style={{ color: tone }}>{total}<span className="ml-1.5 text-[.4em] text-dim">/100</span></p></div>
      <div className="relative mb-9 mt-5 h-3 rounded-full bg-lift"><i className="block h-full rounded-full transition-[width] duration-1000" style={{ width: `${Math.max(2, total)}%`, background: tone }} /><i className="absolute -bottom-1.5 -top-1.5 w-[3px] -translate-x-1/2 rounded-full bg-white" style={{ left: `${IN}%` }} /><b className="tab absolute top-full mt-2.5 -translate-x-1/2 text-[14px]" style={{ left: `${IN}%` }}>{IN}</b></div>
      <dl className="grid gap-4">{parts.map(p => <div key={p.label} className="grid grid-cols-[minmax(0,1fr)_auto_3.2em] items-baseline gap-x-4 text-[15.500px]"><dt className="text-soft">{partName(lang, p.label)}</dt><dd className="tab font-semibold">{own(p.why, lang)}</dd><dd className="tab text-right text-soft">{p.got}/{p.max}</dd><i className="col-span-3 mt-2 block h-1.5 overflow-hidden rounded-full bg-lift"><i className="block h-full rounded-full" style={{ width: `${(p.got / p.max) * 100}%`, background: tone }} /></i></div>)}</dl></section>
  );
}
