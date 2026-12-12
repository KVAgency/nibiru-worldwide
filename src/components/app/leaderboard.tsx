'use client';
// Who is on top: by views first, then by tickets. In my city, in my country, in Europe and in the world.
import { useState } from 'react';
import { Face, Flag } from '@/components/ui';
import { Seg, Swatch } from '@/components/hq/bits';
import { LEVELS, METAL } from '@/lib/brand';
import { countryName } from '@/lib/geo';
import { compact, num } from '@/lib/i18n';
import { photo } from '@/lib/media';
import { passWords } from '@/lib/site';
import { town } from '@/lib/towns';
import { Top } from './make';
import { useMe } from './shell';

type By = 'views' | 'tickets';
type Scope = 'city' | 'cc' | 'eu' | 'world';
type Row = { code: string; name: string; views: number; tickets: number; level: number; city: string; cc: string };
type Place = { rank: number; of: number; next?: { name: string; gap: number } };
const SCOPES: Scope[] = ['city', 'cc', 'eu', 'world'], PIC: Record<Scope, string> = { city: 'night', cc: 'aerial', eu: 'fireworks', world: 'stage' };

export function Leaderboard() {
  const { d, lang, t } = useMe(), [by, setBy] = useState<By>('views');
  // opens on the widest list that has me in its first ten; a new creator starts with the own city
  const [b, setB] = useState<Scope>(() => [...SCOPES].reverse().find(k => d.seen[k].rank <= 10) ?? 'city');
  const name: Record<Scope, string> = { city: town(d.me.cityName, lang), cc: countryName(d.me.cc, lang), eu: t('europe'), world: t('world') }, perks = passWords(lang)[3];
  const rows: Row[] = d.boards[b][by], mine: Place = (by === 'views' ? d.seen : d.rank)[b], me: Row = { ...d.me, city: d.me.cityName, level: LEVELS.filter(l => d.me.tickets >= l.at).length }, top = Math.max(1, rows[0]?.[by] ?? 1), val = (x: Row) => (by === 'views' ? compact(x.views, lang) : num(x.tickets, lang));
  const line = (x: Row, n: number) => { const own = x.code === d.me.code; return (
    <li key={x.code} className={`grid grid-cols-[34px_42px_minmax(0,1fr)_auto] items-center gap-x-3.5 rounded-[18px] px-3 py-2.5 md:grid-cols-[46px_46px_minmax(0,290px)_minmax(0,1fr)_96px] md:gap-x-5 md:px-5 ${own ? 'bg-a/[.13]' : ''}`}>
      <b className={`big text-[24px] ${own ? 'text-a' : 'text-white/55'}`}>{n}</b><Face name={x.name} s={42} />
      <span className="min-w-0"><b className="block truncate text-[16.500px] font-semibold">{x.name}</b><span className="mt-0.5 flex items-center gap-2 text-[14px] text-soft"><Flag cc={x.cc} w={16} /><span className="truncate">{town(x.city, lang)}</span><span className="hidden shrink-0 items-center gap-1.5 sm:flex"><Swatch n={x.level} s={13} />{LEVELS[x.level - 1].name}</span></span></span>
      <i className="hidden h-2 overflow-hidden rounded-full bg-white/[.06] md:block"><i className={`block h-full rounded-full transition-[width] duration-700 ${own ? 'bg-a' : 'bg-white/45'}`} style={{ width: `${Math.max(1.5, (x[by] / top) * 100)}%` }} /></i>
      <b className="big justify-self-end whitespace-nowrap text-[24px] md:text-[27px]">{val(x)}</b>
    </li>
  ); };
  return (
    <div>
      <Top id="lineup"><div className="flex max-w-full flex-wrap gap-2.5"><Seg label={t('lineup')} value={b} set={setB} items={SCOPES.map(k => [k, k === 'cc' ? <><Flag cc={d.me.cc} w={20} /><span className="hidden md:inline">{name.cc}</span></> : name[k]])} /><Seg label={t('lineup')} value={by} set={setBy} items={[['views', t('views')], ['tickets', t('tickets')]]} /></div></Top>
      <section key={b + by} className="relative isolate overflow-hidden rounded-[30px] border border-white/[.08]">
        <img src={photo(PIC[b])} alt="" className="absolute inset-0 -z-20 size-full object-cover" /><i className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/.5),rgb(0_0_0/.62)_50%,rgb(0_0_0/.94))]" />
        <ol className="mx-auto grid max-w-[900px] grid-cols-3 items-end gap-2 px-3 pt-9 md:gap-5 md:px-8 md:pt-12">
          {[1, 0, 2].map(k => { const x = rows[k], own = x?.code === d.me.code; return x ? (
            <li key={x.code} className="pop flex min-w-0 flex-col items-center text-center" style={{ animationDelay: `${k * 90}ms` }}>
              {[true, false].map(wide => <span key={String(wide)} className={`relative rounded-full p-[3px] ${wide ? 'hidden md:block' : 'md:hidden'}`} style={{ background: METAL[4 - k] }}><span className="block rounded-full bg-black p-[3px] leading-none"><Face name={x.name} s={wide ? [128, 96, 96][k] : [86, 66, 66][k]} /></span><b className="big absolute -bottom-3.5 left-1/2 grid h-[30px] min-w-[30px] -translate-x-1/2 place-items-center rounded-full px-2 text-[16px] text-black" style={{ background: METAL[4 - k] }}>{k + 1}</b></span>)}
              <b className={`mt-6 line-clamp-2 text-[15px] font-semibold leading-tight md:text-[20px] ${own ? 'text-a' : ''}`}>{x.name}</b>
              <span className="mt-1.5 flex max-w-full items-center gap-1.5 text-[13px] text-white/80 md:text-[15px]"><Flag cc={x.cc} w={16} /><span className="truncate">{town(x.city, lang)}</span></span>
              <div className={`mt-4 flex w-full flex-col items-center rounded-t-[20px] border border-b-0 border-white/[.14] bg-white/[.07] px-1.5 pt-4 backdrop-blur-md md:pt-5 ${['h-[164px] md:h-[204px]', 'h-[124px] md:h-[158px]', 'h-[104px] md:h-[132px]'][k]}`}>
                <b className={`big whitespace-nowrap leading-none ${k ? 'text-[26px] md:text-[42px]' : 'text-[34px] md:text-[62px]'}`}>{val(x)}</b><span className="mt-1.5 text-[13px] text-white/75 md:text-[15px]">{t(by)}</span>
                {k < 2 && <span className="mt-3 hidden items-center gap-2 text-[14px] text-white/85 md:flex"><Swatch n={x.level} s={14} />{LEVELS[x.level - 1].name}</span>}
              </div>
            </li>
          ) : <li key={k} />; })}
        </ol>
      </section>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-3 md:px-5"><p className="text-[20px] font-semibold">{t('youare', { n: num(mine.rank, lang), of: num(mine.of, lang) })}</p>{mine.next && <p className="text-[16px] text-soft">{t('topass', { x: num(mine.next.gap, lang), name: mine.next.name })}</p>}</div>
      <ol className="mt-4 grid gap-1">{rows.slice(3).map((x, i) => line(x, i + 4))}{mine.rank > rows.length && <><li className="px-5 text-[20px] leading-none text-dim" aria-hidden>...</li>{line(me, mine.rank)}</>}</ol>
      <h2 className="big mt-12 text-[34px]">{t('prizes')}</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{SCOPES.map((k, i) => <div key={k} className="panel flex items-center gap-4 p-5"><span className="big grid size-[50px] shrink-0 place-items-center rounded-2xl text-[24px] text-black" style={{ background: METAL[i + 2] }}>1</span><div><b className="text-[16.500px] font-semibold">{name[k]}</b><p className="text-[14.500px] leading-snug text-soft">{perks[i + 1]}</p></div></div>)}</div>
    </div>
  );
}
