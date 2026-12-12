import type { Metadata } from 'next';
import { artistWords } from '@/lib/artist-words';
import { langFor, splitSig } from '@/lib/session';
import { sync } from '@/lib/store';
import { SplitYes } from '@/components/artist-send';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Global Records', robots: { index: false } };
type P = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> };
export default async function Page({ params, searchParams }: P) {
  const m = /^(.+)-(\d)-([0-9a-f]{10})$/.exec((await params).id), lang = await langFor((await searchParams).lang), s = await sync(), t = m ? s.tracks.get(m[1]) : undefined, i = m ? +m[2] : 0, part = t?.split[i];
  if (!m || !t || !part || splitSig(s, t, i) !== m[3]) return <main data-world="gr" className="grid min-h-dvh place-items-center px-5 text-center"><div><h1 className="big text-[clamp(2.4rem,7vw,4rem)]">{artistWords(lang).dead}</h1><a href="/artists" className="btn mt-8">Global Records</a></div></main>;
  return <SplitYes lang={lang} id={t.id} song={t.title} artist={s.artists.get(t.by)?.name ?? 'Artist'} part={{ name: part.name, role: part.role, pct: part.pct, ok: !!part.ok }} sig={m[3]} i={i} sound={!!t.sound} />;
}
