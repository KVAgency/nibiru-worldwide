'use client';
// Where every number comes from, and the last night.
import { useState } from 'react';
import { Icon, act, ago } from '@/components/ui';
import { Wait, toast, usePart } from './bits';

type Src = { id: string; what: string; from: string; when: string; on: boolean; needs: string };
type Night = { at: number; youtube: number; songs: number; climb: string[]; stop: string[]; wrote: number };
export function Sources({ after }: { after?: () => void }) {
  const { data: d, reload } = usePart<{ now: number; list: Src[]; night: Night | null; names: Record<string, string> }>('sources', '', 15000), [busy, setBusy] = useState(false);
  if (!d) return <Wait h={380} />;
  const load = async () => { setBusy(true); const r = await act('loadnow', {}); setBusy(false); if (r.error) return toast(r.error, true); toast(`Loaded. ${r.climb} ${r.climb === 1 ? 'song' : 'songs'} can climb`); reload(); after?.(); }, n = d.night, names = (ids: string[]) => ids.map(x => d.names[x]).filter(Boolean).join(', ');
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4"><p className="text-[16px]">{n ? <>Last load {ago(n.at, d.now)} ago. {n.climb.length > 0 && <><b className="text-a">Ready to climb: {names(n.climb)}.</b> </>}{n.stop.length > 0 && <span className="text-[#ffb3b3]">Not working: {names(n.stop)}.</span>}</> : 'Loads every night at 05:00.'}</p><button type="button" className="btn ghost s" disabled={busy} onClick={load}><Icon n="repost" s={16} />{busy ? 'Loading' : 'Load now'}</button></div>
      <div className="rows">{d.list.map(x => <div key={x.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 py-3.5 md:grid-cols-[auto_minmax(0,1fr)_minmax(0,1.25fr)_auto]"><span className={`grid size-9 place-items-center rounded-full ${x.on ? 'bg-good/15 text-[#6ff0a8]' : 'bg-white/[.06] text-dim'}`}><Icon n={x.on ? 'check' : 'clock'} s={17} /></span><b className="text-[16px] font-semibold">{x.what}</b><span className="col-span-2 col-start-2 row-start-2 text-[15px] text-soft md:col-span-1 md:col-start-3 md:row-start-1">{x.from}{!x.on && <span className="block text-[14px] text-dim">Needs: {x.needs}</span>}</span><span className={`tag ${x.on ? 'good' : ''}`}>{x.on ? x.when : 'Not yet'}</span></div>)}</div>
    </div>
  );
}
