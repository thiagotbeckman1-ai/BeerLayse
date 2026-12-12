import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Instrument_Sans } from 'next/font/google';
import Header from '@/components/Header';
import './globals.css';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display' });
const body = Instrument_Sans({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  title: 'Beerlyze — descubra a cerveja pelo rótulo',
  description: 'Fotografe uma cerveja e receba ficha técnica, harmonização e um card para compartilhar.',
  applicationName: 'Beerlyze',
  // iPhone: "Adicionar à Tela de Início" abre em tela cheia, com o nome curto
  appleWebApp: { capable: true, title: 'Beerlyze', statusBarStyle: 'default' },
};

export const viewport: Viewport = { themeColor: '#2B3A85' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable}`}>
      <body>
        <Header />
        <main className="mx-auto w-full max-w-3xl px-4 pb-24 pt-6">{children}</main>
      </body>
    </html>
  );
}
