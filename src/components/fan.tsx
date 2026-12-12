'use client';
// Where every creator link lands. One job: the fan buys a ticket. Second job: the buyer becomes a creator.
import { town } from '@/lib/towns';
import { useEffect, useRef, useState } from 'react';
import { CITIES, type Lang } from '@/lib/geo';
import { ACCENT, EVENTS, STAR, eventById } from '@/lib/brand';
import { EVENT_MEDIA, photo } from '@/lib/media';
import { kmToFestival } from '@/lib/geo';
import { dates, eur, num, tr } from '@/lib/i18n';
import { CityField } from './landing';
import { routeMap } from '@/lib/route-map';
import { Pass } from './pass';
import { Face, Film, Flag, Icon, LangPick, act, once } from './ui';

const WRAP = 'mx-auto w-full max-w-[1320px] px-5 md:px-10', STRIP = ['aerial', 'sunset', 'flag', 'food', 'swing', 'camp', 'crowd', 'wheel', 'islandsun', 'dusk', 'people', 'night'];
export type Host = { code: string; slug: string; name: string; city: number; cc: string; level: number; spot: number; sold: number };
export function Fan({ lang, host, ev: evId, link, cc, near, shops, test }: { lang: Lang; host: Host; ev: string; link: string; cc: string; near: number; /** The official product page of every event, tagged with this creator. */ shops: Record<string, string>; /** The test checkout stays open until the team saves its own shop link. */ test: boolean }) {
  const ev = eventById(evId), m = EVENT_MEDIA[ev.id], [city, setCity] = useState(near), [bar, setBar] = useState(false), cv = useRef<HTMLCanvasElement>(null), cta = useRef<HTMLAnchorElement>(null), c = CITIES[city], mark = ev.world === 'bp' ? <img src="/marks/bp.svg" alt="Beach, Please!" className="h-[52px] md:h-[68px]" /> : <img src="/marks/nibiru.svg" alt="NIBIRU" className="h-[22px] md:h-[26px]" />;
  const buy = shops[ev.id], first = host.name.split(' ')[0];
  useEffect(() => { if (!link) once('click ' + host.code, () => act('click', { code: host.code })); }, [link, host.code]);
  useEffect(() => { const v = cv.current; if (!v) return; const small = innerWidth < 768; v.width = small ? 1200 : 1800; v.height = small ? 1320 : 984; routeMap(v, c, { accent: ACCENT[ev.world], say: x => town(x, lang), at: small ? [0.2, 0.12, 0.8, 0.42] : [0.46, 0.2, 0.86, 0.72] }).catch(() => {}); }, [c, ev.world]);
  useEffect(() => { const n = cta.current; if (!n) return; const io = new IntersectionObserver(([x]) => setBar(!x.isIntersecting && x.boundingClientRect.top < 0)); io.observe(n); return () => io.disconnect(); }, []);
  const price = <span className="tab whitespace-nowrap">{tr(lang, 'from', { n: num(ev.eur, lang) })}</span>;
  return (
    <main lang={lang} data-world={ev.world} className="overflow-x-clip">
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
        {m.v ? <Film first key={m.v} src={m.v} className="absolute inset-0 -z-20 h-full w-full" /> : <img src={photo(m.p)} alt="" className="zoom absolute inset-0 -z-20 h-full w-full object-cover" />}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/.55),rgb(0_0_0/.05)_26%,rgb(0_0_0/.25)_48%,#000_99%)]" /><div className="absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,rgb(0_0_0/.7),transparent_62%)] md:block" />
        <header className={`${WRAP} flex items-center justify-between pt-5 md:pt-8`}>{mark}<LangPick lang={lang} /></header>
        <div className={`${WRAP} mt-auto grid items-end gap-12 pb-9 pt-40 md:grid-cols-[minmax(0,1fr)_auto] md:pb-16`}>
          <div>
            <p className="flex items-center gap-3 text-[16px] font-semibold"><Face name={host.name} s={40} /><span>{host.name}<span className="ml-2 inline-flex items-center gap-2 font-normal text-white/75"><Flag cc={host.cc} w={18} />{town(CITIES[host.city].name, lang)}</span></span></p>{host.code === STAR && <p className="mt-3 inline-block rounded-full bg-white/90 px-3.5 py-1.5 text-[14px] font-semibold text-black">{tr(lang, 'sample')}</p>}
            <h1 className="big mt-5 max-w-[12.5em] text-[clamp(3rem,7.6vw,7.4rem)]">{tr(lang, 'invites', { name: first, event: ev.name })}</h1>
            <p className="mt-5 text-[18px] font-medium md:text-[21px]">{dates(lang, ev.from, ev.to)}<span className="block text-white/75">{tr(lang, 'where')}</span></p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4"><a ref={cta} href={buy} className="btn !min-h-[62px] w-full !px-10 !text-[19px] sm:w-auto">{tr(lang, 'buy')}<span className="opacity-70">{price}</span></a>{ev.perk && <a href={buy} className="group/p flex min-h-11 items-center gap-2.5 text-[16.500px] font-semibold text-a"><Icon n="bolt" s={20} /><span className="underline decoration-a/45 decoration-2 underline-offset-[6px] transition-colors group-hover/p:decoration-a">{tr(lang, 'perk')}</span></a>}</div>
            {(host.sold > 2 || test) && <p className="tab mt-4 flex flex-wrap items-center gap-x-5 text-[15px] text-white/70">{host.sold > 2 && <span>{tr(lang, 'soldby', { n: num(host.sold, lang) })}</span>}{test && <a href={`/buy?ev=${ev.id}&code=${host.code}${link ? `&l=${link}` : ''}`} className="inline-flex min-h-11 items-center underline decoration-white/35 underline-offset-4 hover:text-white">{tr(lang, 'testpay')}</a>}</p>}
          </div>
          <div className="swing hidden pb-2 lg:block"><Pass name={host.name} city={host.city} spot={host.spot} code={host.code} level={host.level} lang={lang} w={300} /></div>
        </div>
      </section>

      <div className="noscroll fadex overflow-hidden py-3"><div className="marquee gap-3 pr-3" style={{ ['--dur' as string]: '80s' }}>{[...STRIP, ...STRIP].map((p, i) => <img key={i} src={photo(p, true)} alt="" loading="lazy" className="h-[190px] w-auto rounded-[18px] object-cover md:h-[260px]" />)}</div></div>

      <section className="relative isolate mt-16 overflow-hidden md:mt-24">
        <canvas ref={cv} width={1500} height={820} className="absolute left-1/2 top-0 -z-10 h-full w-auto min-w-full max-w-none -translate-x-1/2 opacity-90 [mask-image:radial-gradient(75%_75%_at_50%_50%,#000_40%,transparent)]" />
        <div className={`${WRAP} grid min-h-[560px] items-end pb-10 md:min-h-[680px]`}><div className="glass w-full max-w-[460px] rounded-[26px] p-6 md:p-8"><h2 className="big text-[clamp(2.1rem,3.6vw,3.2rem)]">{tr(lang, 'how')}</h2><div className="mt-5"><CityField lang={lang} cc={cc} value={city} onPick={i => i !== undefined && setCity(i)} /></div><p className="mt-5 text-[17px] leading-relaxed text-[#d4d7dc]">{tr(lang, 'howd', { city: c.name, km: num(kmToFestival(c), lang) })}</p></div></div>
      </section>

      <section className="mt-16 md:mt-28">
        <h2 className={`big ${WRAP} text-[clamp(2.4rem,5.6vw,5rem)]`}>{tr(lang, 'summer')}</h2>
        <div className="noscroll mt-8 flex snap-x gap-4 overflow-x-auto px-5 md:px-[max(40px,calc((100vw-1240px)/2))]">{EVENTS.map(e => <a key={e.id} href={shops[e.id]} aria-current={e.id === ev.id || undefined} data-world={e.world} className="group relative isolate flex aspect-[3/4] w-[62vw] max-w-[250px] shrink-0 snap-center flex-col justify-end overflow-hidden rounded-[24px] p-5 aria-[current]:shadow-[inset_0_0_0_2.500px_var(--a)]"><img src={photo(EVENT_MEDIA[e.id].p, true)} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" /><i className="absolute inset-0 -z-10 bg-gradient-to-t from-black/95 via-black/25 to-transparent" /><b className="big text-[29px]">{e.name}</b><span className="mt-2 text-[14px] text-white/75">{dates(lang, e.from, e.to)}</span><span className="mt-1 text-[15px] font-semibold text-a">{tr(lang, 'from', { n: num(e.eur, lang) })}</span></a>)}</div>
      </section>

      <section className={`${WRAP} mt-20 md:mt-32`}><div className="relative isolate overflow-hidden rounded-[34px] px-7 py-12 md:px-14 md:py-16"><Film src="hands" className="absolute inset-0 -z-20 h-full w-full" /><i className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(0_0_0/.86),rgb(0_0_0/.35))]" /><h2 className="big max-w-[10em] text-[clamp(2.4rem,5vw,4.6rem)]">{tr(lang, 'own')}</h2><p className="mt-4 max-w-[30rem] text-[18px] leading-relaxed text-white/85">{tr(lang, 'ownd')}</p><a href={`/${host.slug}/invite`} className="btn white mt-8">{tr(lang, 'cta')}</a></div></section>
      <footer className={`${WRAP} flex flex-wrap justify-between gap-4 pb-32 pt-12 text-[14px] text-dim md:pb-12`}><p className="max-w-[46rem]">#ad. {first} earns a commission on tickets from this link. Hackstage prototype by Alex and Darius. Photos: Beach, Please! and NIBIRU.</p><a href="/" className="hover:text-white">NIBIRU Worldwide</a></footer>

      <div className={`fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))] transition-transform duration-300 ${bar ? '' : 'translate-y-[130%]'}`} aria-hidden={!bar}><div className="glass mx-auto flex max-w-[760px] items-center gap-4 rounded-full py-2 pl-6 pr-2"><span className="min-w-0 flex-1 leading-tight"><b className="block truncate text-[16px] font-semibold">{ev.name}</b><span className="text-[14px] text-soft">{price}</span></span><a href={buy} tabIndex={bar ? 0 : -1} className="btn">{tr(lang, 'buy')}</a></div></div>
    </main>
  );
}
export { eur };
