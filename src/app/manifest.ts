import type { MetadataRoute } from 'next';

/** Torna o app instalável (Android/desktop) e abre em tela cheia, sem a barra do navegador. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Beerlyze — descubra a cerveja pelo rótulo',
    short_name: 'Beerlyze',
    description: 'Fotografe uma cerveja e receba ficha técnica, harmonização e um card para compartilhar.',
    lang: 'pt-BR',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#F8F4EC',
    theme_color: '#2B3A85',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
