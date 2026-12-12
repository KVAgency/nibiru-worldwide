'use client';
// How to get here: pick a city, see the way on the map at night and the two steps next to it.
import { useEffect, useRef, useState } from 'react';
import { ACCENT, type Ev } from '@/lib/brand';
import { CITIES, type Lang } from '@/lib/geo';
import { dates, num, tr } from '@/lib/i18n';
import { guide, legs, nightMap } from '@/lib/night-map';
import { town } from '@/lib/towns';
import { CityField } from './landing';
import { Flag, Icon } from './ui';

export function Route({ lang, cc, near, ev }: { lang: Lang; cc: string; near: number; ev: Ev }) {
  const [i, set] = useState(near), c = CITIES[i], box = useRef<HTMLElement>(null), card = useRef<HTMLDivElement>(null), back = useRef<HTMLCanvasElement>(null), front = useRef<HTMLCanvasElement>(null), way = legs(c), unit = lang === 'bg' ? 'км' : 'km';
  useEffect(() => {
    const b = box.current, k = card.current, v = back.current, f = front.current; if (!b || !k || !v || !f) return; let stop = () => {}, late: ReturnType<typeof setTimeout> | undefined, last = '';
    const draw = () => { const r = b.getBoundingClientRect(), q = k.getBoundingClientRect(), beside = q.width < r.width * 0.6, key = [r.width, r.height, q.width, q.height].map(Math.round).join(); if (key === last) return; last = key; stop(); const left = q.right - r.left + 24; stop = nightMap(v, f, c, { lang, accent: ACCENT[ev.world], ink: ev.world === 'bp' ? '#021204' : '#1c0412', free: beside ? { x: left, y: 40, w: r.width - left, h: r.height - 80 } : { x: 0, y: 24, w: r.width, h: q.top - r.top - 34 } }); };
    const o = new ResizeObserver(() => { clearTimeout(late); late = setTimeout(draw, 140); }); o.observe(b); draw(); return () => { clearTimeout(late); o.disconnect(); stop(); };
  }, [c, lang, ev.world]);
  const stops = [{ name: town(c.name, lang), cc: c.cc, leg: way[0] }, ...way.map((l, j) => ({ name: town(l.to, lang), cc: 'RO', leg: way[j + 1] }))];
  return (
    <section ref={box} id="way" className="relative isolate mt-16 overflow-hidden md:mt-24">
      <canvas ref={back} className="absolute inset-0 -z-20 size-full" aria-hidden /><canvas ref={front} className="absolute inset-0 -z-10 size-full" aria-hidden /><i className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,#000,transparent_13%_86%,#000)]" />
      <div className="mx-auto flex min-h-[880px] w-full max-w-[1320px] items-end px-5 pb-10 md:min-h-[780px] md:items-center md:px-10 md:pb-0">
        <div ref={card} className="glass w-full rounded-[28px] p-6 md:max-w-[430px] md:p-8">
          <h2 className="big text-[clamp(2.3rem,3.6vw,3.4rem)]">{tr(lang, 'how')}</h2>
          <div className="mt-5"><CityField lang={lang} cc={cc} value={i} onPick={x => x !== undefined && set(x)} /></div>
          <ol className="mt-7">{stops.map((s, j) => { const end = j === stops.length - 1; return (
            <li key={s.name + j} className={`relative grid grid-cols-[20px_minmax(0,1fr)] gap-x-4 ${end ? '' : 'pb-6'}`}>
              {!end && <i className={`absolute bottom-[-5px] left-[9px] top-[27px] border-l-2 ${s.leg.by === 'fly' ? 'border-dashed border-white/55' : 'border-a'}`} />}
              <i className={`mt-1 size-5 rounded-full border-[5px] ${end ? 'border-a bg-white' : 'border-white bg-black'}`} />
              <div><b className="flex items-center gap-2 text-[19px] font-semibold leading-tight"><Flag cc={s.cc} w={18} />{s.name}</b>{end ? <span className="mt-1 block text-[15.500px] text-soft">{dates(lang, ev.from, ev.to)}</span> : <span className="mt-1.5 flex items-center gap-2 text-[15.500px] text-soft"><Icon n={s.leg.by === 'fly' ? 'plane' : 'train'} s={18} /><span className="tab">{tr(lang, s.leg.by)}, {num(s.leg.km, lang)} {unit}</span></span>}</div>
            </li>
          ); })}</ol>
          {ev.world === 'bp' && <a href={guide(c)} target="_blank" rel="noreferrer" className="btn ghost mt-7 w-full">{tr(lang, 'guide')}<Icon n="out" s={17} /></a>}
        </div>
      </div>
    </section>
  );
}
