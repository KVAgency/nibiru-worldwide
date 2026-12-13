// How it works: the way in, the filter, what the team sees, who decides what, and how each size of creator is paid.
import { BONUS, LEVELS, SIZES } from '@/lib/brand';
import { partName } from '@/lib/app-words';
import type { Lang } from '@/lib/geo';
import { how } from '@/lib/how';
import { eur, num, share, tr } from '@/lib/i18n';
import { photo } from '@/lib/media';
import { IN } from '@/lib/score';
import { site } from '@/lib/site';
import { Icon } from './ui';

const WRAP = 'mx-auto w-full max-w-[1320px] px-5 md:px-10', H2 = 'big text-[clamp(2.7rem,6.4vw,5.6rem)]';
const PARTS: [string, number, string][] = [['Views', 50, 'var(--a)'], ['Followers', 30, '#f4f6f8'], ['Posts a day', 20, '#8b929c']];
const List = ({ h, items, icon, tone }: { h: string; items: string[]; icon: string; tone: string }) => <div className="border-t border-edge2 pt-7"><h2 className="big text-[clamp(2rem,3.7vw,3.2rem)]">{h}</h2><ul className="mt-6 space-y-4">{items.map(x => <li key={x} className="flex gap-4 text-[18px] leading-snug md:text-[19px]"><Icon n={icon} s={22} className={`mt-px shrink-0 ${tone}`} />{x}</li>)}</ul></div>;

export function HowPage({ lang }: { lang: Lang }) {
  const w = how(lang), n = (x: number) => num(x, lang), say = (t: string) => t.replace('{lo}', share(LEVELS[0].pct, lang)).replace('{hi}', share(LEVELS[4].pct, lang)).replace('{eur}', eur(BONUS.eur, lang)).replace('{n}', String(BONUS.every)), size = SIZES.map((x, i) => w.range[SIZES[i + 1] ? 0 : 1].replace('{a}', n(x.from)).replace('{b}', SIZES[i + 1] ? n(SIZES[i + 1].from) : ''));
  return (
    <>
      <section id="top" className="relative isolate flex min-h-[78svh] items-end overflow-hidden"><img src={photo('crowd')} alt="" className="absolute inset-0 -z-20 size-full object-cover" /><i className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/.55),rgb(0_0_0/.25)_40%,#000)]" />
        <div className={`${WRAP} pb-10 pt-40`}><h1 className="big text-[clamp(3.6rem,10vw,9.8rem)]">{w.name}</h1><p className="mt-5 max-w-[36rem] text-[20px] leading-relaxed text-white/85">{w.sub}</p></div></section>

      <ol className={`${WRAP} grid gap-x-9 gap-y-12 pt-14 sm:grid-cols-2 lg:grid-cols-4`}>{w.steps.map(([h, d], i) => <li key={h}><span className="flex items-center gap-5"><b className="big text-[84px] leading-[0.95] text-a">{i + 1}</b>{i < 3 && <i className="hidden h-[2px] flex-1 bg-[linear-gradient(90deg,var(--a),transparent)] lg:block" />}</span><h2 className="mt-4 text-[23px] font-semibold leading-tight">{h}</h2><p className="mt-2.5 text-[17px] leading-relaxed text-soft">{d}</p></li>)}</ol>

      <section className={`${WRAP} grid items-center gap-x-20 gap-y-12 pt-28 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:pt-40`}>
        <div><h2 className={H2}>{w.who}</h2><p className="mt-5 text-[19px] leading-relaxed text-soft">{w.whoD}</p></div>
        <div>
          <div className="flex gap-[4px]">{PARTS.map(([k, v, c], i) => <div key={k} className="min-w-0" style={{ flex: v }}><div className={`flex h-[104px] items-end p-4 text-[#04120a] md:h-[132px] md:p-5 ${i === 0 ? 'rounded-l-[24px]' : ''} ${i === 2 ? 'rounded-r-[24px]' : ''}`} style={{ background: c }}><b className="big text-[38px] leading-none md:text-[56px]">{v}</b></div><p className="mt-3 text-[15px] font-medium leading-snug md:text-[16px]">{partName(lang, k)}</p></div>)}</div>
          <div className="relative mt-9 h-[10px] rounded-full bg-white/10" aria-hidden><i className="absolute inset-y-0 right-0 rounded-full bg-a" style={{ left: `${IN}%` }} /><i className="absolute -top-[7px] h-6 w-[3px] rounded-full bg-white" style={{ left: `${IN}%` }} /></div>
          <p className="tab relative mt-3 flex justify-between text-[15px] text-soft" aria-hidden><span>0</span><b className="absolute -translate-x-1/2 text-[17px] text-white" style={{ left: `${IN}%` }}>{IN}</b><span>100</span></p>
          <p className="mt-7 text-[17px] leading-relaxed">{w.under}</p><p className="mt-2 text-[17px] leading-relaxed text-soft">{w.ten}</p>
        </div>
      </section>

      <section className="relative isolate mt-28 overflow-hidden py-24 md:mt-40 md:py-32"><img src={photo('nebgreen')} alt="" className="absolute inset-0 -z-20 size-full object-cover opacity-60" loading="lazy" /><i className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#000,rgb(0_0_0/.5)_30%,rgb(0_0_0/.6)_70%,#000)]" />
        <div className={WRAP}><h2 className={`${H2} max-w-[16ch]`}>{w.vid}</h2>
          <ol className="mt-12 grid gap-4 md:grid-cols-3 md:gap-5">{w.gates.map(([h, d], i) => <li key={h} className="glass rounded-[26px] p-7 md:p-8"><Icon n={['search', 'user', 'chart'][i]} s={32} className="text-a" /><h3 className="mt-6 text-[24px] font-semibold leading-tight">{h}</h3><p className="mt-3 text-[17px] leading-relaxed text-white/80">{d}</p></li>)}</ol>
          <h3 className="mt-12 text-[21px] font-semibold">{w.no}</h3><ul className="mt-4 flex flex-wrap gap-2.5">{w.nos.map(x => <li key={x} className="flex min-h-[46px] items-center gap-2.5 rounded-full bg-black/60 px-5 text-[16px] font-medium text-[#ffb9b9] shadow-[inset_0_0_0_1.5px_rgb(255_110_110/.5)]"><Icon n="x" s={17} />{x}</li>)}</ul></div></section>

      <div className={`${WRAP} grid gap-x-16 gap-y-16 pt-24 md:grid-cols-2 md:pt-32`}><List h={w.see} items={w.sees} icon="check" tone="text-a" /><List h={w.never} items={w.nevers} icon="lock" tone="text-[#ff9c9c]" /><List h={w.we} items={w.wes} icon="flag" tone="text-white" /><List h={w.you} items={w.yous} icon="user" tone="text-a" /></div>

      <section className={`${WRAP} pt-28 md:pt-40`}><h2 className={H2}>{w.pay}</h2>
        <ol className="mt-10 md:mt-14">{w.deals.map(([h, d], i) => <li key={h} className="grid gap-x-12 gap-y-2 border-t border-edge2 py-8 md:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,4fr)] md:items-center md:py-10"><p className="text-[18px] font-semibold text-a">{size[i]}</p><h3 className="big text-[clamp(2rem,3.7vw,3.2rem)]">{h}</h3><p className="text-[18px] leading-relaxed text-soft">{say(d)}</p></li>)}</ol>
        <p className="border-t border-edge2 pt-6 text-[17px] text-soft">{w.when}</p></section>

      <section className="relative isolate mt-28 flex min-h-[70svh] items-end overflow-hidden md:mt-40"><img src={photo('night')} alt="" className="absolute inset-0 -z-20 size-full object-cover" loading="lazy" /><i className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#000,transparent_34%,rgb(0_0_0/.2)_55%,#000)]" /><div className={`${WRAP} pb-20`}><h2 className="big text-[clamp(3.2rem,9vw,8.6rem)]">{site(lang).last}</h2><a href="/join" className="btn mt-8 !min-h-[64px] !px-11 !text-[19px]">{tr(lang, 'cta')}</a></div></section>
    </>
  );
}
