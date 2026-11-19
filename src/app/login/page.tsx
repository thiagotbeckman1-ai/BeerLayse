'use client';

import { useState } from 'react';
import { Loader2, Mail } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    const { error } = await createClient().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/auth/callback` },
    });
    setState(error ? 'error' : 'sent');
  };

  return (
    <div className="mx-auto max-w-md space-y-5 pt-6">
      <h1 className="font-display text-4xl font-bold leading-tight">Entrar no Beerlyze</h1>
      <p className="text-malt/70">Informe seu e-mail e enviaremos um link de acesso. Sem senha.</p>

      {state === 'sent' ? (
        <p role="status" className="rounded-xl bg-white p-4 ring-1 ring-bottle/10">
          Link enviado para <b>{email}</b>. Abra o e-mail neste aparelho e toque no link.
        </p>
      ) : (
        <form onSubmit={send} className="space-y-3">
          <label htmlFor="email" className="block text-sm text-malt/70">E-mail</label>
          <input
            id="email" type="email" required autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-bottle/20 bg-white p-3"
          />
          <button
            type="submit" disabled={state === 'sending'}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-bottle px-6 py-4 font-semibold text-foam hover:bg-bottle-soft disabled:opacity-70"
          >
            {state === 'sending' ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <Mail className="h-5 w-5" aria-hidden />}
            Enviar link de acesso
          </button>
          {state === 'error' && (
            <p role="alert" className="text-sm text-red-700">Não foi possível enviar o link. Confira o e-mail e tente de novo.</p>
          )}
        </form>
      )}
    </div>
  );
}
