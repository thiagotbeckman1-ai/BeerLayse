import { NextResponse } from 'next/server';
import { analyzeBeerImage, AIError } from '@/lib/ai/provider';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { FREE_LIMIT, PRO_LIMIT } from '@/lib/billing';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MAX_BASE64_CHARS = 8_000_000; // ~6 MB de imagem

export async function POST(req: Request) {
  const { data: { user } } = await createClient().auth.getUser();
  if (!user) return NextResponse.json({ error: 'Entre na sua conta para analisar.' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const image = body?.image;
  if (typeof image !== 'string' || !image.startsWith('data:image/')) {
    return NextResponse.json({ error: 'Envie uma imagem válida.' }, { status: 400 });
  }
  if (image.length > MAX_BASE64_CHARS) {
    return NextResponse.json({ error: 'Imagem muito grande. Use uma foto menor.' }, { status: 413 });
  }

  // cota: só gasta crédito depois de validar a entrada
  const admin = createAdminClient();
  const { data: profile } = await admin.from('profiles').select('plan').eq('id', user.id).maybeSingle();
  const isPro = profile?.plan === 'pro';
  const { data: allowed, error: quotaError } = await admin.rpc('consume_analysis', {
    p_user: user.id,
    p_limit: isPro ? PRO_LIMIT : FREE_LIMIT,
  });
  if (quotaError) {
    console.error('[analyze] cota', quotaError);
    return NextResponse.json({ error: 'Não foi possível verificar seu plano. Tente de novo.' }, { status: 500 });
  }
  if (!allowed) {
    return NextResponse.json(
      {
        code: 'quota',
        error: isPro
          ? 'Você atingiu o limite de análises deste mês.'
          : 'Suas análises gratuitas deste mês acabaram. Assine o Pro para continuar.',
      },
      { status: 402 },
    );
  }

  try {
    const analysis = await analyzeBeerImage(image);
    return NextResponse.json({ analysis });
  } catch (e) {
    await admin.rpc('refund_analysis', { p_user: user.id }); // falha da IA não consome cota
    if (e instanceof AIError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error('[analyze]', e);
    return NextResponse.json({ error: 'Erro inesperado ao analisar a imagem.' }, { status: 500 });
  }
}
