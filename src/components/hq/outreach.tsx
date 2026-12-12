'use client';
import { useEffect, useMemo, useState } from 'react';
import { Face, Flag, Icon, act } from '@/components/ui';
import { CITIES, COUNTRIES, LANGS, LANG_NAME, langOf, type Lang } from '@/lib/geo';
import { LEAD_FROM, GAPS, leadText, tierOf, type Lead } from '@/lib/outreach';
import { STAGES, STAGE_NAME, type Stage } from '@/lib/names';
import { parseLeads } from '@/lib/leads';
import { fitScore } from '@/lib/score';
import { short } from '@/lib/i18n';
import { Empty, Err, Head, Plat, Score, Seg, Sheet, Wait, n0, toast, useHq, usePart, profileUrl } from './bits';

const DAY = 864e5, PER_DAY = 30;                                       // platforms slow down accounts that write to many strangers
const lateBy = (l: Lead, now: number) => (l.due ? Math.floor((now - l.due) / DAY) : 0);
const when = (l: Lead, now: number) => { if (!l.due) return null; const d = Math.round((l.due - now) / DAY); return d < -0.5 ? [`${-d} ${d === -1 ? 'day' : 'days'} late`, 'bad'] : d <= 0 ? ['today', 'warn'] : [`in ${d} ${d === 1 ? 'day' : 'days'}`, '']; };
const open = (l: Lead) => profileUrl(l.platform, l.handle);

export function Outreach() {
  const { origin, pulse, person } = useHq(), { data: d, error, reload } = usePart<{ now: number; n: Record<Stage, number>; due: number; per: number[]; leads: Lead[] }>('leads', '', 8000), [tab, setTab] = useState<'due' | Stage>('due'), [q, setQ] = useState(''), [id, setId] = useState(''), [lang, setLang] = useState<Lang | ''>(''), [text, setText] = useState(''), [add, setAdd] = useState(false), [note, setNote] = useState('');
  const now = d?.now ?? 0, list = useMemo(() => (d?.leads ?? []).filter(l => (tab === 'due' ? !!l.due && l.due <= now + 6 * 36e5 : l.stage === tab) && (!q || `${l.handle} ${l.name} ${COUNTRIES[l.cc]?.name} ${l.city !== undefined ? CITIES[l.city].name : ''} ${l.niche}`.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => (tab === 'due' ? lateBy(b, now) - lateBy(a, now) : 0) || b.fit - a.fit), [d, tab, q, now]);
  const l = list.find(x => x.id === id) ?? list[0], msg = l && d ? leadText(l, d.per, origin, lang || langOf(l.cc)) : null, sent = (d?.leads ?? []).reduce((a, x) => a + x.touches.filter(t => !x.demo && now - t.at < DAY).length, 0);
  useEffect(() => { setText(msg?.text ?? ''); setNote(l?.note ?? ''); /* a new person or language: start from the prepared text */ }, [l?.id, l?.touches.length, lang, !!d]); // eslint-disable-line react-hooks/exhaustive-deps
  const run = async (type: string, data: object, say: string) => { const i = list.findIndex(x => x.id === l?.id), nx = list[i + 1] ?? list[i - 1], r = await act(type, data); if (r.error) return toast(r.error, true); toast(say); if (type !== 'leadnote' && nx) setId(nx.id); reload(); pulse(); };
  const copy = async () => { if (!l) return; await navigator.clipboard.writeText(text).catch(() => {}); if (l.demo) toast('Copied. This is an invented person, so no profile opens.'); else { toast('Copied. Paste it in the message window.'); window.open(open(l), '_blank', 'noreferrer'); } };
  return (
    <>
      <Head title="Outreach"><span className="tab text-[14.5px] text-soft">Sent today <b className="text-text">{sent}</b> of {PER_DAY}</span><button type="button" className="btn s" onClick={() => setAdd(true)}><Icon n="plus" s={16} />Add names</button></Head>
      <Err text={error} />
      {!d ? <Wait h={640} /> : <>
        <Seg label="Stage" value={tab} set={v => { setTab(v); setId(''); }} items={[['due', 'Write today', d.due], ...STAGES.map(s => [s, STAGE_NAME[s], d.n[s]] as [Stage, string, number])]} />
        {!list.length && !q ? <div className="mt-6"><Empty icon="check" title={tab === 'due' ? 'Everybody has an answer today' : 'Nobody here'}><button type="button" className="btn s mt-3" onClick={() => setAdd(true)}>Add names</button></Empty></div> : (
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(320px,400px)_1fr]">
            <div><label className="relative block"><Icon n="search" s={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-dim" /><input value={q} onChange={ev => setQ(ev.target.value)} placeholder="Name, city or topic" aria-label="Search" className="field s !min-h-11 !rounded-full !pl-10" /></label>
              <div className="noscroll mt-3 max-h-[290px] space-y-0.5 overflow-y-auto lg:max-h-[calc(100dvh-280px)]">{list.slice(0, 120).map(x => { const w = when(x, now); return <button key={x.id} type="button" onClick={() => { setId(x.id); setLang(''); }} aria-current={x.id === l?.id || undefined} className="flex w-full items-center gap-3.5 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-white/[.04] aria-[current]:bg-white/[.08]"><Face name={x.name} s={40} /><span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-semibold">@{x.handle}</b><span className="mt-0.5 flex items-center gap-2 text-[13.5px] text-soft"><Plat p={x.platform} s={13} />{short(x.followers)}<Flag cc={x.cc} w={16} /><span className="truncate">{x.city !== undefined ? CITIES[x.city].name : COUNTRIES[x.cc].name}</span></span></span><span className="flex flex-col items-end gap-1.5"><span className={`grid size-6 place-items-center rounded-md text-[12.5px] font-bold ${tierOf(x.fit) === 'A' ? 'bg-a text-on' : tierOf(x.fit) === 'B' ? 'bg-white/20' : 'bg-white/[.07] text-soft'}`} title={`Fit ${x.fit} of 100`}>{tierOf(x.fit)}</span>{w && <span className={`text-[12.5px] font-medium ${w[1] === 'bad' ? 'text-[#ff9c9c]' : w[1] === 'warn' ? 'text-[#ffcb6b]' : 'text-dim'}`}>{w[0]}</span>}</span></button>; })}{!list.length && <p className="px-3 py-8 text-[15px] text-soft">Nobody with this name.</p>}</div>
            </div>
            {l && msg && <article key={l.id} className="pop panel h-fit p-5 md:p-7">
              <div className="flex flex-wrap items-start gap-5"><Face name={l.name} s={64} /><div className="min-w-0 flex-1"><h2 className="text-[24px] font-semibold tracking-tight">@{l.handle}{l.demo && <span className="tag ml-3 align-middle">sample</span>}</h2><p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14.5px] text-soft"><span className="flex items-center gap-1.5"><Plat p={l.platform} />{n0(l.followers)} followers</span><span>{n0(l.median)} views on a normal post</span><span>{l.niche}</span><span className="flex items-center gap-2"><Flag cc={l.cc} />{l.city !== undefined ? CITIES[l.city].name : COUNTRIES[l.cc].name}</span></p><p className="mt-1.5 text-[14px] text-dim">{l.from}</p></div><Score v={l.fit} s={58} /></div>

              {l.code ? <div className="mt-7 flex flex-wrap items-center gap-4 rounded-2xl bg-a/10 px-5 py-4"><Icon n="check" className="text-a" /><p className="flex-1 text-[15.5px]"><b>{l.name} joined.</b> From now on the stage follows their videos and sales.</p><button type="button" className="btn s" onClick={() => person(l.code!)}>Open creator</button></div> : <>
                <ol className="mt-7 grid grid-cols-4 gap-2" aria-label="Messages">{[0, GAPS[0], GAPS[0] + GAPS[1], GAPS[0] + GAPS[1] + GAPS[2]].map((day, i) => { const t = l.touches[i], cur = i === l.touches.length && l.stage !== 'no'; return <li key={day}><i className={`block h-1 rounded-full ${t ? 'bg-a' : cur ? 'bg-white/70' : 'bg-white/10'}`} /><span className={`mt-2 block text-[13.5px] ${cur ? 'font-semibold' : 'text-soft'}`}>{day === 0 ? 'First message' : `Day ${day}`}</span><span className="block text-[12.5px] text-dim">{t ? `${t.how}, ${new Date(t.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : cur ? 'now' : ''}</span></li>; })}</ol>
                <div className="mt-6 flex items-center justify-between gap-4"><h3 className="text-[16px] font-semibold">Message {msg.step}</h3><select aria-label="Language" value={lang || langOf(l.cc)} onChange={ev => setLang(ev.target.value as Lang)} className="pick h-9 rounded-full bg-white/[.06] pl-3.5 text-[14px]">{LANGS.map(x => <option key={x} value={x}>{LANG_NAME[x]}</option>)}</select></div>
                <textarea value={text} onChange={ev => setText(ev.target.value)} rows={5} aria-label="Message" lang={lang || langOf(l.cc)} className="field mt-3 !text-[16.5px] leading-relaxed" />
                <div className="mt-4 flex flex-wrap gap-2.5"><button type="button" className="btn ghost s !min-h-11" onClick={copy}><Icon n="copy" s={17} />{l.demo ? 'Copy' : `Copy and open ${l.platform}`}</button><button type="button" className="btn s !min-h-11" onClick={() => run('touch', { id: l.id, how: 'Direct message' }, `Saved. ${GAPS[l.touches.length] ? `Next message in ${GAPS[l.touches.length]} days.` : 'That was the last message.'}`)}><Icon n="check" s={17} />I sent it</button><span className="flex-1" />{l.stage !== 'replied' && l.touches.length > 0 && <button type="button" className="btn ghost s !min-h-11" onClick={() => run('stage', { id: l.id, stage: 'replied' }, 'Moved to Replied')}>They replied</button>}<button type="button" className="btn ghost s !min-h-11" onClick={() => run('stage', { id: l.id, stage: l.stage === 'no' ? 'found' : 'no' }, l.stage === 'no' ? 'Back on the list' : 'Moved to Not now')}>{l.stage === 'no' ? 'Try again' : 'Not now'}</button></div>
              </>}

              <div className="mt-8 grid gap-8 border-t border-edge pt-6 md:grid-cols-2"><ul className="space-y-2.5">{fitScore({ followers: l.followers, median: l.median, perWeek: 7 }).parts.map(p => <li key={p.label} className="flex justify-between gap-4 text-[14px]"><span><b className="font-medium">{p.label}</b> <span className="text-dim">{p.why}</span></span><span className="tab text-soft">{p.got}/{p.max}</span></li>)}</ul><form onSubmit={ev => { ev.preventDefault(); run('leadnote', { id: l.id, text: note }, 'Note saved'); }}><textarea value={note} onChange={ev => setNote(ev.target.value)} rows={3} placeholder="Note for the team" aria-label="Note" className="field !text-[15px]" /><button className="btn ghost xs mt-2.5" disabled={note === (l.note ?? '')}>Save note</button></form></div>
            </article>}
          </div>)}
      </>}
      <AddNames open={add} onClose={() => setAdd(false)} done={n => { setAdd(false); setTab('found'); reload(); pulse(); toast(`${n} new ${n === 1 ? 'name' : 'names'}`); }} />
    </>
  );
}
function AddNames({ open: on, onClose, done }: { open: boolean; onClose: () => void; done: (n: number) => void }) {
  const [text, setText] = useState(''), [cc, setCc] = useState('DE'), [from, setFrom] = useState(LEAD_FROM[0]), [busy, setBusy] = useState(false), found = useMemo(() => parseLeads(text, cc, from), [text, cc, from]);
  const file = async (f?: File) => { if (f) setText(await f.text()); };
  return (
    <Sheet open={on} onClose={onClose} label="Add names" w={760}>
      <form className="p-6 md:p-8" onDragOver={ev => ev.preventDefault()} onDrop={ev => { ev.preventDefault(); file(ev.dataTransfer.files[0]); }} onSubmit={async ev => { ev.preventDefault(); setBusy(true); const r = await act('leads', { text, cc, from }); setBusy(false); if (r.error) toast(r.error, true); else { setText(''); done(r.added); } }}>
        <h2 className="big text-[34px]">Add names</h2>
        <textarea autoFocus value={text} onChange={ev => setText(ev.target.value)} rows={8} aria-label="Names, one per line" placeholder={'One per line. Links, names or a CSV.\n\n@name TikTok Vienna 24k travel\nhttps://www.instagram.com/name, 18000, Budapest'} className="field mt-5 font-code !text-[14.5px] leading-relaxed" />
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]"><label className="text-[14px] text-soft">Where did you find them?<select value={from} onChange={ev => setFrom(ev.target.value)} className="field s mt-1.5 !min-h-11 text-text">{LEAD_FROM.map(x => <option key={x}>{x}</option>)}</select></label><label className="text-[14px] text-soft">Country, if a line has none<select value={cc} onChange={ev => setCc(ev.target.value)} className="field s mt-1.5 !min-h-11 text-text">{Object.entries(COUNTRIES).map(([k, c]) => <option key={k} value={k}>{c.name}</option>)}</select></label><label className="btn ghost s !min-h-11 cursor-pointer self-end"><Icon n="down" s={16} className="rotate-180" />Open a file<input type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only" onChange={ev => file(ev.target.files?.[0])} /></label></div>
        {found.length > 0 && <div className="mt-5 max-h-[210px] overflow-y-auto rounded-2xl bg-white/[.03] px-4"><div className="rows">{found.slice(0, 30).map(l => <p key={l.id} className="flex items-center gap-3 py-2.5 text-[14.5px]"><Plat p={l.platform} s={15} /><b className="min-w-0 flex-1 truncate font-semibold">@{l.handle}</b><Flag cc={l.cc} />{l.city !== undefined ? CITIES[l.city].name : COUNTRIES[l.cc].name}<span className="tab w-14 text-right text-soft">{short(l.followers)}</span><span className="w-20 text-soft">{l.niche}</span><b className="tab w-8 text-right">{l.fit}</b></p>)}</div></div>}
        <div className="mt-6 flex items-center justify-between gap-4"><p className="text-[14px] text-soft">{found.length ? 'The number at the end is the fit, 0 to 100.' : 'Every name gets a score and a message in their language.'}</p><button className="btn" disabled={!found.length || busy}>{found.length ? `Add ${found.length} ${found.length === 1 ? 'name' : 'names'}` : 'Add'}</button></div>
      </form>
    </Sheet>
  );
}
