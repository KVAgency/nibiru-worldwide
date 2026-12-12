'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { Lang } from '@/lib/geo';
import { eventById } from '@/lib/brand';
import { EVENT_MEDIA, photo } from '@/lib/media';
import { dates, eur, tr } from '@/lib/i18n';
import { aw } from '@/lib/app-words';
import { Count, Film, Icon, LangPick, act } from './ui';

export function Buy({ lang, ev: evId, code, link, host }: { lang: Lang; ev: string; code: string; link: string; host: string }) {
  const ev = eventById(evId), m = EVENT_MEDIA[ev.id], [qty, setQty] = useState(2), [busy, setBusy] = useState(false), [error, setError] = useState(''), [done, setDone] = useState<{ id: string; qr: string; self?: boolean }>(), n = ev.eur * qty;
  useEffect(() => { if (done) scrollTo({ top: 0 }); }, [done]);
  const pay = async () => { setBusy(true); setError(''); const r = await act('buy', { ev: ev.id, code, link, qty }); setBusy(false); if (r.error) return setError(r.error); setDone({ id: r.id, self: r.self, qr: await QRCode.toDataURL(`TEST-TICKET ${r.id}`, { margin: 0, width: 420, color: { dark: '#000000', light: '#ffffff' } }) }); };
  return (
    <main lang={lang} data-world={ev.world} className="relative isolate grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative h-[34vh] overflow-hidden lg:sticky lg:top-0 lg:h-dvh">{m.v ? <Film first src={m.v} className="absolute inset-0 h-full w-full" /> : <img src={photo(m.p)} alt="" className="zoom absolute inset-0 h-full w-full object-cover" />}<i className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/.4),transparent_40%,#000)] lg:bg-[linear-gradient(90deg,rgb(0_0_0/.25),transparent_50%,#000),linear-gradient(180deg,transparent_50%,rgb(0_0_0/.8))]" /><div className="absolute inset-x-5 bottom-6 md:inset-x-10 lg:bottom-12"><h1 className="big text-[clamp(2.9rem,6.4vw,6.2rem)]">{ev.name}</h1><p className="mt-3 text-[17px] font-medium md:text-[20px]">{dates(lang, ev.from, ev.to)}</p></div></aside>
      <section className="mx-auto flex w-full max-w-[560px] flex-col px-5 pb-10 pt-6 md:px-8 lg:justify-center">
        <div className="mb-8 flex items-center justify-between lg:absolute lg:right-10 lg:top-8"><span className="tag warn h-8 px-3.5 text-[14px]">{tr(lang, 'testpay')}</span><LangPick lang={lang} className="ml-3" /></div>
        {!done ? <>
          <h2 className="big text-[clamp(2.2rem,4vw,3.3rem)]">{tr(lang, 'qty')}</h2>
          <div className="mt-6 flex items-center gap-4"><button type="button" aria-label="Less" className="btn ghost !min-h-[64px] !w-[64px] !px-0 text-[26px]" disabled={qty < 2} onClick={() => setQty(qty - 1)}>−</button><span className="big tab w-[1.3em] text-center text-[84px] leading-none">{qty}</span><button type="button" aria-label="More" className="btn ghost !min-h-[64px] !w-[64px] !px-0 text-[26px]" disabled={qty > 7} onClick={() => setQty(qty + 1)}>+</button></div>
          <dl className="rows mt-8 text-[17px]"><div className="flex justify-between py-4"><dt className="text-soft">{qty} × {ev.name}</dt><dd className="tab font-semibold">{eur(n, lang)}</dd></div>{ev.perk && <div className="flex justify-between gap-5 py-4"><dt className="flex items-center gap-2.5 text-a"><Icon n="bolt" s={18} />{tr(lang, 'perk')}</dt><dd className="tab font-semibold text-a">{eur(0, lang)}</dd></div>}<div className="flex items-end justify-between py-4"><dt className="font-code text-[15px] text-soft">{code}</dt><dd className="big text-[46px]"><Count n={n} f={x => eur(Math.round(x), lang)} /></dd></div></dl>
          {error && <p role="alert" className="mb-4 rounded-2xl bg-bad/15 px-5 py-4 font-medium text-[#ffb3b3]">{error}</p>}
          <button type="button" className="btn mt-2 w-full !min-h-[64px] !text-[19px]" disabled={busy} onClick={pay}>{tr(lang, 'pay', { n })}</button><p className="mt-4 text-center text-[15px] text-soft">{tr(lang, 'nocard')}</p>
        </> : <>
          <h2 className="big pop text-[clamp(2.4rem,4.4vw,3.6rem)]">{tr(lang, 'seeyou')}</h2><p className="mt-3 text-[17px] text-soft">{tr(lang, 'thanks', { n: qty, event: ev.name })}</p>
          <div className="pop relative mt-8 flex overflow-hidden rounded-[24px] bg-white text-black" style={{ animationDelay: '.12s', maskImage: 'radial-gradient(circle 13px at calc(100% - 168px) 0, transparent 98%, #000), radial-gradient(circle 13px at calc(100% - 168px) 100%, transparent 98%, #000)', maskComposite: 'intersect' }}><div className="relative min-w-0 flex-1 p-5"><img src={photo(m.p, true)} alt="" className="absolute inset-0 h-full w-full object-cover" /><i className="absolute inset-0 bg-black/45" /><div className="relative flex h-full min-h-[148px] flex-col justify-between text-white"><b className="big text-[clamp(1.6rem,5vw,2.2rem)]">{ev.name}</b><span className="text-[14px] font-medium">{dates(lang, ev.from, ev.to)}<span className="mt-1.5 flex items-center gap-1.5 font-bold text-a"><Icon n="bolt" s={15} />Fast Lane × {qty}</span></span></div></div><div className="w-[168px] border-l-2 border-dashed border-black/25 p-4 text-center"><img src={done.qr} alt="Test ticket" className="w-full" /><p className="mt-2 font-code text-[12px]">{done.id.toUpperCase()}</p></div></div>
          {done.self && <p className="mt-4 rounded-2xl bg-warn/15 px-5 py-3.5 text-[15px] text-[#ffcb6b]">{aw(lang, 'selfbuy')}</p>}
          <div className="pop relative isolate mt-8 overflow-hidden rounded-[26px] p-6 md:p-8" style={{ animationDelay: '.3s' }}><Film src="hands" className="absolute inset-0 -z-20 h-full w-full" /><i className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 to-black/45" /><h3 className="big text-[clamp(1.9rem,4vw,2.7rem)]">{tr(lang, 'own')}</h3><p className="mt-2.5 max-w-[26rem] text-[16.500px] text-white/85">{tr(lang, 'ownd')}</p><a className="btn mt-6" href="/join">{tr(lang, 'cta')}</a></div>
        </>}
        <p className="mt-8 text-[13.500px] text-dim">{host ? <a href={`/c/${code}?ev=${ev.id}`} className="hover:text-white">{host}: {code}</a> : null}</p>
      </section>
    </main>
  );
}
