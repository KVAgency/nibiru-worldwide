'use client';
import { useState } from 'react';
import type { Lang } from '@/lib/geo';
import { num } from '@/lib/i18n';
import { readCount } from '@/lib/score';

/** A number typed the way people write it. It shows in full when they leave the field. */
export function CountField({ lang, label, value, set }: { lang: Lang; label: string; value: number; set: (n: number) => void }) {
  const [s, put] = useState(value ? num(value, lang) : '');
  return <label className="block font-semibold">{label}<input className="field tab mt-3 !min-h-[60px] !text-[21px] font-semibold" inputMode="numeric" autoComplete="off" maxLength={14} placeholder="0" value={s} onChange={ev => { put(ev.target.value); set(Math.min(5e8, readCount(ev.target.value))); }} onBlur={() => put(value ? num(value, lang) : '')} /></label>;
}
