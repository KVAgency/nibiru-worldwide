'use client';
import { town } from '@/lib/towns';
import { useEffect, useRef, useState } from 'react';
import { CITIES, type Lang } from '@/lib/geo';
import { tr } from '@/lib/i18n';
import { photo } from '@/lib/media';
import { hush, meter, play } from '@/lib/tune';
import { Disc, toneOf } from './hq/content';
import { Face, Flag, Icon, LangPick } from './ui';

/** A play button and a line of bars that move with the sound. */
export function Player({ id, label, stop, className = '' }: { id: string; label: string; stop: string; className?: string }) {
  const [on, setOn] = useState(false), cv = useRef<HTMLCanvasElement>(null); useEffect(() => () => hush(), []);
  useEffect(() => { const c = cv.current, g = c?.getContext('2d'); if (!c || !g) return; const a = getComputedStyle(c).getPropertyValue('--a').trim() || '#8fd6ff', N = 48, d = new Uint8Array(64), w = c.width / N; let raf = 0; const draw = () => { const an = on ? meter() : null; if (an) an.getByteFrequencyData(d); g.clearRect(0, 0, c.width, c.height); for (let i = 0; i < N; i++) { const v = an ? d[Math.floor((i / N) * 52)] / 255 : 0.1 + 0.07 * Math.sin(i * 0.9), h = Math.max(6, v * c.height); g.fillStyle = on ? a : 'rgba(255,255,255,.28)'; g.beginPath(); g.roundRect(i * w + w * 0.2, (c.height - h) / 2, w * 0.6, h, w * 0.3); g.fill(); } if (on) raf = requestAnimationFrame(draw); }; draw(); return () => cancelAnimationFrame(raf); }, [on]);
  return <div className={`flex items-center gap-5 ${className}`}><button type="button" onClick={async () => { if (on) { hush(); setOn(false); } else { setOn(true); try { await play(id); } catch { hush(); setOn(false); } } }} className="btn shrink-0">{on ? stop : <><Icon n="play" s={16} />{label}</>}</button><canvas ref={cv} width={960} height={120} className="h-[56px] min-w-0 flex-1" aria-hidden /></div>;
}
/** The 30 seconds come from Apple Music, so the way to the whole song stays next to them. */
export const Courtesy = ({ href }: { href: string }) => <a href={href} target="_blank" rel="noreferrer" className="mt-2.5 inline-block text-[14px] text-dim underline-offset-4 hover:text-white hover:underline">30 s, Apple Music</a>;
export function SongPage({ lang, song, by, views, videos, top, live, out, went }: { lang: Lang; out: { id: string; name: string; href: string }[]; went: boolean; live: { name: string; href: string }; song: { id: string; title: string; artist: string; mood: string; sound?: number; demo?: boolean; real?: { apple: string } }; by?: { name: string; city: number; cc: string; slug: string }; views: string; videos: number; top: string[] }) {
  return (
    <main lang={lang} data-world="gr" className="relative isolate flex min-h-dvh flex-col overflow-hidden">
      <img src={photo(toneOf(song.id)[2])} alt="" className="zoom absolute inset-0 -z-20 h-full w-full object-cover opacity-60" /><i className="absolute inset-0 -z-10 bg-[radial-gradient(90%_80%_at_70%_40%,rgb(0_0_0/.25),#000_95%),linear-gradient(180deg,rgb(0_0_0/.5),transparent_30%,#000)]" />
      <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between px-5 pt-6 md:px-10"><span className="text-[19px] font-semibold tracking-tight">Global Records</span><LangPick lang={lang} /></header>
      <div className="mx-auto my-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-12 px-5 py-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:px-10">
        <div className="mx-auto w-[min(74vw,440px)]"><Disc id={song.id} className="!max-w-none !rounded-[36px] shadow-[0_60px_140px_-30px_#000]" /></div>
        <div>{by && <p className="mb-5 flex flex-wrap items-center gap-3 text-[16px] font-semibold"><Face name={by.name} s={36} />{by.name}<Flag cc={by.cc} w={18} /><span className="font-normal text-white/75">{town(CITIES[by.city].name, lang)}</span>{by.slug === 'selly' && <span className="rounded-full bg-white/90 px-3 py-1 text-[13px] text-black">{tr(lang, 'sample')}</span>}</p>}<h1 className="big text-[clamp(3.2rem,7.4vw,6.8rem)]">{song.title}</h1><p className="mt-3 text-[19px] text-white/80">{song.artist}</p><Player id={song.sound ? `a-${song.id}` : song.id} label={tr(lang, 'listen')} stop={tr(lang, 'stop')} className="mt-8" />{song.real && <Courtesy href={song.real.apple} />}<p className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15.500px] text-soft"><span><b className="tab text-text">{videos}</b> videos</span><span><b className="tab text-text">{views}</b> views</span><span className="flex gap-1.5">{top.map(c => <Flag key={c} cc={c} w={22} />)}</span>{song.demo && <span className="text-[14px] text-dim">{tr(lang, 'samplenum')}</span>}</p>
          {out.length > 0 && <div className="mt-8"><p className="mb-3 text-[17px] font-semibold">{tr(lang, 'whole')}</p><div className="flex flex-wrap gap-2.5">{out.map(x => <a key={x.id} href={x.href} rel="nofollow" className="btn ghost">{x.name}</a>)}</div>{went && <p role="status" className="mt-3.5 text-[16px] text-a">{tr(lang, 'counted')}</p>}</div>}
          {by && <a href={live.href} className="btn mt-7 !min-h-[60px] !px-8 !text-[18px]"><Icon n="ticket" s={20} />{live.name}</a>}
          <div className="mt-9 rounded-[24px] bg-white/[.07] p-6 backdrop-blur-xl"><h2 className="text-[21px] font-semibold">{tr(lang, 'usesong')}</h2><p className="mt-1.5 text-[16px] text-white/75">{tr(lang, 'w3d')}</p><a href={by ? `/${by.slug}/invite?run=gr` : '/join?run=gr'} className="btn white mt-5">{tr(lang, 'cta')}</a></div></div>
      </div>
    </main>
  );
}
