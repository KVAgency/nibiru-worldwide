'use client';
// The quiz. Creator or artist, then Beach, Please!, NIBIRU or Global Records, then three numbers: they alone make the score.
import { useEffect, useRef, useState } from 'react';
import { CITIES, type Lang } from '@/lib/geo';
import { CITY_GOAL, PLATFORMS, WORLDS, joinRuns, pagesOf, type World } from '@/lib/brand';
import { IN, PROVE, readCount, type Part } from '@/lib/score';
import { Score } from './score';
import { num, tr, type Key } from '@/lib/i18n';
import { aw } from '@/lib/app-words';
import { photo } from '@/lib/media';
import { CityField, Seats } from './landing';
import { Pages, Pass } from './pass';
import { Plat } from './hq/bits';
import { Copy, Film, Icon, act, once } from './ui';

const DAY: [string, number][] = [['< 1', 3], ['1', 7], ['2', 14], ['3', 21], ['4', 28], ['5+', 35]];
const HEAD: Key[] = ['who', 'run', 'nums', 'q2', 'q1'];
const LOGO: Record<World, React.ReactNode> = { bp: <img src="/marks/bp.svg" alt="Beach, Please!" className="h-[46px]" />, nb: <img src="/marks/nibiru.svg" alt="NIBIRU" className="h-[21px]" />, gr: <span className="text-[23px] font-semibold leading-none tracking-tight">Global Records</span> };
type Done = { code: string; slug: string; login: string; status: string; fit: { total: number; parts: Part[] } };

/** A number typed the way people write it. It shows in full when they leave the field. */
function Count({ lang, label, value, set }: { lang: Lang; label: string; value: number; set: (n: number) => void }) {
  const [s, put] = useState(value ? num(value, lang) : '');
  return <label className="block font-semibold">{label}<input className="field tab mt-3 !min-h-[60px] !text-[21px] font-semibold" inputMode="numeric" autoComplete="off" maxLength={14} placeholder="0" value={s} onChange={ev => { put(ev.target.value); set(Math.min(5e8, readCount(ev.target.value))); }} onBlur={() => put(value ? num(value, lang) : '')} /></label>;
}
const PICK = 'group relative isolate flex overflow-hidden rounded-[26px] text-left outline-offset-2 transition aria-pressed:outline aria-pressed:outline-[3px] aria-pressed:outline-[var(--a)]';
const Back = ({ p }: { p: string }) => <><img src={photo(p)} alt="" className="absolute inset-0 -z-20 size-full object-cover transition duration-700 group-hover:scale-105" /><i className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/.25),rgb(0_0_0/.82))]" /></>;

export function Join({ lang, cc, name: n0, city: c0, run: r0, per, test }: { lang: Lang; cc: string; name: string; city?: number; run: World | ''; per: number[]; test: number }) {
  const [step, setStep] = useState(r0 ? 2 : 0), [f, set] = useState({ runs: (r0 ? [r0] : []) as World[], platform: 'TikTok', handle: '', perWeek: 0, followers: 0, median: 0, city: c0, name: n0, email: '', adult: false });
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [done, setDone] = useState<Done>(), head = useRef<HTMLHeadingElement>(null), moved = useRef(false), t = (k: Key, v?: Record<string, string | number>) => tr(lang, k, v);
  useEffect(() => { once('start', () => act('start')); }, []);
  useEffect(() => { if (moved.current) head.current?.focus({ preventScroll: true }); moved.current = true; scrollTo(0, 0); }, [step, done]);
  const put = (x: Partial<typeof f>) => set(o => ({ ...o, ...x })), world = f.runs[0] ?? 'bp', plan = joinRuns(f.runs), flip = (w: World) => put({ runs: f.runs.includes(w) ? f.runs.filter(x => x !== w) : [...f.runs, w] }), spot = f.city === undefined ? undefined : Math.min(CITY_GOAL, per[f.city] + 1), inside = done?.status === 'approved', song = world === 'gr';
  const ready = [false, f.runs.length > 0, f.handle.trim().length > 1 && !!f.perWeek && !!f.followers && !!f.median, f.city !== undefined, f.name.trim().length > 1 && f.adult][step];
  async function send() { setBusy(true); setError(''); const r = await act('join', f); setBusy(false); if (r.error) setError(r.error); else setDone(r); }
  const pass = (w: string) => <Pass name={f.name} city={f.city} spot={done && !inside ? 0 : spot} code={done?.code} level={1} look={inside ? 2 : 1} ev={song ? 'gr' : plan.ev} runs={f.runs} lang={lang} w={w} />, host = typeof location === 'undefined' ? '' : location.host, home = done ? `${host}/${done.slug}` : '';

  return (
    <main lang={lang} data-world={world} className="relative isolate grid min-h-dvh md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <aside className="relative hidden items-center justify-center overflow-hidden md:sticky md:top-0 md:flex md:h-dvh"><Film first src="smoke" className="absolute inset-0 -z-20 h-full w-full opacity-70" /><div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,transparent_60%,#000),linear-gradient(180deg,rgb(0_0_0/.5),transparent_40%,rgb(0_0_0/.7))]" /><div className="swing mt-24">{pass('min(27vw, 52vh, 400px)')}</div></aside>
      <section className="mx-auto flex w-full max-w-[640px] flex-col px-5 pb-8 pt-6 md:px-10 md:py-14">
        {!done && <><div className="flex items-center gap-5"><a href="/" aria-label="NIBIRU Worldwide"><img src="/marks/nibiru-icon.svg" alt="" className="h-7" /></a><div className="flex h-1.5 flex-1 gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={5} aria-valuenow={step + 1} aria-label={`Step ${step + 1} of 5`}>{HEAD.map((k, i) => <i key={k} className="flex-1 rounded-full transition-colors duration-500" style={{ background: i <= step ? 'var(--a)' : '#24262c' }} />)}</div></div>
          <h1 ref={head} tabIndex={-1} className="big mt-9 text-[clamp(2.7rem,6vw,4.4rem)] outline-none md:mt-auto md:pt-9">{t(HEAD[step])}</h1>
          <div key={step} className="pop mt-7">
            {step === 0 && <div className="grid grid-cols-2 gap-3 sm:gap-4"><button type="button" className={`${PICK} aspect-[3/4.2] max-sm:aspect-auto max-sm:min-h-[min(62svh,520px)] flex-col justify-end p-5 sm:p-6`} onClick={() => setStep(1)}><Back p="people" /><span className="big text-[clamp(2.1rem,5.4vw,3.2rem)]">{t('videos')}</span><span className="mt-2 text-[16px] font-medium text-white/85">{t('ugc')}</span></button><a href="/artists/new" data-world="gr" className={`${PICK} aspect-[3/4.2] max-sm:aspect-auto max-sm:min-h-[min(62svh,520px)] flex-col justify-end p-5 sm:p-6`}><Back p="rock" /><span className="big text-[clamp(2.1rem,5.4vw,3.2rem)]">{t('music')}</span><span className="mt-2 text-[16px] font-medium text-white/85">{t('artist')}</span></a></div>}
            {step === 1 && <div className="grid gap-3">{(['bp', 'nb', 'gr'] as World[]).map(w => <button key={w} type="button" data-world={w} aria-pressed={f.runs.includes(w)} className={`${PICK} min-h-[158px] flex-col justify-between gap-6 p-5 sm:p-6`} onClick={() => flip(w)}><i aria-hidden className={`absolute right-4 top-4 grid size-9 place-items-center rounded-full transition sm:right-5 sm:top-5 ${f.runs.includes(w) ? 'bg-a text-black' : 'bg-black/40 shadow-[inset_0_0_0_2px_rgb(255_255_255/.7)]'}`}>{f.runs.includes(w) && <Icon n="check" s={20} />}</i><Back p={{ bp: 'aerial', nb: 'nebula', gr: 'sunset' }[w]} /><span className="flex min-h-[46px] items-center">{LOGO[w]}</span><span><b className="block text-[18px] font-semibold leading-snug">{t(({ bp: 'bpd', nb: 'nbd', gr: 'grd' } as const)[w])}</b><span className="mt-1 block text-[15.500px] font-semibold text-a">{w === 'gr' ? t('pays', { n: test }) : t('payt')}</span></span></button>)}</div>}
            {step === 2 && <><div className="flex flex-wrap gap-2">{PLATFORMS.map(p => <button key={p} type="button" className="chip" aria-pressed={f.platform === p} onClick={() => put({ platform: p })}><Plat p={p} />{p}</button>)}</div><input className="field mt-3 !min-h-[60px] !text-[19px]" autoFocus maxLength={40} autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label={`${f.platform} username`} placeholder={`@ ${f.platform}`} value={f.handle} onChange={ev => put({ handle: ev.target.value })} />
              <p className="mt-7 font-semibold" id="aday">{t('aday')}</p><div className="mt-3 grid grid-cols-6 gap-2" role="group" aria-labelledby="aday">{DAY.map(([l, v]) => <button key={v} type="button" className="chip !min-h-[52px] !justify-center !px-0 !text-[17px]" aria-pressed={f.perWeek === v} onClick={() => put({ perWeek: v })}>{l}</button>)}</div>
              <div className="mt-7 grid gap-5 sm:grid-cols-2"><Count lang={lang} label={t('followers')} value={f.followers} set={n => put({ followers: n })} /><Count lang={lang} label={t('views')} value={f.median} set={n => put({ median: n })} /></div><p className="mt-4 text-[15px] text-soft">{t('checked')}</p></>}
            {step === 3 && <><CityField lang={lang} cc={cc} value={f.city} onPick={i => put({ city: i })} big />{f.city !== undefined && <div className="mt-7" key={f.city}><Seats lang={lang} i={f.city} small /></div>}</>}
            {step === 4 && <><input className="field !min-h-[62px] !text-[20px]" autoFocus maxLength={24} autoComplete="nickname" aria-label={t('q1')} placeholder={t('ph')} value={f.name} onChange={ev => put({ name: ev.target.value })} /><input className="field mt-3" type="email" inputMode="email" autoComplete="email" maxLength={90} aria-label="Email" placeholder="Email" value={f.email} onChange={ev => put({ email: ev.target.value })} /><label className="mt-6 flex cursor-pointer items-start gap-4 text-[15.500px] text-soft"><input type="checkbox" className="mt-0.5 size-6 shrink-0 accent-[var(--a)]" checked={f.adult} onChange={ev => put({ adult: ev.target.checked })} /><span>{t('consent')}</span></label><div className="mt-24 flex justify-center md:hidden">{pass("190px")}</div></>}
          </div>
          {error && <p role="alert" className="mt-5 rounded-2xl bg-bad/15 px-5 py-4 font-medium text-[#ffb3b3]">{error}</p>}
          <div className="sticky bottom-0 -mx-5 mt-8 flex gap-3 bg-gradient-to-t from-black via-black/90 to-transparent px-5 pb-4 pt-6 md:mx-0 md:mb-auto md:px-0">{step > 0 && <button type="button" className="btn ghost" onClick={() => setStep(step - 1)}>{t('back')}</button>}{step > 0 && <button type="button" className="btn flex-1" disabled={!ready || busy} onClick={() => (step < 4 ? setStep(step + 1) : send())}>{step < 4 ? t('next') : t('see')}</button>}</div></>}
        {done && <div className="my-auto">
          <div className="swing mb-9 mt-40 flex justify-center md:hidden">{pass('min(74vw, 300px)')}</div>
          <h1 ref={head} tabIndex={-1} className="big text-[clamp(2.8rem,5.6vw,4.6rem)] !leading-[1.06] outline-none">{inside ? <>{f.name}, {CITIES[f.city!].name} {String(spot).padStart(2, '0')}/10</> : t('notyet', { name: f.name })}</h1>
          {!inside && <p className="mt-5 text-[18px] leading-relaxed">{done.fit.total >= IN ? aw(lang, 'waiting') : aw(lang, song ? 'gates' : 'gate', { p: IN, n: PROVE.tickets, v: num(PROVE.views, lang) })}</p>}
          <div className="mt-7"><Score lang={lang} total={done.fit.total} parts={done.fit.parts} /></div>
          {f.runs.length > 1 ? <div className="panel mt-4 p-5 sm:p-6" data-link data-code={done.code}><Pages lang={lang} host={host} pages={pagesOf({ ...plan, slug: done.slug })} songs={f.runs.includes('gr')} /><a className="btn mt-5 w-full" href="/app">{aw(lang, 'openapp')}</a></div>
            : <div className="panel mt-4 p-5 sm:p-6"><p className="break-all font-code text-[clamp(1.02rem,4.6vw,1.3rem)] font-semibold leading-snug" data-link data-code={done.code}>{host}/<span className="text-a">{done.slug}</span></p><div className="mt-4 flex flex-wrap gap-2.5"><Copy text={`https://${home}`.replace('https://localhost', 'http://localhost')} label={<><Icon n="link" s={17} />{aw(lang, 'mylink')}</>} done={aw(lang, 'copied')} className="btn ghost flex-1" /><a className="btn flex-1" href="/app">{aw(lang, 'openapp')}</a></div></div>}
          <div className="mt-5 flex items-center justify-between gap-4 px-2 text-[15px] text-soft"><span>{aw(lang, 'otherphone')}</span><Copy text={`${typeof location === 'undefined' ? '' : location.origin}/app?k=${done.login}`} label={aw(lang, 'copylogin')} done={aw(lang, 'copied')} className="btn ghost xs" /></div>
        </div>}
      </section>
    </main>
  );
}
