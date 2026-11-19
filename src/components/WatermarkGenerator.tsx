'use client';

import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Download, Share2, Star } from 'lucide-react';
import type { BeerAnalysis } from '@/lib/ai/schema';
import ScoreRing from './ScoreRing';

type Props = { image: string; beer: BeerAnalysis; rating: number; review: string };

// O card é desenhado em 1080×1350 (4:5, formato do feed) e apenas reduzido na tela.
const W = 1080;
const H = 1350;
const PREVIEW_SCALE = 0.3;

export default function WatermarkGenerator({ image, beer, rating, review }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const render = async () => {
    if (!cardRef.current) throw new Error('Card indisponível');
    return toPng(cardRef.current, {
      cacheBust: true,
      pixelRatio: 1,
      width: W,
      height: H,
      style: { transform: 'none' },
    });
  };

  const fileName = `beerlyze-${beer.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.png`;

  const download = async () => {
    setBusy(true); setError(null);
    try {
      const url = await render();
      const a = document.createElement('a');
      a.href = url; a.download = fileName; a.click();
    } catch { setError('Não foi possível gerar a imagem. Tente novamente.'); }
    finally { setBusy(false); }
  };

  const share = async () => {
    setBusy(true); setError(null);
    try {
      const url = await render();
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], fileName, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: `${beer.name} no Beerlyze` });
      } else {
        const a = document.createElement('a');
        a.href = url; a.download = fileName; a.click();
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError('Não foi possível compartilhar. Tente baixar a imagem.');
    } finally { setBusy(false); }
  };

  return (
    <section aria-labelledby="card" className="space-y-4">
      <h2 id="card" className="font-display text-2xl font-bold">Card para compartilhar</h2>

      <div className="mx-auto" style={{ width: W * PREVIEW_SCALE, height: H * PREVIEW_SCALE }}>
        <div style={{ width: W, height: H, transform: `scale(${PREVIEW_SCALE})`, transformOrigin: 'top left' }}>
          <div
            ref={cardRef}
            style={{ width: W, height: H, background: 'linear-gradient(165deg, #681D06 0%, #2B3A85 62%, #5F1882 100%)', color: '#F8F4EC', fontFamily: 'var(--font-body), system-ui, sans-serif', position: 'relative', display: 'flex', flexDirection: 'column' }}
          >
            <div style={{ position: 'relative', height: 700, background: '#2A1410' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', left: 40, bottom: 32, display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(42,20,16,.78)', padding: '12px 28px 12px 14px', borderRadius: 999, fontFamily: 'var(--font-display), system-ui', fontWeight: 700, fontSize: 40 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.png" alt="" width={64} height={64} style={{ borderRadius: 16 }} /> Beerlyze
              </div>
            </div>

            <div style={{ padding: '44px 56px 0', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 32 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-display), system-ui', fontWeight: 800, fontSize: 68, lineHeight: 1.05 }}>{beer.name}</div>
                  <div style={{ marginTop: 10, fontSize: 32, opacity: 0.8 }}>
                    {beer.style}{beer.brewery ? ` · ${beer.brewery}` : ''}
                  </div>
                </div>
                <ScoreRing score={beer.score} size={150} light />
              </div>

              <div style={{ display: 'flex', gap: 56, marginTop: 30, fontSize: 32 }}>
                <span><b>{beer.abv != null ? `${beer.abv}%` : '—'}</b> ABV</span>
                <span><b>{beer.ibu != null ? beer.ibu : '—'}</b> IBU</span>
                <span>{beer.country}</span>
              </div>

              <div style={{ display: 'flex', gap: 6, marginTop: 28 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={46} color="#EEA903" fill={n <= rating ? '#EEA903' : 'none'} />
                ))}
              </div>

              {review && (
                <div style={{ marginTop: 18, fontSize: 32, lineHeight: 1.35, opacity: 0.92, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  “{review}”
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <button type="button" onClick={download} disabled={busy}
          className="flex items-center justify-center gap-2 rounded-full bg-bottle px-5 py-3 font-medium text-foam hover:bg-bottle-soft disabled:opacity-60">
          <Download className="h-5 w-5" aria-hidden /> Baixar PNG
        </button>
        <button type="button" onClick={share} disabled={busy}
          className="flex items-center justify-center gap-2 rounded-full border border-bottle px-5 py-3 font-medium text-bottle hover:bg-bottle/5 disabled:opacity-60">
          <Share2 className="h-5 w-5" aria-hidden /> Compartilhar
        </button>
      </div>
      {error && <p role="alert" className="text-center text-sm text-red-700">{error}</p>}
    </section>
  );
}
