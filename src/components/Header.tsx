import Link from 'next/link';
import Image from 'next/image';
import { BookOpen, CreditCard, LogOut, ScanLine } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

const linkCls = 'flex items-center gap-1.5 rounded-full px-3 py-2 hover:bg-foam/15';

export default async function Header() {
  const { data: { user } } = await createClient().auth.getUser();

  return (
    <header className="bg-gradient-to-r from-ember via-bottle to-violet text-foam">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight">
          <Image src="/logo.png" alt="" width={40} height={40} priority className="h-10 w-10 rounded-xl ring-1 ring-foam/30" />
          Beerlyze
        </Link>
        {user && (
          <nav className="flex items-center gap-1 text-sm" aria-label="Principal">
            <Link href="/" className={linkCls}><ScanLine className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Analisar</span></Link>
            <Link href="/diario" className={linkCls}><BookOpen className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Diário</span></Link>
            <Link href="/planos" className={linkCls}><CreditCard className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Plano</span></Link>
            <form action="/auth/signout" method="post">
              <button className={linkCls} aria-label="Sair"><LogOut className="h-4 w-4" aria-hidden /></button>
            </form>
          </nav>
        )}
      </div>
    </header>
  );
}
