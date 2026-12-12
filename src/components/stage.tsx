'use client';
// The big screen. People scan the code, their pass drops in here and a line runs from their city to the beach.
import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { seat } from '@/lib/brand';
import { CITIES } from '@/lib/geo';
import { big } from '@/lib/reach';
import { Count, Flag, useLive } from './ui';
import { Globe, type Dot, type Ping } from './globe';
import { Pass } from './pass';

type Join = { code: string; name: string; city: number; spot: number; level: number; /** Set when the pass drops in because of a new level. */ id?: string; up?: string; pct?: number; sample?: boolean };
type Sale = Ping & { name: string; city: string; cc: string; qty: number; ev: string };
type Data = { people: number; tickets: number; creators: number; joins: Join[]; ups?: Join[]; sales: Sale[] };

export function Stage({ origin, dots, first }: { origin: string; dots: Dot[]; first: Data }) {
  const { data } = useLive<Data>('/api/pulse?stage=1', 1800), d = data ?? first, [qr, setQr] = useState(''), [who, setWho] = useState<Join | undefined>(first.joins[0]), [sale, setSale] = useState<Sale>(), [pings, setPings] = useState<Ping[]>([]), [full, setFull] = useState(false);
  const known = useRef<Set<string> | null>(null), people = useRef<Join[]>([]), sold = useRef<Sale[]>([]), fly = (p: Ping) => setPings(x => [...x.slice(-7), p]);
  useEffect(() => { QRCode.toDataURL(`${origin}/go/stage`, { margin: 1, width: 900 }).then(setQr); }, [origin]);
  useEffect(() => { const on = () => setFull(!!document.fullscreenElement), wake = () => { if (!document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); }; wake(); document.addEventListener('visibilitychange', wake); document.addEventListener('fullscreenchange', on); return () => { document.removeEventListener('visibilitychange', wake); document.removeEventListener('fullscreenchange', on); }; }, []);
  // New people and sales wait in line, so everybody gets their moment.
  useEffect(() => {
    if (!data) return; const k = (known.current ??= new Set([...first.joins.map(j => j.code), ...data.sales.map(s => s.id), ...(data.ups ?? []).map(u => u.id!)]));
    for (const j of [...data.joins].reverse()) if (!k.has(j.code)) { k.add(j.code); people.current.push(j); }
    for (const u of data.ups ?? []) if (!k.has(u.id!)) { k.add(u.id!); people.current.push(u); }
    for (const s of [...data.sales].reverse()) if (!k.has(s.id)) { k.add(s.id); sold.current.push(s); }
  }, [data, first.joins]);
  useEffect(() => { const next = () => { const j = people.current.shift(); if (j) { setWho(j); const c = CITIES[j.city]; fly({ id: 'join ' + j.code, lat: c.lat, lng: c.lng }); } }, a = setInterval(next, 3000), b = setInterval(() => { const s = sold.current.shift(); if (s) { setSale(s); fly(s); } }, 2600); return () => { clearInterval(a); clearInterval(b); }; }, []);
  return (
    <main className="relative isolate h-dvh min-h-[560px] overflow-hidden bg-black" onDoubleClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}))}>
      <div className="absolute inset-0 -z-10"><Globe dots={dots} pings={pings} className="h-full w-full" dist={2.75} shift={[0.14, 0.07]} focus={{ lat: 33, lng: 37 }} label="Costinești" /><div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(0_0_0/.86),rgb(0_0_0/.35)_44%,transparent_64%)]" /><div className="absolute inset-x-0 bottom-0 h-[26vh] bg-gradient-to-t from-black" /></div>
      <header className="absolute left-[3.4vw] top-[4.5vh] flex items-center gap-[1.4vh]"><img src="/marks/nibiru.svg" alt="NIBIRU" className="h-[3vh]" /><span className="big text-[3.3vh] tracking-normal text-a">Worldwide</span></header>
      {!full && <button type="button" className="absolute right-[2vw] top-[4vh] z-10 rounded-full px-4 py-2 text-[15px] font-medium text-soft hover:bg-white/10 hover:text-white" onClick={() => document.documentElement.requestFullscreen().catch(() => {})}>Full screen</button>}
      <section className="absolute left-[3.4vw] top-[13vh]">
        <h1 className="big text-[min(17vh,8.6vw)]">Put your name<br />on the line-up</h1>
        <div className="mt-[5vh] flex items-center gap-[2.6vw]">
          <div className="size-[33vh] rounded-[2.6vh] bg-white p-[1.2vh] shadow-[0_0_12vh_-2vh_rgb(var(--aglow)/.7)]">{qr && <img src={qr} alt={`QR code to ${origin}/join`} className="size-full" />}</div>
          <dl className="grid gap-[2.6vh]">{([[d.people, 'people reached'], [d.tickets, 'tickets sold'], [d.creators, 'creators']] as const).map(([n, l], i) => <div key={l}><dd className={`big text-[6.4vh] leading-none ${i ? '' : 'text-a'}`}><Count n={n} f={i ? undefined : big} /></dd><dt className="mt-[.5vh] text-[2.1vh] leading-tight text-soft">{l}</dt></div>)}</dl>
        </div>
        <p className="mt-[2.4vh] flex items-baseline gap-[2.6vw] text-[2.4vh] font-semibold"><span className="min-w-[33vh]">{origin.replace(/^https?:\/\//, '')}</span><span className="text-[1.9vh] font-normal text-soft">Sample numbers</span></p>
      </section>
      <div className="absolute right-[7vw] top-[15vh] w-[min(25vw,50vh)]"><div key={who?.id ?? who?.code ?? 'you'} className="dropin"><div className="swing"><Pass name={who?.name ?? 'Your name'} city={who?.city} spot={who?.spot ?? 1} code={who?.code} level={who?.level ?? 1} look={who?.level ?? 0} w="min(25vw, 50vh)" tilt={false} /></div></div>{who?.up && <p key={`is now ${who.id}`} className="pop mt-[3.2vh] text-center text-[2.5vh] font-semibold" style={{ animationDelay: '.7s' }}>{who.name}{who.sample && <span className="font-normal text-soft"> (sample)</span>} is now {who.up}, {who.pct}%</p>}</div>
      <div className="absolute inset-x-[3.4vw] bottom-[3.4vh] flex h-[6vh] items-center gap-[1vw] overflow-hidden" aria-live="polite">
        {sale && <div key={sale.id} className="pop flex shrink-0 items-center gap-[.9vw] rounded-full bg-a py-[1.1vh] pl-[1vw] pr-[1.4vw] text-[2vh] text-on"><Flag cc={sale.cc} w={26} /><b>{sale.name}</b><span>{sale.qty} × {sale.ev}</span></div>}
        {d.joins.map(j => <div key={j.code} className="glass pop flex shrink-0 items-center gap-[.8vw] rounded-full py-[1.1vh] pl-[1vw] pr-[1.3vw] text-[2vh]"><Flag cc={CITIES[j.city].cc} w={26} /><b>{j.name}</b><span className="text-soft">{CITIES[j.city].name}</span><span className="big text-a">{seat(j.spot)}</span></div>)}
      </div>
    </main>
  );
}
