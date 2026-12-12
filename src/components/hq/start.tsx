'use client';
// Onboarding: three ways in. How many reach each step, who waits, one button that writes to them.
import { useState } from 'react';
import { Face, Flag, Icon, act, ago } from '@/components/ui';
import { Empty, Err, Head, Seg, Wait, n0, toast, useHq, usePart } from './bits';

type Stop = { id: string; name: string; nudge: string; reach: number; go: number; here: number; stuck: number; wait: number };
type Spot = { id: string; code: string; name: string; cc: string; city: string; at: number; since: number; demo: boolean; nudged?: number; score: number };
type Way = { id: 'creator' | 'clipper' | 'artist'; name: string; goal: string; all: number; late: number; stops: Stop[]; stuck: Spot[] };

export function Start() {
  const { data: d, error, reload } = usePart<{ now: number; paths: Way[] }>('start', '', 8000), { person, go } = useHq(), [id, setId] = useState<Way['id']>('creator'), [at, setAt] = useState(-1), [busy, setBusy] = useState(false);
  if (!d) return <><Head title="Onboarding" /><Err text={error} /><Wait h={640} /></>;
  const w = d.paths.find(p => p.id === id)!, top = Math.max(1, w.all), list = w.stuck.filter(x => at < 0 || x.at === at), free = list.filter(x => !x.nudged), worst = w.stops.slice(1).reduce((a, s, i) => (s.go < a.go ? { go: s.go, i: i + 1 } : a), { go: 2, i: 1 }).i;
  const write = async (ids: string[]) => { setBusy(true); const r = await act('nudge', { path: id, ids }); setBusy(false); if (r.error) return toast(r.error, true); toast(`${r.n} ${r.n === 1 ? 'person' : 'people'} got the next step in their language`); reload(); };
  return (
    <>
      <Head title="Onboarding"><Seg label="Who" value={id} set={v => { setId(v); setAt(-1); }} items={d.paths.map(p => [p.id, p.name, n0(p.all)])} /></Head>
      <p className="-mt-2 mb-8 text-[19px]">{w.all ? <>{w.stops[worst].name} is the hardest step: <b className="text-a">{(w.stops[worst].go * 100).toFixed(0)} of 100</b> get there from the step before.</> : 'Nobody here yet.'}</p>
      <div className="noscroll -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0"><ol className="grid min-w-[840px] grid-cols-6 items-end gap-[3px]">{w.stops.map((s, i) => (
        <li key={s.id} className="self-start"><button type="button" aria-pressed={at === i} onClick={() => setAt(at === i ? -1 : i)} className="group block w-full text-left">
          <span className="block pb-2.5"><b className="big block text-[40px] leading-none">{n0(s.reach)}</b><span className={`mt-1.5 block text-[14px] ${i === worst ? 'font-semibold text-[#ffcb6b]' : 'text-soft'}`}>{i ? `${(s.go * 100).toFixed(0)} of 100 go on` : 'Start'}</span></span>
          <span className="relative block h-[210px] overflow-hidden rounded-t-[10px] bg-white/[.03] group-hover:bg-white/[.06]"><i className="absolute inset-x-0 bottom-0 rounded-t-[10px] bg-a transition-all duration-500" style={{ height: `${Math.max(1.5, (s.reach / top) * 100)}%`, opacity: 1 - i * 0.11 }} /></span>
          <span className={`block border-t-[3px] px-1 pt-3 ${at === i ? 'border-white' : 'border-transparent'}`}><b className="block text-[16.500px] font-semibold">{s.name}</b><span className="mt-1 block text-[14px] text-soft">{s.here ? `${n0(s.here)} are here${i < w.stops.length - 1 ? `, ${s.wait < 1 ? 'today' : `${s.wait.toFixed(0)} days`}` : ''}` : 'Nobody waits'}</span>{s.stuck > 0 && <span className="tag warn mt-2">{n0(s.stuck)} too long</span>}</span>
        </button></li>))}</ol></div>

      <section className="mt-14"><div className="mb-5 flex flex-wrap items-center justify-between gap-4"><h2 className="big text-[32px]">{at < 0 ? 'Waiting too long' : w.stops[at].name}</h2>{free.length > 0 && id !== 'artist' && <button type="button" className="btn" disabled={busy} onClick={() => write(free.map(x => x.id))}><Icon n="send" s={18} />Write to {free.length}</button>}</div>
        {!list.length ? <Empty icon="check" title="Nobody waits too long" /> : <div className="rows">{list.slice(0, 24).map(x => (
          <div key={x.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3.5"><button type="button" onClick={() => (id === 'artist' ? go('songs') : person(x.code))} className="flex min-w-0 flex-1 basis-[240px] items-center gap-3.5 text-left"><Face name={x.name} s={42} /><span className="min-w-0"><b className="block truncate text-[16.500px] font-semibold">{x.name}</b><span className="flex items-center gap-2 text-[14.500px] text-soft"><Flag cc={x.cc} w={17} />{x.city}</span></span></button>
            <span className="basis-[150px] text-[15px]">{w.stops[x.at].name}<span className="block text-[14px] text-dim">{Math.floor((d.now - x.since) / 864e5)} days</span></span><span className="basis-[230px] text-[15px] text-soft">{w.stops[x.at].nudge}</span>
            {id === 'artist' ? <button type="button" className="btn ghost s" onClick={() => go('songs')}>Open the song</button> : x.nudged ? <span className="tag good">Written {ago(x.nudged, d.now)} ago</span> : <button type="button" className="btn ghost s" disabled={busy} onClick={() => write([x.id])}>Write</button>}
          </div>))}</div>}
        {list.length > 24 && <p className="mt-4 text-[15px] text-dim">And {n0((at < 0 ? w.late : w.stops[at].stuck) - 24)} more.</p>}
      </section>
    </>
  );
}
