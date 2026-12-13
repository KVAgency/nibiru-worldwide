import type { Metadata } from 'next';
import { langFor } from '@/lib/session';
import { HowPage } from '@/components/how';
import { Nav } from '@/components/landing';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'How it works | NIBIRU Worldwide', description: 'Who gets in, what happens to a video, what the team sees and how creators are paid.' };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const lang = await langFor((await searchParams).lang);
  return <main lang={lang} className="overflow-x-clip"><Nav lang={lang} base="/" /><HowPage lang={lang} /></main>;
}
