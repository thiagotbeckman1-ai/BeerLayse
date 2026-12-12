'use client';

import { useState } from 'react';
import { KeyRound, Loader2, Mail } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

type State = 'idle' | 'sending' | 'code' | 'verifying';

const inputCls = 'w-full rounded-xl border border-bottle/20 bg-white p-3';
const buttonCls =
  'flex w-full items-center justify-center gap-2 rounded-full bg-bottle px-6 py-4 font-semibold text-foam hover:bg-bottle-soft disabled:opacity-70';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [state, setState] = useState<State>('idle');
  const [error, setError] = useState<string | null>(null);

  // Login por código: funciona dentro do app instalado (PWA), onde um link do e-mail
  // abriria no navegador e deixaria a sessão fora do app.
  const sendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending'); setError(null);
    const { error } = await createClient().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}/auth/callback` }, // o link do e-mail continua valendo
    });
    if (error) {
      setError(
        error.status === 429
          ? 'Muitos pedidos seguidos. Espere alguns minutos e tente de novo.'
          : 'Não foi possível enviar o código. Confira o e-mail e tente de novo.',
      );
      setState('idle');
      return;
    }
    setState('code');
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('verifying'); setError(null);
    const { error } = await createClient().auth.verifyOtp({ email, token: code.trim(), type: 'email' });
    if (error) {
      setError('Código inválido ou expirado. Confira o último e-mail recebido.');
      setState('code');
      return;
    }
    window.location.href = '/'; // recarrega para o servidor enxergar a sessão nova
  };

  return (
    <div className="mx-auto max-w-md space-y-5 pt-6">
      <h1 className="font-display text-4xl font-bold leading-tight">Entrar no Beerlyze</h1>

      {state === 'code' || state === 'verifying' ? (
        <form onSubmit={verify} className="space-y-3">
          <p className="text-malt/70">
            Enviamos um código para <b>{email}</b>. Digite-o abaixo.
          </p>
          <label htmlFor="code" className="block text-sm text-malt/70">Código</label>
          <input
            id="code" inputMode="numeric" autoComplete="one-time-code" required
            pattern="[0-9]{6,8}" maxLength={8} value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            className={`${inputCls} text-center font-display text-2xl tracking-[0.4em]`}
          />
          <button type="submit" disabled={state === 'verifying'} className={buttonCls}>
            {state === 'verifying' ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <KeyRound className="h-5 w-5" aria-hidden />}
            Entrar
          </button>
          <button
            type="button"
            onClick={() => { setState('idle'); setCode(''); setError(null); }}
            className="w-full text-sm text-malt/70 underline"
          >
            Usar outro e-mail
          </button>
        </form>
      ) : (
        <form onSubmit={sendCode} className="space-y-3">
          <p className="text-malt/70">Informe seu e-mail e enviaremos um código de acesso. Sem senha.</p>
          <label htmlFor="email" className="block text-sm text-malt/70">E-mail</label>
          <input
            id="email" type="email" required autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputCls}
          />
          <button type="submit" disabled={state === 'sending'} className={buttonCls}>
            {state === 'sending' ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <Mail className="h-5 w-5" aria-hidden />}
            Enviar código
          </button>
        </form>
      )}

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
