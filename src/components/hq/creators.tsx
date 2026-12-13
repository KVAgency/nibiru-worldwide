'use client';
import { useState } from 'react';
import { Copy, Face, Flag, Icon, act, ago, useLive } from '@/components/ui';
import { Pass } from '@/components/pass';
import { COUNTRIES, LANG_NAME, langOf } from '@/lib/geo';
import { ACCENT, LEVELS, PAY, WORLDS, nextLevel, runsOf, sizeOf } from '@/lib/brand';
import { fitScore } from '@/lib/score';
import { SOURCES } from '@/lib/seed-names';
import { GRADE_NAME, type Grade } from '@/lib/names';
import { cover } from '@/lib/media';
import { short } from '@/lib/i18n';
import { big, peopleOf } from '@/lib/reach';
import { Drawer, Empty, Err, Head, Level, Plat, Range, Score, Seg, Wait, eur0, n0, pct1, toast, useHq, usePart, profileUrl } from './bits';

const SORT: [string, string][] = [['views', 'Most views'], ['tickets', 'Most tickets'], ['rate', 'Best at selling'], ['score', 'Best score'], ['earned', 'Earned most'], ['joined', 'Newest']];
export const STATUS: Record<string, [string, string]> = { approved: ['Active', ''], check: ['To check', 'warn'], paused: ['Paused', 'bad'] };
export const gradeTone: Record<Grade, string> = { winner: 'good', rising: 'info', steady: '', weak: 'bad', new: '' };
const all = Object.entries(COUNTRIES).sort((a, b) => a[1].name.localeCompare(b[1].name));

export function Creators() {
  const { person, go } = useHq(), [q, setQ] = useState(''), [cc, setCc] = useState(''), [level, setLevel] = useState(''), [status, setStatus] = useState<'' | 'check' | 'paused'>(''), [by, setBy] = useState('views'), [from, setFrom] = useState(0);
  const { data: d, error } = usePart('creators', `&q=${encodeURIComponent(q)}&cc=${cc}&level=${level}&status=${status}&by=${by}&from=${from}`, 5000), reset = (f: () => void) => { f(); setFrom(0); };
  return (
    <>
      <Head title="Creators"><button type="button" className="btn ghost s" onClick={() => go('outreach')}><Icon n="plus" s={16} />Find creators</button></Head>
      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <Seg label="Status" value={status} set={v => reset(() => setStatus(v))} items={[['', 'All', d ? n0(d.all) : undefined], ['check', 'To check', d?.check], ['paused', 'Paused']]} />
        <label className="relative min-w-[200px] flex-1 md:max-w-[280px]"><Icon n="search" s={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-dim" /><input value={q} onChange={ev => reset(() => setQ(ev.target.value))} placeholder="Name, code or city" aria-label="Search" className="field s !min-h-11 !rounded-full !pl-10" /></label>
        <select aria-label="Country" value={cc} onChange={ev => reset(() => setCc(ev.target.value))} className="pick h-11 rounded-full bg-white/[.06] pl-4 text-[14.5px]"><option value="">Every country</option>{all.map(([k, c]) => <option key={k} value={k}>{c.name}</option>)}</select>
        <select aria-label="Level" value={level} onChange={ev => reset(() => setLevel(ev.target.value))} className="pick h-11 rounded-full bg-white/[.06] pl-4 text-[14.5px]"><option value="">Every level</option>{LEVELS.map(l => <option key={l.n} value={l.n}>{l.name}</option>)}</select>
        <select aria-label="Sort" value={by} onChange={ev => reset(() => setBy(ev.target.value))} className="pick h-11 rounded-full bg-white/[.06] pl-4 text-[14.5px] md:ml-auto">{SORT.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
      </div>
      <Err text={error} />
      {!d ? <Wait h={600} /> : !d.list.length ? <Empty icon="users" title="No creators here yet"><p>Change the filters, or invite people from Outreach.</p></Empty> : <>
        <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0"><table className="table"><thead><tr><th>Creator</th><th>City</th><th>Level</th><th className="r">Score</th><th className="r">Videos</th><th className="r">Views</th><th className="r">Clicks</th><th className="r">Tickets</th><th className="r">Per 100 clicks</th><th className="r">Earned</th><th /></tr></thead>
          <tbody>{d.list.map((c: any) => <tr key={c.code} tabIndex={0} onClick={() => person(c.code)} onKeyDown={ev => { if (ev.key === 'Enter') person(c.code); }}>
            <td><span className="flex items-center gap-3"><Face name={c.name} /><span><b className="block max-w-[210px] truncate font-semibold">{c.name}{!c.demo && <span className="tag good ml-2 !h-5 !px-2 !text-[11.5px]">real</span>}</b><span className="flex items-center gap-1.5 text-[13px] text-dim"><Plat p={c.platform} s={13} />{short(c.followers)} followers</span></span></span></td>
            <td><span className="flex items-center gap-2.5"><Flag cc={c.cc} />{c.cityName}</span></td><td><Level n={c.level} /></td><td className="r"><Score v={c.score} /></td><td className="r tab">{c.posts}</td><td className="r tab text-[16px] font-semibold">{short(c.views)}</td><td className="r tab">{n0(c.clicks)}</td><td className="r tab text-[16px] font-semibold">{n0(c.sold)}</td><td className="r tab">{c.clicks > 20 ? pct1(c.sold / c.clicks) : ''}</td><td className="r tab">{eur0(c.earned)}</td><td className="r">{c.status !== 'approved' && <span className={`tag ${STATUS[c.status][1]}`}>{STATUS[c.status][0]}</span>}</td>
          </tr>)}</tbody></table></div>
        {d.list.length < d.count && <div className="mt-6 text-center"><button type="button" className="btn ghost s" onClick={() => setFrom(from + 50)}>Show more</button><p className="tab mt-3 text-[13.5px] text-dim">{n0(d.list.length)} of {n0(d.count)}</p></div>}
      </>}
    </>
  );
}

/** Everything about one creator, from any screen. */
export function Person({ code, onClose }: { code: string; onClose: () => void }) {
  const { go, origin, pulse, locked } = useHq(), { data: d, error, reload } = useLive<any>(`/api/live?part=creator&code=${code}`, 4000), [note, setNote] = useState(''), [msg, setMsg] = useState<string | null>(null), [tab, setTab] = useState<'videos' | 'links' | 'sales' | 'notes'>('videos'), c = d?.c;
  const run = async (type: string, data: object, say: string) => { const r = await act(type, data); if (r.error) toast(r.error, true); else { toast(say); reload(); pulse(); } return !r.error; };
  const fit = c && fitScore(c), next = c && nextLevel(c.tickets), now = d?.now ?? 0;
  return (
    <Drawer open onClose={onClose} label="Creator" w={680}>
      <Err text={error} />
      {!c ? <div className="p-8"><Wait h={700} /></div> : <div className="px-5 pb-16 pt-6 md:px-8">
        <div className="flex gap-6 overflow-hidden rounded-[20px] bg-[radial-gradient(circle_at_22%_30%,rgb(var(--aglow)/.16),transparent_62%)] p-5 md:p-6">
          <Pass name={c.name} city={c.city} spot={d.c.spot} code={c.code} level={c.level} w={178} strap={false} className="shrink-0" />
          <div className="min-w-0 flex-1">
            <h2 className="big pr-10 text-[34px]">{c.name}</h2>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14.5px] text-soft"><span className="flex items-center gap-1.5"><Plat p={c.platform} />{c.handle && !c.demo ? <a href={profileUrl(c.platform, c.handle)} target="_blank" rel="noreferrer" className="font-semibold text-text underline decoration-white/30 underline-offset-4 hover:decoration-a">@{c.handle}</a> : c.handle ? `@${c.handle}` : c.platform}</span><span>{c.niche}</span><span>{LANG_NAME[(c.lang ?? langOf(c.cc)) as 'en']}</span></p><p className="mt-3 flex flex-wrap gap-1.5">{runsOf(c).map(w => <span key={w} className="tag" style={{ color: ACCENT[w] }}>{WORLDS[w]}</span>)}</p>
            <dl className="mt-5 grid grid-cols-3 gap-y-4">{[['People reached', big(peopleOf(c.views))], ['Views', big(c.views)], ['Clicks', n0(c.clicks)], ['Tickets', n0(c.sold)], ['Per 100 clicks', c.clicks ? pct1(c.sold / c.clicks) : '0'], ['Sales', eur0(c.eur)], ['Earned', eur0(c.earned)], ['To pay', eur0(d.due?.due ?? 0)], ['Videos', n0(c.posts)]].map(([k, v]) => <div key={k}><dd className="tab text-[20px] font-semibold">{v}</dd><dt className="text-[13px] text-soft">{k}</dt></div>)}</dl>
            <div className="mt-5 flex flex-wrap gap-2">
              {c.status === 'check' && <button type="button" className="btn s" onClick={() => run('status', { code, status: 'approved' }, `${c.name} is in`)}>Approve</button>}
              <button type="button" className="btn ghost s" onClick={() => setMsg(msg === null ? '' : null)}><Icon n="mail" s={16} />Message</button>
              <a className="btn ghost s" href={c.demo ? `/app?as=${c.code}` : `/${c.slug}`} target="_blank" rel="noreferrer">{c.demo ? 'Open their app' : 'Open their page'}</a>
              {c.status === 'paused' ? <button type="button" className="btn ghost s" onClick={() => run('status', { code, status: 'approved' }, 'Active again')}>Activate</button> : <button type="button" className="btn ghost s" onClick={() => run('status', { code, status: 'paused' }, 'Paused. The links stop counting.')}>Pause</button>}
            </div>
          </div>
        </div>
        {msg !== null && <form className="pop mt-4 flex gap-2.5" onSubmit={async ev => { ev.preventDefault(); if (await run('message', { code, text: msg }, 'Sent to the app')) setMsg(null); }}><input autoFocus value={msg} onChange={ev => setMsg(ev.target.value)} className="field s !min-h-11" placeholder={`Write to ${c.name.split(' ')[0]}`} aria-label="Message" /><button className="btn s !min-h-11" disabled={msg.trim().length < 2}>Send</button></form>}

        {sizeOf(c.followers) === 'big' && !c.left && <form key={c.fee ?? 0} className="mt-4 flex items-center gap-3 rounded-[18px] bg-white/[.04] py-2.5 pl-5 pr-2.5" onSubmit={ev => { ev.preventDefault(); const v = Math.round(+String(new FormData(ev.currentTarget).get('fee')).replace(',', '.')) || 0; run('fee', { code, eur: v }, v ? `Fixed fee saved: €${n0(v)}` : 'No fixed fee'); }}><label className="flex min-w-0 flex-1 items-center justify-between gap-4 text-[15px]"><span>Fixed fee, agreed before the first video</span><span className="flex items-center gap-2">€<input name="fee" inputMode="numeric" defaultValue={c.fee ?? ''} placeholder="500" className="field s !min-h-11 !w-[104px] text-right" /></span></label><button className="btn ghost s !min-h-11">Save</button></form>}
        {next && <div className="mt-7"><p className="flex justify-between text-[14.5px]"><Level n={c.level} /><span className="flex items-center gap-2 text-soft"><span><b className="tab text-text">{next.at - c.tickets}</b> tickets to</span> <Level n={next.n} /></span></p><div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10"><i className="block h-full rounded-full bg-a" style={{ width: `${((c.tickets - LEVELS[c.level - 1].at) / (next.at - LEVELS[c.level - 1].at)) * 100}%` }} /></div></div>}

        <section className="mt-8 flex gap-6"><div className="shrink-0 text-center"><Score v={c.score} s={76} /><p className="mt-2 text-[13px] text-soft">Score</p></div><ul className="flex-1 space-y-2.5">{fit.parts.map((p: any) => <li key={p.label} className="grid grid-cols-[1fr_72px] items-center gap-4 text-[14px]"><span className="min-w-0"><b className="font-medium">{p.label}</b> <span className="text-dim">{p.why}</span></span><span className="h-1.5 rounded-full bg-white/10"><i className="block h-full rounded-full bg-white/70" style={{ width: `${(p.got / p.max) * 100}%` }} /></span></li>)}</ul></section>

        <div className="mt-9"><Seg label="Details" value={tab} set={setTab} items={[['videos', 'Videos', d.videos.length], ['links', 'Links', d.links.length], ['sales', 'Sales', d.sales.length], ['notes', 'Notes', d.notes.length]]} /></div>
        <div className="mt-4">
          {tab === 'videos' && (d.videos.length ? <div className="rows">{d.videos.map((v: any) => <button key={v.id} type="button" onClick={() => { onClose(); go('winners?v=' + v.id); }} className="grid w-full grid-cols-[52px_1fr_auto] items-center gap-4 py-3 text-left hover:bg-white/[.03]"><img src={cover(v.media, true)} alt="" className="h-[72px] w-[52px] rounded-lg object-cover" /><span className="min-w-0"><b className="block truncate text-[15px] font-semibold">{v.hook}</b><span className="mt-0.5 flex items-center gap-2 text-[13.5px] text-soft"><Plat p={v.platform} s={13} />{v.format}</span><span className="mt-1 block max-w-[260px]"><Range low={v.low} high={v.high} rate={v.rate} avg={v.avg} max={Math.max(0.12, v.avg * 5)} /></span></span><span className="text-right"><span className={`tag ${gradeTone[v.grade as Grade]}`}>{GRADE_NAME[v.grade as Grade]}</span><span className="tab mt-1.5 block text-[13.5px] text-soft">{v.views ? `${big(v.views)} views` : `${n0(v.clicks)} clicks`}, {v.tickets} tickets</span></span></button>)}</div> : <p className="py-6 text-[15px] text-soft">No videos yet. The first idea is waiting in their app.</p>)}
          {tab === 'links' && (d.links.length ? <div className="rows">{d.links.map((l: any) => <div key={l.slug} className="flex items-center gap-4 py-3"><span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-semibold">{l.title}</b><span className="font-code text-[13px] text-dim">/{c.slug}/{l.path}</span></span><span className="tab text-[14px] text-soft">{n0(l.clicks)} clicks</span><b className="tab w-20 text-right text-[14.5px]">{l.tickets} tickets</b><Copy text={`${origin}/${c.slug}/${l.path}`} className="btn ghost xs" /></div>)}</div> : <div className="flex items-center justify-between gap-4 py-4 text-[15px] text-soft">Only the main link so far.<Copy text={`${origin}/${c.slug}`} label="Copy main link" className="btn ghost xs" /></div>)}
          {tab === 'sales' && (d.sales.length ? <div className="rows">{d.sales.map((s: any) => <div key={s.id} className="flex items-center gap-4 py-3 text-[14.5px]"><Flag cc={s.cc} /><span className="flex-1">{s.qty} tickets, {s.city}</span><span className="text-soft">{s.via === 'demo' ? 'sample' : s.via}</span><b className="tab w-16 text-right">€{n0(s.eur)}</b><span className="tab w-16 text-right text-dim">{ago(s.at, now)}</span></div>)}</div> : <p className="py-6 text-[15px] text-soft">No sales since yesterday.</p>)}
          {tab === 'notes' && <div><form className="flex gap-2.5" onSubmit={async ev => { ev.preventDefault(); if (await run('note', { code, text: note }, 'Note saved')) setNote(''); }}><input value={note} onChange={ev => setNote(ev.target.value)} className="field s !min-h-11" placeholder="What should the team remember?" aria-label="Note" /><button className="btn ghost s !min-h-11" disabled={note.trim().length < 2}>Save</button></form><div className="rows mt-3">{d.notes.map((n: any) => <p key={n.at} className="flex gap-4 py-3 text-[15px]"><span className="flex-1">{n.text}</span><span className="tab shrink-0 text-dim">{ago(n.at, now)}</span></p>)}</div></div>}
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-3 border-t border-edge pt-6 text-[14.5px]">{[['Joined', `${new Date(c.joined).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${SOURCES[c.src] ?? c.src}`], ['Invited by', d.by ?? 'Nobody'], ['Sells', d.event], ['Friends brought', d.friends.length ? d.friends.map((f: any) => f.name).join(', ') : 'None yet'], ['Email', c.email ? `${c.email}${locked ? '' : ' (set a PIN to see it)'}` : 'Not given'], ['Code', c.code], ['Pay', `${PAY[sizeOf(c.followers)]}${c.fee ? ` (€${n0(c.fee)})` : ''}`], ['Rules', c.demo ? 'Sample account' : c.rules ? `Accepted ${ago(c.rules, now)}${c.reuse ? ', the festivals may show the videos' : ''}` : 'Not accepted yet']].map(([k, v]) => <div key={k}><dt className="text-dim">{k}</dt><dd className="mt-0.5 break-words">{v}</dd></div>)}</dl>
      </div>}
    </Drawer>
  );
}
