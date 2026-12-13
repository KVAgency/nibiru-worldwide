// Every door of the product on one page, each with a picture of what is behind it.
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import QRCode from 'qrcode';
import { LangPick } from '@/components/ui';
import { langFor } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'NIBIRU Worldwide, all the links' };

type Door = { to: string; pic: string; world: 'bp' | 'nb' | 'gr'; en: string; ro: string; /** The creator's screens have a picture per language, the team's screens have one. */ phone?: boolean; both?: boolean; wide?: boolean };
const DOORS: Door[] = [
  { to: '/join', pic: 'quiz', world: 'bp', en: 'Take the quiz', ro: 'Fă testul', phone: true },
  { to: '/app?as=SELLY', pic: 'app', world: 'gr', en: 'Selly’s app', ro: 'Aplicația lui Selly', phone: true },
  { to: '/selly', pic: 'fan', world: 'nb', en: 'Selly’s page', ro: 'Pagina lui Selly', phone: true },
  { to: '/hq', pic: 'team', world: 'bp', en: 'Team panel', ro: 'Panoul echipei', wide: true },
  { to: '/app/lineup?as=SELLY', pic: 'board', world: 'nb', en: 'Leaderboard', ro: 'Clasament', both: true },
  { to: '/how', pic: 'how', world: 'bp', en: 'How it works', ro: 'Cum funcționează', both: true },
  { to: '/hq/videos', pic: 'videos', world: 'nb', en: 'Every video is checked', ro: 'Fiecare clip e verificat' },
  { to: '/hq/winners', pic: 'winners', world: 'nb', en: 'Winning videos', ro: 'Clipuri câștigătoare' },
  { to: '/hq/songs', pic: 'songs', world: 'gr', en: 'Songs', ro: 'Piese', wide: true },
  { to: '/hq/numbers?next=1', pic: 'numbers', world: 'bp', en: 'Cost and return', ro: 'Cost și câștig' },
  { to: '/artist?as=etaj9', pic: 'artist', world: 'gr', en: 'An artist’s account', ro: 'Contul unui artist' },
  { to: '/stage', pic: 'stage', world: 'bp', en: 'Big screen', ro: 'Ecranul mare', wide: true },
];
const WORDS = {
  en: { h1: 'All the links', who: 'Alex and Darius, KV Agency. Table N124, Nexus Hall.', pdf: 'PDF, 19 pages', scan: 'The quiz on your phone', real: 'The artists and their songs are real. The rest is sample data: creators, views, sales, plays. Selly’s account is a sample.' },
  ro: { h1: 'Toate linkurile', who: 'Alex și Darius, KV Agency. Masa N124, Nexus Hall.', pdf: 'PDF, 19 pagini', scan: 'Testul, pe telefonul tău', real: 'Artiștii sunt reali, la fel și piesele lor. Restul e inventat: creatori, vizualizări, vânzări, ascultări. Contul Selly e o probă.' },
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const lang = await langFor((await searchParams).lang), l = lang === 'ro' ? 'ro' : 'en', w = WORDS[l], h = await headers(), host = h.get('host') ?? '';
  const qr = await QRCode.toDataURL(`${h.get('x-forwarded-proto') ?? 'http'}://${host}/join`, { margin: 1, width: 480 });
  return (
    <main lang={l} className="mx-auto max-w-[1400px] px-5 pb-12 pt-7 md:px-10">
      <header className="flex items-center justify-between"><a href="/" className="flex items-center gap-2.5" aria-label="NIBIRU Worldwide"><img src="/marks/nibiru.svg" alt="NIBIRU" className="h-[17px] md:h-[19px]" /><span className="big mt-px text-[19px] tracking-normal text-a md:text-[21px]">Worldwide</span></a><LangPick lang={lang} /></header>
      <div className="mb-10 mt-12 flex items-end justify-between gap-10 md:mb-12 md:mt-16"><div><h1 className="big text-[clamp(3.6rem,9.4vw,8.6rem)]">{w.h1}</h1><p className="mt-4 text-[17px] text-soft md:text-[19px]">{w.who}</p><a href="/nibiru-worldwide.pdf" className="btn ghost mt-7">{w.pdf}</a></div><div className="hidden shrink-0 text-center md:block"><img src={qr} alt="QR" className="size-[168px] rounded-[20px]" /><p className="mt-3 text-[15px] text-soft">{w.scan}</p></div></div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
        {DOORS.map(d => (
          <a key={d.to} href={d.to} data-world={d.world} className={`group relative isolate flex h-[440px] flex-col overflow-hidden rounded-[30px] border border-edge bg-[#07080a] transition duration-300 hover:border-white/30 ${d.phone ? 'md:h-[560px]' : 'md:h-[470px]'} ${d.wide ? 'md:col-span-2' : ''}`}>
            <i className="absolute inset-0 -z-10 opacity-30 transition-opacity duration-500 group-hover:opacity-60" style={{ background: 'radial-gradient(70% 60% at 50% 108%, var(--a), transparent)' }} />
            <div className="px-7 pt-7 md:px-8"><h2 className="big text-[32px] md:text-[38px]">{d[l]}</h2><p className="mt-1.5 truncate text-[15px] text-soft transition-colors group-hover:text-a">{host}{d.to}</p></div>
            {d.phone
              ? <img src={`/review/${d.pic}-${l}.jpg`} alt="" className="mx-auto mt-7 w-[270px] rounded-[40px] border-[6px] border-[#26282e] shadow-[0_40px_90px_-20px_#000] transition-transform duration-500 group-hover:-translate-y-3 md:w-[286px]" />
              : <img src={`/review/${d.pic}${d.both ? `-${l}` : ''}.jpg`} alt="" loading="lazy" className={`ml-7 mt-7 max-w-none rounded-tl-[18px] border-l border-t border-edge2 shadow-[0_0_80px_-10px_#000] transition-transform duration-500 group-hover:-translate-x-2 group-hover:-translate-y-2 md:ml-8 ${d.wide ? 'w-[640px] md:w-[calc(100%-2rem)]' : 'w-[640px]'}`} />}
          </a>
        ))}
      </div>
      <p className="mt-9 max-w-[52rem] text-[14.5px] text-dim">{w.real}</p>
    </main>
  );
}
