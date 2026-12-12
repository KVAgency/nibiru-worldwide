import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { sync } from '@/lib/store';
import { langFor } from '@/lib/session';
import { eventById } from '@/lib/brand';
import { shopLink } from '@/lib/shop';
import { Buy } from '@/components/buy';

export const dynamic = 'force-dynamic';
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const q = await searchParams, s = await sync(), [rc, rl] = ((await cookies()).get('ww_ref')?.value ?? '').split('~'), code = (q.code ?? rc ?? '').toUpperCase(), c = s.creators.get(code); if (!c) redirect('/');
  const ev = eventById(q.ev), slug = q.l || (rc === code ? rl : ''), real = shopLink(s.conf.shop?.[ev.id], code, ev.id, slug, s.links.get(slug)?.platform); if (real) redirect(real);
  return <Buy lang={await langFor(q.lang)} ev={ev.id} code={code} link={slug ?? ''} host={c.name} />;
}
