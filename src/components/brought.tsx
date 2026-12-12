'use client';
// Who sent listeners to a song, creator by creator: views, taps on their link, the shop the listeners chose.
import { SHOPS, SHOP_IDS, type Brought, type Shop } from '@/lib/label';
import { brief, num } from '@/lib/i18n';
import type { Lang } from '@/lib/geo';
import { Face, Flag } from './ui';

const SHADE: Record<Shop, string> = { spotify: 'var(--a)', apple: '#ffffff', youtube: '#77808e' }, GRID = 'md:grid-cols-[minmax(0,1.15fr)_92px_128px_minmax(0,1.5fr)_128px]';
export function WhoBrought({ list, w, lang = 'en', open }: { list: Brought[]; w: { views: string; taps: string; plays: string }; lang?: Lang; open?: (code: string) => void }) {
  const all = (x: Brought) => SHOP_IDS.reduce((a, k) => a + x.went[k], 0), top = Math.max(1, ...list.map(all)), cell = (v: string, k: string) => <span className="tab md:text-right"><b className="block text-[19px] font-semibold leading-tight md:text-[17px]">{v}</b><span className="text-[13px] leading-tight text-soft md:hidden">{k}</span></span>;
  const key = <span className="flex flex-wrap gap-x-5 gap-y-1">{SHOP_IDS.map(k => <span key={k} className="flex items-center gap-2"><i className="size-[10px] rounded-[3px]" style={{ background: SHADE[k] }} />{SHOPS[k][0]}</span>)}</span>;
  return (
    <div>
      <div className={`hidden items-end gap-x-7 border-b border-edge pb-3 text-[14px] text-soft md:grid ${GRID}`}><span /><span className="text-right">{w.views}</span><span className="text-right">{w.taps}</span>{key}<span className="text-right">{w.plays}</span></div><div className="mb-1 text-[14px] text-soft md:hidden">{key}</div>
      <div className="rows">{list.map(x => { const who = <><Face name={x.name} s={36} /><span className="min-w-0 truncate text-[16px] font-semibold">{x.name}</span><Flag cc={x.cc} w={17} />{x.code === 'SELLY' && <span className="tag shrink-0">Sample</span>}</>; return (
        <div key={x.code} className={`grid grid-cols-3 items-start gap-x-4 gap-y-3 py-4 md:items-center md:gap-x-7 md:py-3 ${GRID}`}>
          {open ? <button type="button" onClick={() => open(x.code)} className="col-span-3 flex min-w-0 items-center gap-3 text-left md:col-span-1">{who}</button> : <span className="col-span-3 flex min-w-0 items-center gap-3 md:col-span-1">{who}</span>}
          {cell(brief(x.views, lang), w.views)}{cell(num(x.taps, lang), w.taps)}
          <span className="order-last col-span-3 flex items-center gap-3 md:order-none md:col-span-1" title={SHOP_IDS.map(k => `${SHOPS[k][0]} ${num(x.went[k], lang)}`).join(', ')}><span className="flex h-3.5 min-w-0 flex-1 gap-[2px]">{SHOP_IDS.filter(k => x.went[k] > 0).map(k => <i key={k} className="block h-full transition-[width] duration-700 first:rounded-l-[4px] last:rounded-r-[4px]" style={{ width: `${(x.went[k] / top) * 100}%`, background: SHADE[k] }} />)}</span><b className="tab w-[52px] shrink-0 text-right text-[16px] font-semibold">{num(all(x), lang)}</b></span>
          {cell(x.plays === undefined ? '–' : brief(x.plays, lang), w.plays)}
        </div>); })}</div>
    </div>
  );
}
