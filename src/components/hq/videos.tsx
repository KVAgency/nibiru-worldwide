'use client';
// Every new video passes here. The app checks the link, the ad label and the creator's own link. A person watches it and says yes or no.
import { useState } from 'react';
import { Flag, Icon, act, ago } from '@/components/ui';
import { cover } from '@/lib/media';
import { RULES, RULE_NAME, type Rule } from '@/lib/filter';
import { Empty, Err, Head, Plat, Seg, Wait, toast, useHq, usePart } from './bits';

export function Videos() {
  const { person, pulse } = useHq(), [show, setShow] = useState<'wait' | 'ok' | 'no'>('wait'), { data: d, error, reload } = usePart('videos', `&show=${show}`, 6000), [no, setNo] = useState(''), [gone, setGone] = useState<string[]>([]);
  const say = async (v: any, ok: boolean, why?: Rule) => { const r = await act('judge', { id: v.id, ok, why }); if (r.error) return toast(r.error, true); setGone(g => [...g, v.id]); setNo(''); toast(ok ? `${v.name} is good to go` : `Refused. ${v.name} sees why`); reload(); pulse(); };
  const list = (d?.list ?? []).filter((v: any) => show !== 'wait' || !gone.includes(v.id));
  return (
    <>
      <Head title="Check videos"><Seg label="Which videos" value={show} set={setShow} items={[['wait', 'Waiting', d?.n.wait], ['ok', 'Accepted', d?.n.ok], ['no', 'Refused', d?.n.no]]} /></Head><Err text={error} />
      {!d ? <Wait h={620} /> : !list.length ? <Empty icon="check" title={show === 'wait' ? 'Every video is checked' : 'Nothing here yet'}>{show === 'wait' && <p>New ones come when creators add their posts.</p>}</Empty> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{list.map((v: any) => (
          <article key={v.id} className="panel flex flex-col overflow-hidden">
            <div className="relative aspect-[5/4] overflow-hidden"><img src={v.thumb ?? (v.media ? cover(v.media) : '/photos/crowd-s.webp')} alt="" className="absolute inset-0 size-full object-cover" /><i className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/.5),transparent_35%,rgb(0_0_0/.88))]" />
              <span className="absolute left-4 top-4 flex items-center gap-2 text-[14px] font-semibold"><Plat p={v.platform} s={16} />{v.platform}</span>{v.url && <a href={v.url} target="_blank" rel="noreferrer" className="btn ghost xs absolute right-3 top-3">Watch</a>}<p className="absolute inset-x-4 bottom-3.5 line-clamp-2 text-[16px] font-semibold leading-snug">{v.title}</p></div>
            <div className="flex flex-1 flex-col p-4">
              <p className="flex items-center gap-2.5"><Flag cc={v.cc} w={20} /><button type="button" onClick={() => person(v.code)} className="min-w-0 truncate text-[15.5px] font-semibold hover:underline">{v.name}</button><span className="tab ml-auto shrink-0 text-[13.5px] text-dim">{ago(v.at, d.now)}</span></p>
              <ul className="mt-3.5 space-y-1.5">{v.checks.map((c: any) => <li key={c.yes} className={`flex items-center gap-2.5 text-[14.5px] ${c.ok ? 'text-soft' : 'font-semibold text-[#ffcb6b]'}`}><Icon n={c.ok ? 'check' : 'x'} s={16} className={c.ok ? 'text-a' : ''} />{c.ok ? c.yes : c.no}</li>)}</ul>
              {v.why && <p className="mt-3 text-[14.5px] font-semibold text-[#ff9c9c]">{RULE_NAME[v.why as Rule]}</p>}
              {show === 'wait' && (no === v.id ? <div className="pop mt-4 flex flex-wrap gap-2">{RULES.map(r => <button key={r} type="button" className="chip s" onClick={() => say(v, false, r)}>{RULE_NAME[r]}</button>)}</div>
                : <div className="mt-auto flex gap-2.5 pt-4"><button type="button" className="btn s flex-1" onClick={() => say(v, true)}>Accept</button><button type="button" className="btn ghost s flex-1" onClick={() => setNo(v.id)}>Refuse</button></div>)}
              {show === 'no' && <button type="button" className="btn ghost s mt-4" onClick={() => say(v, true)}>Accept after all</button>}
            </div>
          </article>))}</div>)}
    </>
  );
}
