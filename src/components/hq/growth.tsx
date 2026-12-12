'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Flag, Icon, ago } from '@/components/ui';
import { FORMATS } from '@/lib/brand';
import { COUNTRIES, LANGS, LANG_NAME, type Lang } from '@/lib/geo';
import { FLOWS, fill, type FlowId } from '@/lib/flows';
import { tickets } from '@/lib/app-words';
import { big } from '@/lib/reach';
import { save } from '@/lib/render';
import { Err, Head, Seg, Wait, n0, toast, useHq, usePart } from './bits';

/* ---------- links and funnel: from a post to a sale ---------- */
const STEP = [['visits', 'Visits'], ['joined', 'Signed up'], ['posted', 'Posted'], ['sold', 'Sold a ticket']] as const;
export function Links() {
  const { origin } = useHq(), { data: d, error } = usePart('growth', '', 5000), [name, setName] = useState(''), [qr, setQr] = useState(''), slug = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'stage', url = `${origin}/go/${slug}`;
  useEffect(() => { QRCode.toDataURL(url, { margin: 1, width: 720, color: { dark: '#000000', light: '#ffffff' } }).then(setQr).catch(() => {}); }, [url]);
  const rows: any[] = d?.funnel ?? [], sum = Object.fromEntries(STEP.map(([k]) => [k, rows.reduce((a, x) => a + x[k], 0)])) as Record<string, number>, tickets = rows.reduce((a, x) => a + x.tickets, 0), max = Math.max(1, ...rows.map(r => r.visits)), shapes = STEP.map(([k]) => Math.max(0.045, Math.sqrt(sum[k] / Math.max(1, sum.visits))));
  return (
    <>
      <Head title="Links and funnel" /><Err text={error} />
      {!d ? <Wait h={600} /> : <>
        <section aria-label="Funnel" className="relative h-[250px] overflow-hidden rounded-[22px] bg-[#08090a]">
          <svg viewBox="0 0 1000 250" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden><defs><linearGradient id="fun" x1="0" x2="1"><stop offset="0" stopColor="var(--a)" stopOpacity=".16" /><stop offset="1" stopColor="var(--a)" stopOpacity=".75" /></linearGradient></defs><path fill="url(#fun)" d={(() => { const x = [0, 250, 500, 750, 1000], h = [...shapes, shapes[3]].map(v => v * 118), up = x.map((a, i) => (i ? `C${x[i - 1] + 125} ${125 - h[i - 1]} ${a - 125} ${125 - h[i]} ${a} ${125 - h[i]}` : `M0 ${125 - h[0]}`)).join(''), dn = [...x].reverse().map((a, r) => { const i = x.length - 1 - r; return r ? `C${x[i + 1] - 125} ${125 + h[i + 1]} ${a + 125} ${125 + h[i]} ${a} ${125 + h[i]}` : `L${a} ${125 + h[i]}`; }).join(''); return `${up}${dn}Z`; })()} /></svg>
          <div className="relative grid h-full grid-cols-4">{STEP.map(([k, n], i) => <div key={k} className={`flex flex-col justify-between p-4 md:p-6 ${i ? 'border-l border-white/10' : ''}`}><div><b className="big tab block text-[30px] md:text-[46px]">{n0(sum[k])}</b><span className="text-[13.500px] text-[#d4d7dc] md:text-[15px]">{n}</span></div>{i > 0 && <span className="tab text-[14px] md:text-[15px]"><b>{sum[STEP[i - 1][0]] ? Math.round((sum[k] / sum[STEP[i - 1][0]]) * 100) : 0}%</b><span className="hidden text-white/65 md:inline"> go on</span></span>}</div>)}</div>
        </section>
        <div className="mt-12 grid grid-cols-1 gap-12 xl:grid-cols-[minmax(0,1fr)_270px] xl:gap-8 2xl:grid-cols-[minmax(0,1fr)_330px] 2xl:gap-12">
          <section className="min-w-0"><h2 className="mb-3 text-[19px] font-semibold">Where creators come from</h2><div className="overflow-x-auto"><table className="table"><thead><tr><th>Source</th><th className="w-[130px]">Visits</th><th className="r">Signed up</th><th className="r">Of 100</th><th className="r">Posted</th><th className="r">Sold</th><th className="r">Tickets</th><th /></tr></thead><tbody>{rows.map(r => <tr key={r.id}><td><b className="font-semibold">{r.name}</b><span className="block max-w-[230px] whitespace-normal text-[13.500px] leading-snug text-dim">{r.how || r.where}</span></td><td><span className="flex w-[118px] items-center gap-2.5"><i className="block h-[10px] shrink-0 rounded-r-[4px] bg-a" style={{ width: Math.max(3, Math.round((r.visits / max) * 66)) }} /><span className="tab text-[14px]">{n0(r.visits)}</span></span></td><td className="r tab text-[16px] font-semibold">{n0(r.joined)}</td><td className="r tab">{r.visits ? Math.round((r.joined / r.visits) * 100) : 0}</td><td className="r tab">{n0(r.posted)}</td><td className="r tab">{n0(r.sold)}</td><td className="r tab">{n0(r.tickets)}</td><td className="r"><Copy text={`${origin}/go/${r.id}`} label={<Icon n="link" s={15} />} done="" className="btn ghost xs !px-2.5" /></td></tr>)}</tbody><tfoot><tr><td className="text-soft">All</td><td /><td className="r tab font-semibold">{n0(sum.joined)}</td><td /><td className="r tab">{n0(sum.posted)}</td><td className="r tab">{n0(sum.sold)}</td><td className="r tab font-semibold">{n0(tickets)}</td><td /></tr></tfoot></table></div></section>
          <section className="panel h-fit p-6"><h2 className="text-[19px] font-semibold">New link</h2><input value={name} onChange={ev => setName(ev.target.value)} placeholder="stage" aria-label="Name of the link" className="field s mt-4 !min-h-11" /><p className="mt-2 break-all text-[14px] text-soft">{url}</p>{qr && <img src={qr} alt="QR code" className="mt-4 w-full rounded-2xl" />}<div className="mt-4 flex gap-2.5"><Copy text={url} label="Copy link" className="btn s flex-1" /><button type="button" className="btn ghost s" onClick={async () => { save(await (await fetch(qr)).blob(), `qr-${slug}.png`); toast('QR code saved'); }}><Icon n="down" s={16} />PNG</button></div></section>
        </div>
      </>}
    </>
  );
}

/* ---------- emails and phone messages ---------- */
const V: Record<string, string> = { name: 'Mila', code: 'MILA-4T', hook: 'POV: 8 pm, feet in the sand, first bass', eur: '€10.00', qty: '1', event: 'Beach, Please! 2027', title: 'Galaxia: a new name is on the line-up', level: 'Elite Performer', pct: '10', n: '14', m: '9', owner: 'Sofia', step: 'Europe' };
const SONG = { name: 'Etaj 9', title: 'Ultimul tren' }, OWN: Partial<Record<FlowId, Record<string, string>>> = { won: { n: '48' }, paid: { eur: '€131.25' }, songin: SONG, songup: { ...SONG, eur: '€8,000' } };
/** What a phone shows under the title: the first line after the greeting, without the address. */
const under = (body: string) => { const l = body.split('\n').filter(Boolean); return l[l.length > 1 && l[0].length < 24 ? 1 : 0].replace(/:?\s*https?:\/\/\S+/g, '').replace(/\s*:$/, ''); };
const STATE: Record<string, [string, string]> = { sent: ['Sent', 'good'], waiting: ['Waiting', 'warn'], failed: ['Failed', 'bad'], app: ['In the app', 'info'] };
export function Emails() {
  const { person, origin } = useHq(), { data: d, error } = usePart('mail', '', 5000), [id, setId] = useState<FlowId>('welcome'), [lang, setLang] = useState<Lang>('en'), f = FLOWS[id], m = fill(id, lang, { ...V, tickets: tickets(lang, 28), link: `${origin}/mila`, app: `${origin}/${id.startsWith('song') ? 'artist' : 'app'}`, ...OWN[id] });
  return (
    <>
      <Head title="Emails" /><Err text={error} />
      <div className="grid gap-8 lg:grid-cols-[360px_1fr] xl:gap-12">
        <div className="space-y-1">{(Object.keys(FLOWS) as FlowId[]).map(k => <button key={k} type="button" aria-pressed={k === id} onClick={() => setId(k)} className="block w-full rounded-2xl px-4 py-3 text-left transition-colors hover:bg-white/[.04] aria-pressed:bg-white/[.08]"><span className="flex items-center justify-between gap-3"><b className="text-[16px] font-semibold">{FLOWS[k].name}</b><span className="flex gap-2 text-dim">{FLOWS[k].by.map(b => <Icon key={b} n={b === 'email' ? 'mail' : 'bell'} s={16} />)}</span></span><span className="text-[14px] text-soft">{FLOWS[k].when}</span></button>)}</div>
        <div><div className="flex flex-wrap gap-1.5" role="group" aria-label="Language">{LANGS.map(l => <button key={l} type="button" aria-pressed={l === lang} onClick={() => setLang(l)} className="chip s">{LANG_NAME[l]}</button>)}</div>
          <div key={id + lang} className="pop mt-5 overflow-hidden rounded-[22px] bg-white text-black" lang={lang}><div className="relative h-[150px] bg-black"><img src="/photos/night.webp" alt="" className="size-full object-cover opacity-80" /><img src="/icon.svg" alt="" className="absolute left-6 top-6 size-9" /></div><div className="px-7 pb-8 pt-7 md:px-10"><h2 className="text-[26px] font-semibold leading-tight tracking-tight">{m.subject}</h2><p className="mt-4 whitespace-pre-line text-[16.500px] leading-relaxed text-[#26282d]">{m.body}</p></div></div>
          {f.by.includes('push' as never) && <div className="glass mt-4 flex items-start gap-3.5 rounded-[20px] p-4" lang={lang}><img src="/icon.svg" alt="" className="size-10 rounded-xl" /><div><b className="text-[15.500px] font-semibold">{m.subject}</b><p className="line-clamp-2 text-[14.500px] text-soft">{under(m.body)}</p></div></div>}</div>
      </div>
      <section className="mt-14"><div className="mb-3 flex flex-wrap items-baseline justify-between gap-3"><h2 className="text-[19px] font-semibold">Outbox</h2>{d && !d.ready && <p className="text-[14.500px] text-soft">Emails wait here until the mail service has its key. App messages arrive now.</p>}</div>{!d?.mails.length ? <p className="rounded-2xl border border-dashed border-edge2 px-6 py-10 text-center text-[15.500px] text-soft">The first email goes out when somebody signs up.</p> : <div className="overflow-x-auto"><table className="table"><thead><tr><th>To</th><th>Message</th><th>Creator</th><th className="r">Status</th><th className="r">When</th></tr></thead><tbody>{d.mails.map((x: any) => <tr key={x.id} tabIndex={0} onClick={() => x.code && person(x.code)}><td>{x.to || 'app only'}</td><td className="max-w-[360px] truncate">{x.flow === 'team' ? x.body : x.subject}</td><td className="font-code text-[13.500px] text-soft">{x.code}</td><td className="r"><span className={`tag ${STATE[x.status][1]}`} title={x.why}>{STATE[x.status][0]}</span></td><td className="r text-soft">{ago(x.at, d.now)}</td></tr>)}</tbody></table></div>}</section>
    </>
  );
}

/* ---------- insights: what sells where ---------- */
const STEPS = ['#11361b', '#155226', '#1a7535', '#1f9c45', '#2fd05f'];
export function Insights() {
  const { go } = useHq(), { data: d, error } = usePart('insight', '', 10000), [by, setBy] = useState<'views' | 'tickets'>('views'), seen = by === 'views', rows: any[] = (seen ? d?.watch : d?.heat) ?? [], all: number[] = rows.flatMap(r => r.cells.filter((x: number | null) => x !== null)), at = (v: number) => (seen ? Math.log(Math.max(1, v)) : v), lo = Math.min(...all), hi = Math.max(...all), tone = (v: number) => Math.min(4, Math.floor(((at(v) - at(lo)) / Math.max(0.01, at(hi) - at(lo))) * 5)), say = (v: number) => (seen ? (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : n0(v)) : v.toFixed(1));
  return (
    <>
      <Head title="Insights" /><Err text={error} />
      {!d ? <Wait h={600} /> : <>
        <section><div className="mb-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-3"><div className="flex flex-wrap items-center gap-x-5 gap-y-3"><Seg label="Count" value={by} set={setBy} items={[['views', 'Views'], ['tickets', 'Tickets']]} /><h2 className="text-[19px] font-semibold">{seen ? 'Views of a usual video' : 'Tickets per 100 clicks'}, by country and kind of video</h2></div>{all.length > 0 && <p className="flex items-center gap-2 text-[14px] text-soft">{say(lo)}<span className="flex gap-[2px]">{STEPS.map(c => <i key={c} className="h-3 w-7 rounded-[3px]" style={{ background: c }} />)}</span>{say(hi)}</p>}</div>
          <div className="overflow-x-auto"><div className="grid min-w-[860px] gap-[3px]" style={{ gridTemplateColumns: `170px repeat(${FORMATS.length}, 1fr)` }}><span />{FORMATS.map(f => <span key={f} className="pb-1.5 text-center text-[14px] text-soft">{f}</span>)}{rows.map((r: any) => { const best = Math.max(...r.cells.filter((x: number | null) => x !== null)); return [<span key={r.cc} className="flex items-center gap-2.5 text-[15px] font-medium"><Flag cc={r.cc} />{COUNTRIES[r.cc].name}</span>, ...r.cells.map((v: number | null, i: number) => <span key={r.cc + i} title={v === null ? (seen ? 'Not enough videos yet' : 'Not enough clicks yet') : `${COUNTRIES[r.cc].name}, ${FORMATS[i]}: ${seen ? `${n0(v)} views a video` : `${v} tickets per 100 clicks`}`} className="tab grid h-[50px] place-items-center rounded-[6px] text-[15.500px]" style={{ background: v === null ? '#0d0e11' : STEPS[tone(v)], color: v !== null && tone(v) >= 4 ? '#001b04' : '#fff', fontWeight: v === best ? 700 : 450, boxShadow: v === best ? 'inset 0 0 0 2px #fff' : undefined }}>{v === null ? <span className="text-[13px] text-dim">{seen ? 'few videos' : 'few clicks'}</span> : say(v)}</span>)]; })}</div></div>
        </section>
        <section className="mt-12"><h2 className="mb-2 text-[19px] font-semibold">What to do with it</h2><div className="grid gap-x-12 md:grid-cols-3">{d.moves.map((m: any) => <div key={m.id} className="border-t border-edge py-5"><p className="text-[17px] font-semibold leading-snug">{m.title}</p><p className="mt-1.5 text-[15px] leading-snug text-soft">{m.why}</p><button type="button" className="btn ghost s mt-4" onClick={() => (m.id === 'gap' ? go('outreach') : go(`campaigns?to=${m.scope}&idea=${m.id}`))}>{m.act}</button></div>)}</div></section>
      </>}
    </>
  );
}
