// Emails. With RESEND_API_KEY they are sent. Without it they wait in the outbox, where the team can read them.
import { newId, write, type Mail } from './store.ts';
import type { Creator } from './seed.ts';
import { langOf, type Lang } from './geo.ts';
import { FLOWS, fill } from './flows.ts';

export async function send(to: string, flow: keyof typeof FLOWS, lang: Lang, v: Record<string, string>, code?: string) {
  const m = fill(flow, lang, v), mail: Mail = { id: newId(8), to, code, flow, subject: m.subject, body: m.body, status: 'waiting', at: Date.now() }; await write('mail', mail);
  if (!process.env.RESEND_API_KEY || !process.env.MAIL_FROM) return;
  try { const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ from: process.env.MAIL_FROM, to: [to], subject: m.subject, text: m.body }), signal: AbortSignal.timeout(6000) }); await write('mailed', { id: mail.id, status: r.ok ? 'sent' : 'failed', why: r.ok ? undefined : `The mail service answered ${r.status}` }); }
  catch { await write('mailed', { id: mail.id, status: 'failed', why: 'The mail service did not answer' }); }
}
export const welcome = (c: Pick<Creator, 'name' | 'code' | 'slug' | 'cc' | 'email' | 'lang'>, origin: string) => send(c.email!, 'welcome', (c.lang as Lang) ?? langOf(c.cc), { name: c.name, code: c.code, link: `${origin}/${c.slug}`, app: `${origin}/app` }, c.code);
