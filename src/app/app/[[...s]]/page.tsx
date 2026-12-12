import { Suspense } from 'react';
import { headers } from 'next/headers';
import { langFor } from '@/lib/session';
import { App } from '@/components/app/shell';

export const dynamic = 'force-dynamic';
export default async function Page() { const h = await headers(); return <Suspense><App lang={await langFor()} origin={`${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`} /></Suspense>; }
