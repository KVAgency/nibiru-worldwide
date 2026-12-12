// The phone side of notifications. Every function answers with an error text, or with nothing when it worked.
const reg = async () => ('serviceWorker' in navigator && 'PushManager' in window ? await navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready) : null);
const call = async (type: string, data: object) => (await fetch('/api/act', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type, ...data }) })).json();
const bytes = (s: string) => Uint8Array.from(atob((s + '='.repeat((4 - (s.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export async function pushState() { try { if (!('PushManager' in window) || Notification.permission !== 'granted') return false; return !!(await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription()); } catch { return false; } }
export async function pushOn(who: { code?: string; as?: string; team?: boolean }): Promise<string | undefined> {
  const ios = /iphone|ipad/i.test(navigator.userAgent); if (!('PushManager' in window)) return ios ? 'On an iPhone: tap Share, then "Add to Home Screen", and open the app from there.' : 'This browser has no notifications. Open the page in Chrome.';
  if ((await Notification.requestPermission()) !== 'granted') return 'Notifications are blocked for this page. Allow them in the browser settings.';
  try { const r = await reg(), { pub, error } = await call('key', {}); if (error || !r) return error ?? 'Notifications did not start.'; const sub = (await r.pushManager.getSubscription()) ?? (await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(pub) })), a = await call('sub', { ...who, sub: sub.toJSON() }); return a.error; } catch (x) { return `Notifications did not start: ${x instanceof Error ? x.message : 'unknown reason'}`; }
}
export async function pushOff(): Promise<string | undefined> { const s = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription(); if (s) { await call('unsub', { end: s.endpoint }); await s.unsubscribe(); } return undefined; }
