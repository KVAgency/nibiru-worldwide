'use client';
import { useState } from 'react';
import { Film, Flag, Icon, act, ago } from '@/components/ui';
import { photo } from '@/lib/media';
import { COUNTRIES } from '@/lib/geo';
import { short } from '@/lib/i18n';
import { Empty, Err, Head, Wait, askAI, n0, toast, useHq, usePart } from './bits';

const PIC: Record<string, string> = { trip: 'promenade', kdance: 'kpop', duo: 'couple', cost: 'food' }, GO: Record<string, string> = { links: 'Own video', songs: 'Song', invite: 'Invite', avatar: 'Profile picture' };
const gift = (m: { tickets: number; eur: number }) => (m.eur ? `€${m.eur}` : `counts as ${m.tickets} ${m.tickets === 1 ? 'ticket' : 'tickets'}`);

/* ---------- missions: the AI proposes, a person decides ---------- */
export function Missions() {
  const { pulse } = useHq(), { data: d, error, reload } = usePart('missions', '', 6000), [edit, setEdit] = useState<Record<string, string>>({}), say = async (id: string, ok: boolean, title?: string) => { const r = await act('idea', { id, ok, title }); if (r.error) return toast(r.error, true); toast(ok ? 'Live in every app' : 'Skipped'); reload(); pulse(); }, [pen, setPen] = useState(false), write = async () => { setPen(true); const r = await askAI({ kind: 'missions' }); setPen(false); if (r.error) return toast(r.error, true); toast('3 new ideas from this week’s numbers'); reload(); pulse(); };
  return (
    <>
      <Head title="Missions">{d?.ai && <button type="button" className="btn ghost s" disabled={pen} onClick={write}><Icon n="spark" s={17} />{pen ? 'Claude is reading the numbers' : 'Claude, 3 new ideas'}</button>}</Head><Err text={error} />
      {!d ? <Wait h={600} /> : <>
        <h2 className="mb-4 text-[19px] font-semibold">Ideas waiting for your yes</h2>
        {!d.ideas.length ? <Empty icon="check" title="You decided on every idea"><p>New ones come when the numbers change.</p></Empty> : <div className="grid gap-4 md:grid-cols-2">{d.ideas.map((m: any) => <article key={m.id} className="panel flex overflow-hidden"><img src={photo(PIC[m.id] ?? { links: 'promenade', songs: 'sunset', invite: 'couple' }[m.go as string] ?? 'crowd', true)} alt="" className="w-[132px] shrink-0 object-cover" /><div className="flex min-w-0 flex-1 flex-col p-5"><input aria-label="Title" value={edit[m.id] ?? m.title} onChange={ev => setEdit({ ...edit, [m.id]: ev.target.value })} className="-mx-2 w-[calc(100%+16px)] rounded-lg bg-transparent px-2 py-1 text-[18px] font-semibold outline-none hover:bg-white/[.05] focus:bg-white/[.07]" /><p className="mt-1 text-[15px] text-[#d4d7dc]">{m.detail}</p><p className="mt-2 text-[14px] text-soft">{m.why}</p><p className="mt-3 flex flex-wrap gap-2"><span className="tag">{m.every}</span><span className="tag">{GO[m.go]}</span><span className="tag good">{gift(m)}</span></p><div className="mt-auto flex gap-2.5 pt-5"><button type="button" className="btn s" onClick={() => say(m.id, true, edit[m.id] ?? m.title)}>Approve</button><button type="button" className="btn ghost s" onClick={() => say(m.id, false)}>Skip</button></div></div></article>)}</div>}
        <h2 className="mb-2 mt-12 text-[19px] font-semibold">Live now</h2>
        <div className="rows">{d.missions.map((m: any) => <div key={m.id} className="grid grid-cols-[1fr_auto] items-center gap-x-8 gap-y-2 py-4 md:grid-cols-[1.6fr_1fr_150px_120px]"><div><b className="text-[16px] font-semibold">{m.title}</b><p className="text-[14.500px] text-soft">{m.detail}</p></div><div className="hidden md:block"><span className="block h-[8px] rounded-full bg-white/10"><i className="block h-full rounded-full bg-a" style={{ width: `${Math.min(100, (m.done / Math.max(1, d.people)) * 100)}%` }} /></span></div><span className="tab text-right text-[14.500px]"><b className="text-[16px]">{n0(m.done)}</b> <span className="text-soft">finished it</span></span><span className="hidden text-right text-[14px] text-soft md:block">{gift(m)}</span></div>)}</div>
      </>}
    </>
  );
}

export const TONE: Record<string, [string, string, string]> = { ascunsa: ['#ff9fdb', '#5b1a6e', 'nebula'], ploi: ['#9fd0ff', '#1d3f6b', 'planets'], greseli: ['#ff8f7a', '#6d1420', 'promenade'], picatura: ['#7fe0ff', '#0a5a8c', 'coast'], aitot: ['#ffd27a', '#b5501c', 'sunset'], fulloption: ['#9dffb8', '#0a6b4e', 'dusk'], morenito: ['#d9a8ff', '#3a1c8c', 'galmoon'], tren: ['#ff9c8a', '#7a1330', 'promenade'], sefa: ['#ffe3a8', '#b0433f', 'islandsun'], lume: ['#7ff0e0', '#0b4a7a', 'wheel'], seara: ['#a9b8ff', '#1b2a86', 'blue'], telefon: ['#ff8ac4', '#5a0f5e', 'nebpink'], vara: ['#ffc58a', '#7a4a12', 'sunset'], km0: ['#b6ffea', '#105a63', 'island'], ploaie: ['#c4d4e6', '#2b4058', 'planets'] };
const PICK: [string, string, string][] = [['#8fd6ff', '#12467e', 'coast'], ['#ffb08f', '#7d1f2d', 'sunset'], ['#b0ffcf', '#0d5b47', 'dusk'], ['#e2b4ff', '#43207f', 'nebula'], ['#ffe08c', '#8a4b10', 'wheel'], ['#9ff3ff', '#0a5670', 'island']];
export const toneOf = (id: string) => TONE[id] ?? PICK[[...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % PICK.length];
/** A record with the light of its song. */
export function Disc({ id, className = '' }: { id: string; className?: string }) { const [a, b, p] = toneOf(id); return <div className={`relative aspect-square w-full max-w-[180px] overflow-hidden rounded-2xl ${className}`}><img src={photo(p, true)} alt="" className="absolute inset-0 size-full object-cover" /><i className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${a}66, ${b}bb)` }} /><i className="absolute left-1/2 top-1/2 aspect-square w-[74%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: `radial-gradient(circle, #000 0 5%, ${a} 5.5% 27%, #050506 27.5%), repeating-radial-gradient(circle, transparent 0 2px, rgb(255 255 255/.05) 3px)`, backgroundBlendMode: 'screen', boxShadow: '0 12px 40px -8px #000' }} /><i className="absolute left-1/2 top-1/2 aspect-square w-[74%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: 'conic-gradient(from 30deg, transparent 0 8%, rgb(255 255 255/.22) 13%, transparent 19% 50%, transparent 58%, rgb(255 255 255/.18) 63%, transparent 69%)' }} /></div>; }
