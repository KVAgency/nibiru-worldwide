'use client';
import { useState } from 'react';
import { act } from '@/components/ui';

export function Gate() {
  const [pin, setPin] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-5"><img src="/photos/night.webp" alt="" className="zoom absolute inset-0 size-full object-cover opacity-40" /><i className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/70" />
      <form className="glass relative w-full max-w-sm rounded-[24px] p-7" onSubmit={async ev => { ev.preventDefault(); setBusy(true); const r = await act('pin', { pin }); if (r.error) { setError(r.error); setBusy(false); } else location.reload(); }}>
        <h1 className="big text-[40px]">Team</h1>
        <label className="mt-6 block text-[15px] font-medium" htmlFor="pin">PIN</label>
        <input id="pin" type="password" autoComplete="current-password" autoFocus value={pin} onChange={ev => { setPin(ev.target.value); setError(''); }} className="field mt-2" />
        {error && <p className="mt-3 text-[15px] text-[#ff9c9c]" role="alert">{error}</p>}
        <button className="btn mt-5 w-full" disabled={!pin || busy}>Open</button>
      </form>
    </main>
  );
}
