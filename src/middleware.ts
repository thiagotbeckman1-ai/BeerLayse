import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

type CookieToSet = { name: string; value: string; options: CookieOptions };

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });

  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: CookieToSet[]) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  const path = req.nextUrl.pathname;
  // /api/* faz a própria checagem (o webhook do Stripe não tem sessão)
  const open = path.startsWith('/login') || path.startsWith('/auth') || path.startsWith('/api/');

  if (!user && !open) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }
  return res;
}

// manifest e ícones ficam fora: o navegador busca sem sessão para instalar o app
export const config = {
  matcher: ['/((?!_next/static|_next/image|manifest.webmanifest|.*\\.(?:png|jpg|jpeg|svg|ico|webp)$).*)'],
};
