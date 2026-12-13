'use client';
// The first thing a new creator reads: a short message from the team, with one green button. The team sees when it was pressed.
import { useState } from 'react';
import { Icon } from '@/components/ui';
import { toast } from '@/components/hq/bits';
import { BONUS, LEVELS, seat, sizeOf } from '@/lib/brand';
import { how } from '@/lib/how';
import { eur, share } from '@/lib/i18n';
import { photo } from '@/lib/media';
import { town } from '@/lib/towns';
import { useMe } from './shell';

/** One bubble. They arrive one after another, like messages. */
const Say = ({ i, children }: { i: number; children: React.ReactNode }) => <div className="pop w-fit max-w-full rounded-[24px] rounded-bl-[7px] bg-[#16181c]/95 px-5 py-4 shadow-[inset_0_0_0_1px_rgb(255_255_255/.07)]" style={{ animationDelay: `${0.2 + i * 0.45}s` }}>{children}</div>;
const Rows = ({ h, items, icon }: { h: string; items: string[]; icon?: string }) => <><b className="block text-[17px] font-semibold">{h}</b><ol className="mt-2.5 space-y-2">{items.map((x, i) => <li key={x} className="flex gap-3 text-[16px] leading-snug text-[#dfe2e6]">{icon ? <Icon n={icon} s={18} className="mt-0.5 shrink-0 text-a" /> : <b className="tab w-[18px] shrink-0 text-a">{i + 1}</b>}{x}</li>)}</ol></>;

export function Welcome({ onClose }: { onClose: () => void }) {
  const { d, lang, act, reload } = useMe(), w = how(lang), m = d.me, k = ['small', 'mid', 'big'].indexOf(sizeOf(m.followers)), [reuse, setReuse] = useState(!!m.reuse), [busy, setBusy] = useState(false);
  const say = (t: string) => t.replace('{lo}', share(LEVELS[0].pct, lang)).replace('{hi}', share(LEVELS[4].pct, lang)).replace('{eur}', eur(BONUS.eur, lang)).replace('{n}', String(BONUS.every));
  const yes = async () => { setBusy(true); if (!m.demo) { const r = await act('agree', { reuse }); if (r.error) { setBusy(false); return toast(r.error, true); } reload(); } onClose(); };
  return (
    <div role="dialog" aria-modal aria-label={w.hi.replace('{name}', m.name)} className="fixed inset-0 z-[70] overflow-y-auto bg-black"><img src={photo('people')} alt="" className="fixed inset-0 size-full object-cover opacity-45" /><i className="fixed inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/.35),rgb(0_0_0/.88)_60%)]" />
      <div className="relative mx-auto flex min-h-dvh max-w-[540px] flex-col justify-end gap-2.5 px-4 pt-8 md:justify-center md:py-10">
        <div className="mb-2 flex items-center gap-3.5"><span className="grid size-[50px] place-items-center rounded-full bg-black shadow-[0_0_0_2px_var(--a)]"><img src="/marks/nibiru-icon.svg" alt="" className="h-[22px]" /></span><b className="text-[18px] font-semibold">NIBIRU Worldwide</b></div>
        <Say i={0}><p className="text-[24px] font-semibold leading-tight">{w.hi.replace('{name}', m.name)}</p><p className="mt-1.5 text-[16.5px] text-[#dfe2e6]">{w.seat.replace('{seat}', seat(d.rank.city.rank)).replace('{city}', town(m.cityName, lang))}</p></Say>
        <Say i={1}><b className="block text-[17px] font-semibold">{w.deals[k][0]}</b><p className="mt-1.5 text-[16px] leading-snug text-[#dfe2e6]">{say(w.deals[k][1])} {k === 2 ? w.fee : w.when}</p></Say>
        <Say i={2}><Rows h={w.first} items={w.firsts} /></Say>
        <Say i={3}><Rows h={w.rules} items={w.three} icon="check" /><a href="/how" target="_blank" rel="noreferrer" className="mt-3.5 inline-flex min-h-8 items-center gap-2 text-[15.5px] font-semibold text-a">{w.name}<Icon n="right" s={16} /></a></Say>
        <div className="pop sticky bottom-0 -mx-4 bg-[linear-gradient(180deg,transparent,#000_40px)] px-4 pb-4 pt-12 md:static md:bg-none md:pb-0 md:pt-2" style={{ animationDelay: '2s' }}>
          <label className="flex cursor-pointer items-center gap-3.5 px-1 py-1 text-[15.5px]"><input type="checkbox" className="size-6 shrink-0 accent-[var(--a)]" checked={reuse} onChange={ev => setReuse(ev.target.checked)} />{w.reuse}</label>
          <button type="button" className="btn mt-2 w-full !min-h-[62px] !text-[19px]" disabled={busy} onClick={yes}>{w.ok}</button>
        </div>
      </div>
    </div>
  );
}
