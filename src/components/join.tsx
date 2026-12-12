'use client';
import { useEffect, useRef, useState } from 'react';
import { CITIES, type Lang } from '@/lib/geo';
import { CITY_GOAL, LEVELS, NICHES, PLATFORMS } from '@/lib/brand';
import type { Part } from '@/lib/score';
import { tr, type Key } from '@/lib/i18n';
import { aw, partName } from '@/lib/app-words';
import { photo } from '@/lib/media';
import { CityField, Seats } from './landing';
import { Pass } from './pass';
import { Copy, Film, Icon, act, once } from './ui';

const SIZE: [string, number][] = [['< 1k', 600], ['1k–10k', 5000], ['10k–50k', 25000], ['50k–250k', 120000], ['> 250k', 400000]];
const VIEWS: [string, number][] = [['< 500', 300], ['500–2k', 1200], ['2k–10k', 5000], ['10k–50k', 22000], ['> 50k', 80000]];
const NICHE_PIC: Record<string, string> = { 'hip-hop': 'aerial', travel: 'promenade', lifestyle: 'couple', 'k-pop': 'kpop', electronic: 'nebula', rock: 'rock', retro: 'retro', comedy: 'flag', dance: 'drums' };

export function Join({ lang, cc, name: n0, city: c0, per }: { lang: Lang; cc: string; name: string; city?: number; per: number[] }) {
  const [step, setStep] = useState(0), [f, set] = useState({ name: n0, handle: '', platform: 'TikTok', city: c0, niche: '', doors: ['tickets', 'clips'], followers: 0, median: 0, email: '', adult: false });
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [done, setDone] = useState<{ code: string; login: string; status: string; fit: { total: number; parts: Part[]; best: string } }>(), head = useRef<HTMLHeadingElement>(null), t = (k: Key) => tr(lang, k);
  useEffect(() => { once('start', () => act('start')); }, []);
  useEffect(() => { if (step || done) head.current?.focus({ preventScroll: true }); scrollTo(0, 0); }, [step, done]);
  const put = (x: Partial<typeof f>) => set(o => ({ ...o, ...x })), ready = [f.name.trim().length > 1, f.city !== undefined, !!f.niche && f.doors.length > 0, !!f.followers && !!f.median && f.adult][step], spot = f.city === undefined ? undefined : Math.min(CITY_GOAL, per[f.city] + 1);
  async function send() { setBusy(true); setError(''); const r = await act('join', f); setBusy(false); if (r.error) setError(r.error); else setDone(r); }
  const chips = (opts: [string, number][], val: number, key: 'followers' | 'median') => <div className="mt-3 flex flex-wrap gap-2">{opts.map(([l, v]) => <button type="button" key={v} className="chip" aria-pressed={val === v} onClick={() => put({ [key]: v })}>{l}</button>)}</div>;
  const pass = (w: string, level = 1) => <Pass name={f.name} city={f.city} spot={spot} code={done?.code} level={level} lang={lang} w={w} />;

  return (
    <main lang={lang} className="relative isolate grid min-h-dvh md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <aside className="relative hidden items-center justify-center overflow-hidden md:sticky md:top-0 md:flex md:h-dvh"><Film first src="smoke" className="absolute inset-0 -z-20 h-full w-full opacity-70" /><div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,transparent_60%,#000),linear-gradient(180deg,rgb(0_0_0/.5),transparent_40%,rgb(0_0_0/.7))]" /><div className="swing mt-24">{pass('min(27vw, 52vh, 400px)', done ? 2 : 1)}</div></aside>
      <section className="mx-auto flex w-full max-w-[600px] flex-col px-5 pb-8 pt-6 md:px-10 md:py-14">
        {!done && <><div className="flex items-center gap-5"><a href="/" aria-label="NIBIRU Worldwide"><img src="/marks/nibiru-icon.svg" alt="" className="h-7" /></a><div className="flex h-1.5 flex-1 gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={4} aria-valuenow={step + 1} aria-label={`Step ${step + 1} of 4`}>{[0, 1, 2, 3].map(i => <i key={i} className="flex-1 rounded-full transition-colors duration-500" style={{ background: i <= step ? 'var(--a)' : '#24262c' }} />)}</div></div>
          <h1 ref={head} tabIndex={-1} className="big mt-9 text-[clamp(2.7rem,6vw,4.4rem)] outline-none md:mt-auto md:pt-9">{t(`q${step + 1}` as 'q1')}</h1>
          <div key={step} className="pop mt-7">
            {step === 0 && <><input className="field !min-h-[62px] !text-[20px]" autoFocus maxLength={24} autoComplete="nickname" aria-label={t('q1')} placeholder={t('ph')} value={f.name} onChange={ev => put({ name: ev.target.value })} onKeyDown={ev => ev.key === 'Enter' && ready && setStep(1)} /><div className="mt-5 flex flex-wrap gap-2">{PLATFORMS.map(p => <button key={p} type="button" className="chip" aria-pressed={f.platform === p} onClick={() => put({ platform: p })}>{p}</button>)}</div><input className="field mt-3" maxLength={40} autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label={`${f.platform} username`} placeholder={`@ ${f.platform}`} value={f.handle} onChange={ev => put({ handle: ev.target.value })} onKeyDown={ev => ev.key === 'Enter' && ready && setStep(1)} /><div className="mt-9 flex justify-center md:hidden">{pass('190px')}</div></>}
            {step === 1 && <><CityField lang={lang} cc={cc} value={f.city} onPick={i => put({ city: i })} big />{f.city !== undefined && <div className="mt-7" key={f.city}><Seats lang={lang} i={f.city} small /></div>}</>}
            {step === 2 && <><div className="grid grid-cols-3 gap-2.5">{NICHES.map(x => <button key={x} type="button" aria-pressed={f.niche === x} onClick={() => put({ niche: x })} className="group relative isolate flex aspect-[4/3] items-end overflow-hidden rounded-2xl p-3 text-left text-[16px] font-bold outline-offset-2 aria-pressed:outline aria-pressed:outline-[3px] aria-pressed:outline-[var(--a)]"><img src={photo(NICHE_PIC[x], true)} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-500 group-hover:scale-105" /><span className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 to-black/5" /><span className="first-letter:uppercase">{x}</span>{f.niche === x && <span className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-a text-on"><Icon n="check" s={17} /></span>}</button>)}</div>
              <fieldset className="mt-7 grid gap-2">{([['tickets', 'w1', `${LEVELS[0].pct}–${LEVELS[4].pct}%`], ['clips', 'w2', '€1 / 1k'], ['songs', 'w3', '€15+']] as const).map(([d, k, p]) => <label key={d} className="panel flex min-h-[60px] cursor-pointer items-center gap-4 px-5 text-[17px] font-semibold"><input type="checkbox" className="size-6 accent-[var(--a)]" checked={f.doors.includes(d)} onChange={ev => put({ doors: ev.target.checked ? [...f.doors, d] : f.doors.filter(x => x !== d) })} />{t(k)}<span className="big ml-auto text-[21px] text-a">{p}</span></label>)}</fieldset></>}
            {step === 3 && <><p className="font-semibold">{t('followers')}</p>{chips(SIZE, f.followers, 'followers')}<p className="mt-7 font-semibold">{t('views')}</p>{chips(VIEWS, f.median, 'median')}<input className="field mt-8" type="email" inputMode="email" autoComplete="email" maxLength={90} aria-label="Email" placeholder="Email" value={f.email} onChange={ev => put({ email: ev.target.value })} /><label className="mt-6 flex cursor-pointer items-start gap-4 text-[15.5px] text-soft"><input type="checkbox" className="mt-0.5 size-6 shrink-0 accent-[var(--a)]" checked={f.adult} onChange={ev => put({ adult: ev.target.checked })} /><span>{t('consent')}</span></label></>}
          </div>
          {error && <p role="alert" className="mt-5 rounded-2xl bg-bad/15 px-5 py-4 font-medium text-[#ffb3b3]">{error}</p>}
          <div className="sticky bottom-0 -mx-5 mt-8 flex gap-3 bg-gradient-to-t from-black via-black/90 to-transparent px-5 pb-4 pt-6 md:mx-0 md:mb-auto md:px-0">{step > 0 && <button type="button" className="btn ghost" onClick={() => setStep(step - 1)}>{t('back')}</button>}<button type="button" className="btn flex-1" disabled={!ready || busy} onClick={() => (step < 3 ? setStep(step + 1) : send())}>{step < 3 ? t('next') : t('go')}</button></div></>}
        {done && <div className="my-auto">
          <div className="swing mb-9 mt-40 flex justify-center md:hidden">{pass('min(74vw, 300px)', 2)}</div>
          <h1 ref={head} tabIndex={-1} className="big text-[clamp(3rem,6.4vw,5rem)] outline-none">{f.name}, {CITIES[f.city!].name} {String(spot).padStart(2, '0')}/10</h1>
          {done.status !== 'approved' && <p className="mt-4 rounded-2xl bg-warn/15 px-5 py-3 text-[15.500px] text-[#ffcb6b]">{aw(lang, 'waiting')}</p>}
          <div className="panel mt-6 flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:pl-6"><span className="whitespace-nowrap text-center font-code text-[28px] font-semibold tracking-tight" data-code>{done.code}</span><Copy text={`${location.origin}/c/${done.code}`} label={<><Icon n="link" s={17} />{aw(lang, 'mylink')}</>} done={aw(lang, 'copied')} className="btn s" /></div>
          <div className="mt-3 flex items-center justify-between gap-4 px-2 text-[15px] text-soft"><span>{aw(lang, 'otherphone')}</span><Copy text={`${location.origin}/app?k=${done.login}`} label={aw(lang, 'copylogin')} done={aw(lang, 'copied')} className="btn ghost xs" /></div>
          <div className="mt-8 flex items-end justify-between"><h2 className="text-[19px] font-semibold">{aw(lang, 'score')}</h2><span className="big text-[46px] text-a">{done.fit.total}</span></div>
          <dl className="mt-3 grid gap-3">{done.fit.parts.map(p => <div key={p.label} title={p.why}><div className="flex justify-between gap-3 text-[15px]"><dt>{partName(lang, p.label)}{lang === 'en' && <span className="text-dim"> {p.why}</span>}</dt><dd className="tab font-semibold">{p.got}/{p.max}</dd></div><i className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-lift"><i className="block h-full rounded-full bg-a" style={{ width: `${(p.got / p.max) * 100}%` }} /></i></div>)}</dl>
          <a className="btn mt-8 w-full" href="/app">{aw(lang, 'openapp')}</a>
        </div>}
      </section>
    </main>
  );
}
